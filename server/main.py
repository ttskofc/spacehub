import logging
import secrets
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from logging import getLogger
from typing import Annotated, Any
from uuid import uuid4

from fastapi import Depends, FastAPI, HTTPException, Query, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from config import get_settings
from mappers import bookings_from_onec, resource_from_onec
from onec import OneCClient, OneCError, OneCHttpError, OneCUnavailable
from schemas import Booking, Resource

logger = getLogger("spacehub.gateway")
settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    app.state.onec = OneCClient(settings.onec_base_url, settings.onec_timeout)
    try:
        yield
    finally:
        await app.state.onec.close()


app = FastAPI(title="SpaceHub API Gateway", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_onec(request: Request) -> OneCClient:
    return request.app.state.onec


OneCDep = Annotated[OneCClient, Depends(get_onec)]


class AuthCredentials(BaseModel):
    email: str = Field(min_length=3)
    password: str = Field(min_length=8)
    remember: bool = True


class AuthRegistration(AuthCredentials):
    full_name: str = Field(min_length=2)


class AuthUser(BaseModel):
    id: str
    name: str
    email: str
    role: str = "Сотрудник"
    avatar_url: str = ""


class AuthSession(BaseModel):
    user: AuthUser


# Development-only session storage. Replace with the corporate identity provider
# before using authentication outside the local environment.
AUTH_SESSIONS: dict[str, AuthUser] = {}
AUTH_USERS: dict[str, tuple[AuthUser, str]] = {}
AUTH_PASSWORD = "spacehub2026"
AUTH_COOKIE = "spacehub_session"


@app.exception_handler(OneCUnavailable)
async def handle_onec_unavailable(request: Request, exc: OneCUnavailable) -> JSONResponse:
    # Трассировку в терминал отдаём только на DEBUG-уровне, иначе каждый
    # недоступный запрос засыпает лог на 40 строк.
    logger.warning(
        "1С недоступна на %s: %s",
        request.url.path,
        exc,
        exc_info=logger.isEnabledFor(logging.DEBUG),
    )
    return JSONResponse(status_code=503, content={"detail": str(exc)})


@app.exception_handler(OneCHttpError)
async def handle_onec_http_error(request: Request, exc: OneCHttpError) -> JSONResponse:
    logger.warning("1С ответила ошибкой %s на %s: %s", exc.status_code, request.url.path, exc.detail)
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail, "source": "onec"},
    )


@app.get("/health")
async def health(onec: OneCDep) -> dict[str, str]:
    try:
        await onec.get_json("/resources")
    except OneCError:
        return {"status": "degraded", "onec": "unavailable"}
    return {"status": "ok", "onec": "available"}


@app.post("/api/auth/register", response_model=AuthSession)
async def register_auth(payload: AuthRegistration) -> AuthSession:
    email = payload.email.strip().lower()
    if not email.endswith("@spacehub.corp"):
        raise HTTPException(status_code=422, detail="Доступен вход только с доменом @spacehub.corp")
    if email in AUTH_USERS:
        raise HTTPException(status_code=409, detail="Пользователь с таким email уже зарегистрирован")

    user = AuthUser(
        id=str(uuid4()),
        name=payload.full_name.strip(),
        email=email,
    )
    AUTH_USERS[email] = (user, payload.password)
    return AuthSession(user=user)


@app.post("/api/auth/login", response_model=AuthSession)
async def login_auth(payload: AuthCredentials, response: Response) -> AuthSession:
    email = payload.email.strip().lower()
    stored = AUTH_USERS.get(email)
    if stored is None and payload.password == AUTH_PASSWORD:
        user = AuthUser(id=email, name=email.split("@", 1)[0], email=email)
        AUTH_USERS[email] = (user, AUTH_PASSWORD)
    elif stored:
        user, stored_password = stored
        if payload.password != stored_password:
            raise HTTPException(status_code=401, detail="Неверный email или пароль")
    else:
        user = None

    if user is None:
        raise HTTPException(status_code=401, detail="Неверный email или пароль")

    return create_auth_session(user, response, payload.remember)


@app.get("/api/auth/me", response_model=AuthSession)
async def current_auth_user(request: Request) -> AuthSession:
    token = request.cookies.get(AUTH_COOKIE)
    user = AUTH_SESSIONS.get(token or "")
    if user is None:
        raise HTTPException(status_code=401, detail="Активная сессия не найдена")
    return AuthSession(user=user)


@app.post("/api/auth/logout")
async def logout_auth(request: Request, response: Response) -> dict[str, bool]:
    token = request.cookies.get(AUTH_COOKIE)
    if token:
        AUTH_SESSIONS.pop(token, None)
    response.delete_cookie(AUTH_COOKIE)
    return {"ok": True}


def create_auth_session(user: AuthUser, response: Response, remember: bool) -> AuthSession:
    token = secrets.token_urlsafe(32)
    AUTH_SESSIONS[token] = user
    max_age = 30 * 24 * 60 * 60 if remember else None
    response.set_cookie(
        AUTH_COOKIE,
        token,
        max_age=max_age,
        httponly=True,
        samesite="lax",
        secure=False,
    )
    return AuthSession(user=user)


@app.get("/api/resources", response_model=list[Resource])
async def get_resources(onec: OneCDep) -> list[Resource]:
    return [resource_from_onec(item) for item in _as_items(await onec.get_json("/resources"))]


@app.get("/api/slots", response_model=list[Booking])
async def get_slots(
    onec: OneCDep,
    resource_id: str,
    date: str | None = Query(default=None),
) -> list[Booking]:
    params: dict[str, Any] = {"resource_id": resource_id}
    if date:
        params["date"] = date

    return bookings_from_onec(await onec.get_json("/slots", params=params))


@app.post("/api/bookings")
async def create_booking(payload: dict[str, Any], request: Request, onec: OneCDep) -> Any:
    """Проксирует бронирование в 1С, подставляя автора из активной сессии.

    Данные пользователя добавляются на шлюзе, а не принимаются из браузера,
    чтобы клиент не мог указать в документе произвольного автора.
    """
    token = request.cookies.get(AUTH_COOKIE)
    user = AUTH_SESSIONS.get(token or "")
    if user is None:
        raise HTTPException(status_code=401, detail="Активная сессия не найдена")

    booking = {
        **payload,
        "user_id": user.id,
        "user_name": user.name,
        "user_email": user.email,
    }
    return await onec.post_json("/bookings", booking)


def _as_items(payload: Any) -> list[dict[str, Any]]:
    if isinstance(payload, list):
        return [item for item in payload if isinstance(item, dict)]
    if isinstance(payload, dict):
        for key in ("items", "resources", "data", "value"):
            value = payload.get(key)
            if isinstance(value, list):
                return [item for item in value if isinstance(item, dict)]
    return []

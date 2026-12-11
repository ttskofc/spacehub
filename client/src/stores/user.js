import { ref } from "vue";
import { defineStore } from "pinia";

export const useUserStore = defineStore("user", () => {
  const name = ref("");
  const email = ref("");
  const role = ref("");
  const avatarUrl = ref("");

  return { name, email, role, avatarUrl };
});

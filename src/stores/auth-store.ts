import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface AuthStore {
  accessToken: string | null;
  // localStorage에서 토큰을 다 읽어왔는지
  hasHydrated: boolean;
  setAccessToken: (accessToken: string | null) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      accessToken: null,
      hasHydrated: false,
      setAccessToken: (accessToken) => set({ accessToken }),
    }),
    {
      name: "umcine-auth-store",
      storage: createJSONStorage(() => localStorage),
      // 함수는 빼고 토큰만 localStorage에 저장
      partialize: (state) => ({
        accessToken: state.accessToken,
      }),
      // 서버에는 localStorage가 없으므로 자동으로 읽지 않고,
      // 브라우저에서 Providers가 rehydrate()를 호출할 때 읽음
      skipHydration: true,
      onRehydrateStorage: () => () => {
        useAuthStore.setState({ hasHydrated: true });
      },
    },
  ),
);

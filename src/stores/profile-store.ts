import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// 로그인 API(8주차) 연결 전까지 화면 확인용으로 쓰는 내 정보
interface ProfileState {
  nickname: string;
  email: string;
  profileImageUrl: string | null;
  updateProfile: (profile: {
    nickname: string;
    profileImageUrl: string | null;
  }) => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      nickname: "태우",
      email: "test@umc.com",
      profileImageUrl: null,
      updateProfile: ({ nickname, profileImageUrl }) =>
        set({ nickname, profileImageUrl }),
    }),
    {
      name: "umcine-profile-store",
      storage: createJSONStorage(() => localStorage),
      // 이미지는 용량이 커서 저장하지 않고 닉네임과 이메일만 저장
      partialize: (state) => ({
        nickname: state.nickname,
        email: state.email,
      }),
      // 서버에는 localStorage가 없으므로 브라우저에서 따로 읽음
      skipHydration: true,
    },
  ),
);

import type { Metadata } from "next";
import { ProfileEditPage } from "../../../../screens/members/profile-edit-page";

export const metadata: Metadata = {
  title: "내 정보 수정",
};

// TanStack Router에서는 me_.edit으로 중첩을 끊었지만,
// Next.js는 layout.tsx가 없으면 중첩되지 않아서 me/edit 그대로 사용
export default function MeEditRoute() {
  return <ProfileEditPage />;
}

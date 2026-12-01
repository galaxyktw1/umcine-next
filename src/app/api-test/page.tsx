import type { Metadata } from "next";
import { MyPage } from "../../screens/members/my-page";

export const metadata: Metadata = {
  title: "API 테스트",
};

export default function ApiTestRoute() {
  return <MyPage />;
}

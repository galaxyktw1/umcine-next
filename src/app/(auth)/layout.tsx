import { AuthLayout } from "../../components/layout/auth-layout";

// (auth) 그룹의 공통 레이아웃: 로그인 확인 후 하위 페이지를 그림
export default function AuthGroupLayout({
  children,
}: LayoutProps<"/">) {
  return <AuthLayout>{children}</AuthLayout>;
}

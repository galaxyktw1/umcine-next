import { useQuery } from "@tanstack/react-query";
import { getMe } from "../api/members/me";
import { useAuthStore } from "../stores/auth-store";

// 헤더, 내 정보, 내 정보 수정 화면이 같은 설정으로 쓰는 query
export function useMeQuery() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["members", "me"],
    queryFn: getMe,
    // 토큰이 있을 때만 조회
    enabled: Boolean(accessToken),
    staleTime: 5 * 60 * 1000,
    // 401로 토큰을 지운 뒤 자동 재시도하지 않도록
    retry: false,
  });
}

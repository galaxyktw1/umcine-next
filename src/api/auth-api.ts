import { useAuthStore } from "../stores/auth-store";
import { apiClient } from "./api-client";

// apiClient 설정을 이어받고 인증 처리만 더한 인스턴스
export const authApi = apiClient.extend({
  hooks: {
    beforeRequest: [
      ({ request }) => {
        // 요청 직전에 최신 토큰을 읽어서 헤더에 추가
        const accessToken = useAuthStore.getState().accessToken;
        if (accessToken) {
          request.headers.set(
            "Authorization",
            `Bearer ${accessToken}`,
          );
        }
      },
    ],
    afterResponse: [
      ({ response }) => {
        // 토큰이 만료·변조되어 401이면 토큰 비우기
        if (response.status === 401) {
          useAuthStore.getState().setAccessToken(null);
        }
      },
    ],
  },
});

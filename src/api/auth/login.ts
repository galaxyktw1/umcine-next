import { apiClient } from "../api-client";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  isSuccess: boolean;
  code: string;
  message: string;
  result: {
    nickname: string;
    accessToken: string;
  };
}

// 로그인은 토큰이 필요 없으므로 apiClient 사용
export function login(body: LoginRequest) {
  return apiClient
    .post("auth/login", { json: body })
    .json<LoginResponse>();
}

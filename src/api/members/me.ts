import { authApi } from "../auth-api";

export interface MemberInfo {
  email: string;
  nickname: string;
  createdAt: string;
}

interface MeResponse {
  isSuccess: boolean;
  code: string;
  message: string;
  result: MemberInfo;
}

// 내 정보 조회는 토큰이 필요하므로 authApi 사용
export async function getMe(): Promise<MemberInfo> {
  const response = await authApi
    .get("members/me")
    .json<MeResponse>();
  return response.result;
}

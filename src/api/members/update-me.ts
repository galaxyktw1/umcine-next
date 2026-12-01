import { authApi } from "../auth-api";
import type { MemberInfo } from "./me";

export interface UpdateMeRequest {
  nickname: string;
}

interface UpdateMeResponse {
  isSuccess: boolean;
  code: string;
  message: string;
  result: MemberInfo;
}

// 내 정보 수정도 토큰이 필요하므로 authApi 사용
export function updateMe(body: UpdateMeRequest) {
  return authApi
    .patch("members/me", { json: body })
    .json<UpdateMeResponse>();
}

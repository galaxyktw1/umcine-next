// JWT payload의 sub(회원 ID)를 꺼냄
// payload는 암호화가 아니라 Base64URL 인코딩이라 프론트에서도 읽을 수 있음
export function getMemberIdFromToken(
  token: string | null,
): number | null {
  if (!token) return null;

  try {
    const payload = token.split(".")[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const claims = JSON.parse(atob(base64)) as { sub?: string };
    const memberId = Number(claims.sub);
    return Number.isInteger(memberId) ? memberId : null;
  } catch {
    return null;
  }
}

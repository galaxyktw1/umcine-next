// Next.js에서는 브라우저에서 쓸 환경 변수 이름이 NEXT_PUBLIC_으로 시작해야 함
// (process.env.NEXT_PUBLIC_XXX 형태로 직접 써야 빌드 때 값이 들어감)
const tmdbApiBaseUrl = process.env.NEXT_PUBLIC_TMDB_API_BASE_URL;
const tmdbAccessToken = process.env.NEXT_PUBLIC_TMDB_ACCESS_TOKEN;
const umcApiBaseUrl = process.env.NEXT_PUBLIC_UMC_API_BASE_URL;

if (!tmdbApiBaseUrl || !tmdbAccessToken) {
  throw new Error("TMDB 환경 변수가 필요해요.");
}

if (!umcApiBaseUrl) {
  throw new Error("UMC 백엔드 환경 변수가 필요해요.");
}

export const env = {
  tmdbApiBaseUrl,
  tmdbAccessToken,
  umcApiBaseUrl,
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "",
};

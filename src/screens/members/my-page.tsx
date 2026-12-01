"use client";

import Link from "next/link";
import { isHTTPError } from "ky";
import { useState, type SubmitEvent } from "react";
import { checkEmail } from "../../api/members/check-email";
import { checkNickname } from "../../api/members/check-nickname";
import { getMemberRatings } from "../../api/members/get-member-ratings";
import type { MemberRating } from "../../api/members/models";
import { cn } from "../../utils/cn";

const inputClass = cn(
  "flex-1 rounded-md border border-gray-300",
  "bg-white px-4 py-2.5 text-sm",
);

const buttonClass = cn(
  "rounded-md bg-[#3563e9] px-5 py-2.5",
  "text-sm font-bold text-white disabled:opacity-50",
);

const cardClass = cn(
  "rounded-lg border border-gray-200 bg-white p-6",
);

export function MyPage() {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-[28px] font-extrabold">내 정보</h1>
      <DuplicateCheck
        title="닉네임 중복 체크"
        placeholder="닉네임을 입력해 주세요"
        targetName="닉네임"
        request={checkNickname}
      />
      <DuplicateCheck
        title="이메일 중복 체크"
        placeholder="이메일을 입력해 주세요"
        targetName="이메일"
        request={checkEmail}
      />
      <MemberRatings />
    </section>
  );
}

type DuplicateCheckProps = {
  title: string;
  placeholder: string;
  targetName: string;
  request: (value: string) => Promise<{ available: boolean }>;
};

function DuplicateCheck({
  title,
  placeholder,
  targetName,
  request,
}: DuplicateCheckProps) {
  const [value, setValue] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedValue = value.trim();

    if (!trimmedValue) {
      setIsAvailable(null);
      setMessage(`${targetName}을 입력해 주세요.`);
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      const response = await request(trimmedValue);
      setIsAvailable(response.available);
      setMessage(
        response.available
          ? `사용 가능한 ${targetName}이에요.`
          : `이미 사용 중인 ${targetName}이에요.`,
      );
    } catch {
      setIsAvailable(null);
      setMessage("서버에 연결하지 못했어요.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={cardClass}>
      <h2 className="mb-3 text-lg font-bold">{title}</h2>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          aria-label={targetName}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          className={inputClass}
        />
        <button
          type="submit"
          disabled={isLoading}
          className={buttonClass}
        >
          {isLoading ? "확인 중..." : "중복 확인"}
        </button>
      </form>
      {message && (
        <p
          className={cn(
            "mt-3 text-sm font-bold",
            isAvailable === true && "text-green-600",
            isAvailable === false && "text-red-500",
            isAvailable === null && "text-gray-500",
          )}
        >
          {message}
        </p>
      )}
    </div>
  );
}

function MemberRatings() {
  const [memberIdText, setMemberIdText] = useState("1");
  const [ratings, setRatings] = useState<MemberRating[] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const memberId = Number(memberIdText);

    setRatings(null);

    if (!Number.isInteger(memberId) || memberId <= 0) {
      setErrorMessage("올바르지 않은 회원 번호예요.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await getMemberRatings(memberId);
      setRatings(response);
    } catch (error) {
      if (isHTTPError(error) && error.response.status === 404) {
        setErrorMessage("존재하지 않는 회원이에요.");
      } else {
        setErrorMessage("평점을 불러오지 못했어요.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={cardClass}>
      <h2 className="mb-3 text-lg font-bold">유저별 평점 조회</h2>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          aria-label="회원 번호"
          value={memberIdText}
          onChange={(event) => setMemberIdText(event.target.value)}
          placeholder="회원 번호를 입력해 주세요"
          className={inputClass}
        />
        <button
          type="submit"
          disabled={isLoading}
          className={buttonClass}
        >
          {isLoading ? "조회 중..." : "평점 조회"}
        </button>
      </form>

      {errorMessage && (
        <p className="mt-3 text-sm font-bold text-red-500">
          {errorMessage}
        </p>
      )}

      {ratings && ratings.length === 0 && (
        <p className="mt-3 text-sm text-gray-500">
          아직 남긴 평점이 없어요.
        </p>
      )}

      {ratings && ratings.length > 0 && (
        <ul className="mt-4 flex flex-col gap-3">
          {ratings.map((rating) => (
            <li
              key={rating.ratingId}
              className="rounded-md border border-gray-200 p-4"
            >
              <div className="flex items-center justify-between">
                <Link
                  href={`/movies/${rating.movieId}`}
                  className="font-bold text-[#3563e9]"
                >
                  영화 #{rating.movieId} →
                </Link>
                <span className="text-yellow-400">
                  {"★".repeat(rating.score)}
                  <span className="text-gray-300">
                    {"★".repeat(5 - rating.score)}
                  </span>
                </span>
              </div>
              <p className="mt-2 text-sm text-gray-700">
                {rating.comment || "코멘트가 없어요."}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                {rating.createdAt.slice(0, 10).replaceAll("-", ".")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

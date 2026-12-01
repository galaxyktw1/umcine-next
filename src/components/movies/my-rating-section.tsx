"use client";

import Link from "next/link";
import { useState } from "react";
import type { MemberRating } from "../../api/members/models";
import {
  useDeleteRatingMutation,
  useMyRatingQuery,
  useSaveRatingMutation,
} from "../../hooks/use-my-rating";
import { useAuthStore } from "../../stores/auth-store";
import { cn } from "../../utils/cn";

// 영화 상세의 "내 평점" 영역
export function MyRatingSection({ movieId }: { movieId: number }) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const myRatingQuery = useMyRatingQuery(movieId);

  if (!accessToken) {
    return (
      <SectionBox>
        <p className="text-sm text-gray-500">
          로그인하면 평점을 남길 수 있어요.{" "}
          <Link href="/login" className="font-bold text-[#3563e9]">
            로그인
          </Link>
        </p>
      </SectionBox>
    );
  }

  if (myRatingQuery.isPending) {
    return (
      <SectionBox>
        <p className="text-sm text-gray-500">
          내 평점을 불러오는 중이에요.
        </p>
      </SectionBox>
    );
  }

  const rating = myRatingQuery.data ?? null;

  // 평점이 바뀌면 key가 바뀌어 폼 초기값을 새로 채움
  return (
    <RatingForm
      key={rating ? `${rating.ratingId}-${rating.updatedAt}` : "new"}
      movieId={movieId}
      rating={rating}
    />
  );
}

function RatingForm({
  movieId,
  rating,
}: {
  movieId: number;
  rating: MemberRating | null;
}) {
  const [score, setScore] = useState(rating?.score ?? 0);
  const [comment, setComment] = useState(rating?.comment ?? "");
  const saveMutation = useSaveRatingMutation();
  const deleteMutation = useDeleteRatingMutation();

  const isBusy = saveMutation.isPending || deleteMutation.isPending;
  const canSave = score > 0 && comment.trim().length > 0 && !isBusy;

  const handleSave = () => {
    if (!canSave) return;
    saveMutation.mutate({
      ratingId: rating?.ratingId ?? null,
      movieId,
      score,
      comment: comment.trim(),
    });
  };

  const handleDelete = () => {
    if (!rating || isBusy) return;
    deleteMutation.mutate(rating.ratingId);
  };

  return (
    <SectionBox>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setScore(value)}
            aria-label={`${value}점`}
            className={cn(
              "cursor-pointer text-2xl",
              value <= score ? "text-yellow-400" : "text-gray-300",
            )}
          >
            ★
          </button>
        ))}
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="영화에 대한 한 줄 후기를 남겨 주세요."
        rows={3}
        className={cn(
          "mt-3 w-full resize-none rounded-md border border-gray-300",
          "bg-white px-3 py-2 text-sm outline-none",
          "focus:border-[#3563e9]",
        )}
      />

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={handleSave}
          disabled={!canSave}
          className={cn(
            "cursor-pointer rounded-md bg-[#3563e9] px-4 py-2",
            "text-xs font-bold text-white",
            "disabled:cursor-not-allowed disabled:bg-[#3563e9]/40",
          )}
        >
          {saveMutation.isPending
            ? "저장 중"
            : rating
              ? "평점 수정"
              : "평점 등록"}
        </button>
        {rating && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={isBusy}
            className={cn(
              "cursor-pointer rounded-md border border-red-400",
              "bg-white px-4 py-2 text-xs font-bold text-red-600",
              "disabled:cursor-not-allowed disabled:opacity-50",
            )}
          >
            {deleteMutation.isPending ? "삭제 중" : "평점 삭제"}
          </button>
        )}
      </div>
    </SectionBox>
  );
}

function SectionBox({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-sm font-bold">내 평점</p>
      {children}
    </div>
  );
}

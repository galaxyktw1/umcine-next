"use client";

import { cn } from "../../utils/cn";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

const MAX_VISIBLE_PAGES = 5;

function getVisiblePages(currentPage: number, totalPages: number) {
  const half = Math.floor(MAX_VISIBLE_PAGES / 2);
  let start = Math.max(1, currentPage - half);
  const end = Math.min(totalPages, start + MAX_VISIBLE_PAGES - 1);
  start = Math.max(1, end - MAX_VISIBLE_PAGES + 1);

  return Array.from(
    { length: end - start + 1 },
    (_, index) => start + index,
  );
}

const arrowClass = cn(
  "flex size-9 cursor-pointer items-center justify-center",
  "rounded-md border border-gray-200 bg-white",
  "disabled:cursor-not-allowed disabled:opacity-40",
);

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = getVisiblePages(currentPage, totalPages);

  return (
    <nav
      aria-label="페이지 이동"
      className="mt-10 flex items-center justify-center gap-1.5"
    >
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="이전 페이지"
        className={arrowClass}
      >
        <img src="/icons/chevron-left.svg" alt="" className="size-4" />
      </button>
      {pages.map((page) => (
        <button
          key={page}
          type="button"
          onClick={() => onPageChange(page)}
          aria-current={page === currentPage ? "page" : undefined}
          className={cn(
            "size-9 cursor-pointer rounded-md text-sm font-bold",
            page === currentPage
              ? "bg-[#3563e9] text-white"
              : "border border-gray-200 bg-white text-gray-600",
          )}
        >
          {page}
        </button>
      ))}
      <button
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="다음 페이지"
        className={arrowClass}
      >
        <img src="/icons/chevron-right.svg" alt="" className="size-4" />
      </button>
    </nav>
  );
}

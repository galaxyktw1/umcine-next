"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type SubmitEvent } from "react";
import { useLoginMutation } from "../../hooks/use-login-mutation";
import { useAuthStore } from "../../stores/auth-store";
import { cn } from "../../utils/cn";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass = cn(
  "w-full rounded-md border border-gray-300 bg-white",
  "py-2.5 pr-3 pl-9 text-sm outline-none",
  "focus:border-[#3563e9]",
);

export function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const loginMutation = useLoginMutation();
  const router = useRouter();
  const accessToken = useAuthStore((state) => state.accessToken);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  // TanStack Router의 beforeLoad 대신: 이미 로그인했으면 홈으로
  useEffect(() => {
    if (hasHydrated && accessToken) {
      router.replace("/");
    }
  }, [hasHydrated, accessToken, router]);

  const isEmailValid = EMAIL_REGEX.test(form.email.trim());
  const showEmailError = form.email.length > 0 && !isEmailValid;
  const canSubmit = isEmailValid && form.password.length > 0;

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit || loginMutation.isPending) return;

    loginMutation.mutate({
      email: form.email.trim(),
      password: form.password,
    });
  };

  return (
    <section className="mx-auto w-full max-w-[360px] py-16">
      <h1 className="mb-6 text-2xl font-extrabold">로그인</h1>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4"
      >
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-bold"
          >
            이메일
          </label>
          <div className="relative">
            <img
              src="/icons/mail.svg"
              alt=""
              className={cn(
                "absolute top-1/2 left-3 size-4 -translate-y-1/2",
                "opacity-50",
              )}
            />
            <input
              id="login-email"
              type="email"
              placeholder="name@example.com"
              value={form.email}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, email: e.target.value }))
              }
              className={cn(
                inputClass,
                showEmailError && "border-red-500",
              )}
            />
          </div>
          {showEmailError && (
            <p className="mt-1 text-xs text-red-500">
              올바른 이메일 형식이 아니에요.
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-bold"
          >
            비밀번호
          </label>
          <div className="relative">
            <img
              src="/icons/lock.svg"
              alt=""
              className={cn(
                "absolute top-1/2 left-3 size-4 -translate-y-1/2",
                "opacity-50",
              )}
            />
            <input
              id="login-password"
              type="password"
              placeholder="비밀번호"
              value={form.password}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  password: e.target.value,
                }))
              }
              className={inputClass}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={!canSubmit || loginMutation.isPending}
          className={cn(
            "mt-2 w-full cursor-pointer rounded-md bg-[#3563e9]",
            "py-3 text-sm font-bold text-white",
            "disabled:cursor-not-allowed disabled:bg-[#3563e9]/40",
          )}
        >
          {loginMutation.isPending ? "로그인 중" : "로그인"}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-gray-400">
        처음이신가요?{" "}
        <Link href="/signup" className="font-bold text-[#3563e9]">
          회원가입
        </Link>
      </p>
    </section>
  );
}

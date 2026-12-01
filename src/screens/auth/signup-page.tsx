"use client";

import Link from "next/link";
import { useState, type SubmitEvent } from "react";
import { checkEmailDuplicate } from "../../api/members/check-email-duplicate";
import { checkNicknameDuplicate } from "../../api/members/check-nickname-duplicate";
import { useSignupMutation } from "../../hooks/use-signup-mutation";
import { cn } from "../../utils/cn";

// 이메일 형식 검사
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// 영문 대소문자, 숫자, 특수문자(!@#$%^&*)를 모두 포함해 8자 이상
const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])[A-Za-z0-9!@#$%^&*]{8,}$/;

const DEFAULT_FORM = {
  email: "",
  nickname: "",
  password: "",
  passwordConfirm: "",
};

type DefaultFormKey = keyof typeof DEFAULT_FORM;
type DefaultFormValue = (typeof DEFAULT_FORM)[DefaultFormKey];

const DEFAULT_DUPLICATE_CHECK = {
  isChecking: false,
  isAvailable: false,
};

type DuplicateCheckKey = "email" | "nickname";

const inputClass = cn(
  "w-full rounded-md border bg-white px-3 py-2.5 text-sm",
  "outline-none focus:border-[#3563e9]",
  "disabled:bg-gray-100",
);

const checkButtonClass = cn(
  "absolute top-1/2 right-2 -translate-y-1/2",
  "cursor-pointer px-2 text-xs font-bold text-[#3563e9]",
  "disabled:cursor-not-allowed disabled:text-gray-300",
);

export function SignupPage() {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [duplicateCheck, setDuplicateCheck] = useState({
    email: DEFAULT_DUPLICATE_CHECK,
    nickname: DEFAULT_DUPLICATE_CHECK,
  });
  // 가입 요청의 진행·성공·실패 상태를 useMutation이 관리
  const signupMutation = useSignupMutation();

  // 입력값의 유효성 검사
  const isEmailValid = EMAIL_REGEX.test(form.email.trim());
  const isNicknameValid =
    form.nickname.trim().length >= 2 &&
    form.nickname.trim().length <= 12;
  const isPasswordValid = PASSWORD_REGEX.test(form.password);
  const isPasswordConfirmValid =
    form.passwordConfirm.length > 0 &&
    form.password === form.passwordConfirm;

  // 값을 입력했는데 조건을 만족하지 못할 때만 오류 표시
  const showEmailError = form.email.length > 0 && !isEmailValid;
  const showNicknameError =
    form.nickname.length > 0 && !isNicknameValid;
  const showPasswordError =
    form.password.length > 0 && !isPasswordValid;
  const showPasswordConfirmError =
    form.passwordConfirm.length > 0 && !isPasswordConfirmValid;

  const isFormValid =
    isEmailValid &&
    isNicknameValid &&
    isPasswordValid &&
    isPasswordConfirmValid;

  // 입력 조건과 두 중복 확인을 모두 통과해야 제출 가능
  const canSubmit =
    isFormValid &&
    duplicateCheck.email.isAvailable &&
    duplicateCheck.nickname.isAvailable;

  const handleChangeField = (
    key: DefaultFormKey,
    value: DefaultFormValue,
  ) => {
    if (key === "email" || key === "nickname") {
      if (duplicateCheck[key].isChecking) return;
      // 확인한 값을 바꾸면 다시 중복 확인해야 함
      setDuplicateCheck((prev) => ({
        ...prev,
        [key]: DEFAULT_DUPLICATE_CHECK,
      }));
    }
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleCheckDuplicate = async (key: DuplicateCheckKey) => {
    const isValid = key === "email" ? isEmailValid : isNicknameValid;
    if (!isValid || duplicateCheck[key].isChecking) return;

    const label = key === "email" ? "이메일" : "닉네임";
    setDuplicateCheck((prev) => ({
      ...prev,
      [key]: { isChecking: true, isAvailable: false },
    }));

    try {
      const response =
        key === "email"
          ? await checkEmailDuplicate(form.email.trim())
          : await checkNicknameDuplicate(form.nickname.trim());
      const isAvailable = response.available;
      setDuplicateCheck((prev) => ({
        ...prev,
        [key]: { ...prev[key], isAvailable },
      }));
      alert(
        isAvailable
          ? `사용할 수 있는 ${label}이에요.`
          : `이미 사용 중인 ${label}이에요.`,
      );
    } catch {
      setDuplicateCheck((prev) => ({
        ...prev,
        [key]: { ...prev[key], isAvailable: false },
      }));
      alert("중복 확인에 실패했어요. 다시 시도해 주세요.");
    } finally {
      setDuplicateCheck((prev) => ({
        ...prev,
        [key]: { ...prev[key], isChecking: false },
      }));
    }
  };

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit || signupMutation.isPending) return;

    signupMutation.mutate({
      email: form.email.trim(),
      nickname: form.nickname.trim(),
      password: form.password,
    });
  };

  return (
    <section className="mx-auto w-full max-w-[360px] py-10">
      <h1 className="mb-6 text-2xl font-extrabold">회원가입</h1>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4"
      >
        <Field label="이메일" htmlFor="signup-email">
          <div className="relative">
            <input
              id="signup-email"
              type="email"
              placeholder="example@email.com"
              value={form.email}
              onChange={(e) =>
                handleChangeField("email", e.target.value)
              }
              disabled={duplicateCheck.email.isChecking}
              className={cn(
                inputClass,
                "pr-20",
                showEmailError ? "border-red-500" : "border-gray-300",
              )}
            />
            <button
              type="button"
              disabled={
                !isEmailValid || duplicateCheck.email.isChecking
              }
              onClick={() => handleCheckDuplicate("email")}
              className={checkButtonClass}
            >
              {duplicateCheck.email.isChecking
                ? "확인 중"
                : "중복 확인"}
            </button>
          </div>
          {showEmailError && (
            <ErrorText>올바른 이메일 형식이 아니에요.</ErrorText>
          )}
        </Field>

        <Field label="닉네임" htmlFor="signup-nickname">
          <div className="relative">
            <input
              id="signup-nickname"
              type="text"
              placeholder="2~12자"
              value={form.nickname}
              onChange={(e) =>
                handleChangeField("nickname", e.target.value)
              }
              disabled={duplicateCheck.nickname.isChecking}
              className={cn(
                inputClass,
                "pr-20",
                showNicknameError
                  ? "border-red-500"
                  : "border-gray-300",
              )}
            />
            <button
              type="button"
              disabled={
                !isNicknameValid || duplicateCheck.nickname.isChecking
              }
              onClick={() => handleCheckDuplicate("nickname")}
              className={checkButtonClass}
            >
              {duplicateCheck.nickname.isChecking
                ? "확인 중"
                : "중복 확인"}
            </button>
          </div>
          {showNicknameError && (
            <ErrorText>닉네임은 2자 이상 12자 이하로 입력해 주세요.</ErrorText>
          )}
        </Field>

        <Field label="비밀번호" htmlFor="signup-password">
          <input
            id="signup-password"
            type="password"
            placeholder="비밀번호 입력"
            value={form.password}
            onChange={(e) =>
              handleChangeField("password", e.target.value)
            }
            className={cn(
              inputClass,
              showPasswordError ? "border-red-500" : "border-gray-300",
            )}
          />
          <p className="mt-1 text-[11px] text-gray-400">
            영문 대소문자, 숫자, 특수문자(!@#$%^&*)를 모두 포함해 8자
            이상 입력해 주세요.
          </p>
          {showPasswordError && (
            <ErrorText>비밀번호 조건을 만족하지 않아요.</ErrorText>
          )}
        </Field>

        <Field label="비밀번호 확인" htmlFor="signup-password-confirm">
          <input
            id="signup-password-confirm"
            type="password"
            placeholder="비밀번호 재입력"
            value={form.passwordConfirm}
            onChange={(e) =>
              handleChangeField("passwordConfirm", e.target.value)
            }
            className={cn(
              inputClass,
              showPasswordConfirmError
                ? "border-red-500"
                : "border-gray-300",
            )}
          />
          {showPasswordConfirmError && (
            <ErrorText>비밀번호가 일치하지 않아요.</ErrorText>
          )}
        </Field>

        <button
          type="submit"
          disabled={!canSubmit || signupMutation.isPending}
          className={cn(
            "mt-2 w-full cursor-pointer rounded-md bg-[#3563e9]",
            "py-3 text-sm font-bold text-white",
            "disabled:cursor-not-allowed disabled:bg-[#3563e9]/40",
          )}
        >
          {signupMutation.isPending ? "가입 중" : "가입하기"}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-gray-400">
        이미 계정이 있으신가요?{" "}
        <Link href="/login" className="font-bold text-[#3563e9]">
          로그인
        </Link>
      </p>
    </section>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-bold">
        {label}
      </label>
      {children}
    </div>
  );
}

function ErrorText({ children }: { children: React.ReactNode }) {
  return <p className="mt-1 text-xs text-red-500">{children}</p>;
}

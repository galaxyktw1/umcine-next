"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent } from "react";
import { checkNicknameDuplicate } from "../../api/members/check-nickname-duplicate";
import type { MemberInfo } from "../../api/members/me";
import { ProfileAvatar } from "../../components/profile-avatar";
import { useMeQuery } from "../../hooks/use-me-query";
import { useUpdateMeMutation } from "../../hooks/use-update-me-mutation";
import { useProfileStore } from "../../stores/profile-store";
import { cn } from "../../utils/cn";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export function ProfileEditPage() {
  const meQuery = useMeQuery();

  if (!meQuery.data) {
    return (
      <p className="py-24 text-center text-sm text-gray-500">
        내 정보를 불러오는 중이에요.
      </p>
    );
  }

  // 내 정보를 받은 뒤에 폼을 그려야 입력칸 초기값이 채워짐
  return <ProfileEditForm me={meQuery.data} />;
}

function ProfileEditForm({ me }: { me: MemberInfo }) {
  const router = useRouter();
  const updateMeMutation = useUpdateMeMutation();
  const savedNickname = me.nickname;
  const email = me.email;
  const savedImageUrl = useProfileStore(
    (state) => state.profileImageUrl,
  );
  const updateProfile = useProfileStore(
    (state) => state.updateProfile,
  );

  const [nickname, setNickname] = useState(savedNickname);
  const [imageUrl, setImageUrl] = useState(savedImageUrl);
  const [isChecking, setIsChecking] = useState(false);
  const [checkedNickname, setCheckedNickname] = useState<
    string | null
  >(null);

  const trimmedNickname = nickname.trim();
  const isNicknameValid =
    trimmedNickname.length >= 2 && trimmedNickname.length <= 12;
  const isNicknameChanged = trimmedNickname !== savedNickname;
  // 닉네임을 바꿨다면 바꾼 값으로 중복 확인을 통과해야 함
  const isNicknameReady =
    isNicknameValid &&
    (!isNicknameChanged || checkedNickname === trimmedNickname);
  const hasChanges = isNicknameChanged || imageUrl !== savedImageUrl;
  const canSave =
    isNicknameReady && hasChanges && !updateMeMutation.isPending;

  const handleCheckNickname = async () => {
    if (!isNicknameValid || isChecking) return;

    setIsChecking(true);
    try {
      const response = await checkNicknameDuplicate(trimmedNickname);
      if (response.available) {
        setCheckedNickname(trimmedNickname);
        alert("사용할 수 있는 닉네임이에요.");
      } else {
        setCheckedNickname(null);
        alert("이미 사용 중인 닉네임이에요.");
      }
    } catch {
      alert("중복 확인에 실패했어요. 다시 시도해 주세요.");
    } finally {
      setIsChecking(false);
    }
  };

  const handleChangeImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_IMAGE_SIZE) {
      alert("이미지는 최대 5MB까지 올릴 수 있어요.");
      return;
    }

    setImageUrl(URL.createObjectURL(file));
  };

  const handleSave = () => {
    if (!canSave) return;

    // 프로필 이미지는 API가 없어서 브라우저에만 저장
    if (imageUrl !== savedImageUrl) {
      updateProfile({
        nickname: trimmedNickname,
        profileImageUrl: imageUrl,
      });
    }

    // 닉네임은 PATCH /members/me로 서버에 저장
    if (isNicknameChanged) {
      updateMeMutation.mutate(
        { nickname: trimmedNickname },
        { onSuccess: () => router.push("/me") },
      );
      return;
    }

    alert("변경사항을 저장했어요.");
    router.push("/me");
  };

  const handleWithdraw = () => {
    alert("회원 탈퇴는 API 연결 후 사용할 수 있어요.");
  };

  return (
    <section className="flex min-h-[600px] flex-col">
      <div className="mb-10 flex items-start justify-between">
        <div>
          <h1 className="text-[28px] font-extrabold">내 정보 수정</h1>
          <p className="mt-1 text-xs text-gray-500">
            닉네임과 프로필 이미지만 변경할 수 있어요.
          </p>
        </div>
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
          {updateMeMutation.isPending ? "저장 중" : "변경사항 저장"}
        </button>
      </div>

      <div className="flex flex-col gap-10 sm:flex-row">
        <div className="flex flex-col items-center sm:w-1/2">
          <label className="relative cursor-pointer">
            <ProfileAvatar imageUrl={imageUrl} className="size-20" />
            <span
              className={cn(
                "absolute right-0 bottom-0 flex size-6 items-center",
                "justify-center rounded-full border border-gray-300",
                "bg-white",
              )}
            >
              <img src="/icons/edit.svg" alt="" className="size-3" />
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleChangeImage}
              className="hidden"
            />
          </label>
          <p className="mt-2 text-xs font-bold">프로필 이미지</p>
          <p className="mt-0.5 text-[11px] text-gray-400">
            선택 사항 · 최대 5MB
          </p>
        </div>

        <div className="flex flex-1 flex-col gap-5">
          <div>
            <label
              htmlFor="edit-nickname"
              className="mb-1.5 block text-xs font-bold"
            >
              닉네임
            </label>
            <div className="relative">
              <input
                id="edit-nickname"
                value={nickname}
                onChange={(e) => {
                  setNickname(e.target.value);
                  setCheckedNickname(null);
                }}
                disabled={isChecking}
                className={cn(
                  "w-full rounded-md border bg-white py-2.5 pr-20 pl-3",
                  "text-sm outline-none focus:border-[#3563e9]",
                  isNicknameValid ? "border-gray-300" : "border-red-500",
                )}
              />
              <button
                type="button"
                onClick={handleCheckNickname}
                disabled={
                  !isNicknameValid || !isNicknameChanged || isChecking
                }
                className={cn(
                  "absolute top-1/2 right-2 -translate-y-1/2 px-2",
                  "cursor-pointer text-xs font-bold text-[#3563e9]",
                  "disabled:cursor-not-allowed disabled:text-gray-300",
                )}
              >
                {isChecking ? "확인 중" : "중복 확인"}
              </button>
            </div>
            {!isNicknameValid && (
              <p className="mt-1 text-xs text-red-500">
                닉네임은 2자 이상 12자 이하로 입력해 주세요.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="edit-email"
              className="mb-1.5 block text-xs font-bold"
            >
              이메일
            </label>
            <input
              id="edit-email"
              value={email}
              disabled
              className={cn(
                "w-full rounded-md border border-gray-200 bg-gray-50",
                "px-3 py-2.5 text-sm text-gray-500",
              )}
            />
          </div>
        </div>
      </div>

      <div
        className={cn(
          "mt-auto flex items-center justify-between rounded-md",
          "border border-red-300 bg-red-50 px-5 py-4",
        )}
      >
        <div>
          <p className="text-xs font-bold text-red-600">회원 탈퇴</p>
          <p className="mt-1 text-[11px] text-red-500">
            탈퇴하면 작성한 평점, 후기와 즐겨찾기가 모두 삭제되며 복구할 수
            없습니다.
          </p>
        </div>
        <button
          type="button"
          onClick={handleWithdraw}
          className={cn(
            "shrink-0 cursor-pointer rounded-md border border-red-400",
            "bg-white px-3 py-1.5 text-xs font-bold text-red-600",
          )}
        >
          회원 탈퇴
        </button>
      </div>
    </section>
  );
}

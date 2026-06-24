// src/components/game/GameStorageImage.tsx
//
// Firebase Storage 이미지 경로를 받아 실제 이미지로 표시하는 공통 컴포넌트임.
// 이미지가 없거나 로딩 실패했을 때만 WINKADIA 배경과 어울리는
// 크림·베이지·골드 톤 placeholder를 보여줌.
// 실제 사진이 들어온 경우에는 빛 오버레이 없이 사진 그대로 보여줌.

"use client"; // Firebase Storage URL을 브라우저에서 비동기로 가져오기 위해 클라이언트 컴포넌트로 사용함

import { useEffect, useState } from "react"; // Storage URL 로딩 상태를 관리하기 위해 사용함
import { getGameStorageUrl } from "@/lib/game-storage"; // Storage 경로를 다운로드 URL로 바꾸는 함수를 가져옴

type GameStorageImageProps = {
  path: string;
  alt: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
}; // Storage 이미지 컴포넌트 props 타입임

export default function GameStorageImage({
  path,
  alt,
  className = "",
  imageClassName = "",
}: GameStorageImageProps) {
  const [imageUrl, setImageUrl] = useState(""); // 실제 다운로드 URL을 저장함
  const [hasError, setHasError] = useState(false); // 이미지 로딩 실패 여부를 저장함

  useEffect(() => {
    let isMounted = true; // 컴포넌트가 언마운트된 뒤 상태 업데이트를 막기 위한 플래그임

    async function loadImageUrl() {
      try {
        setHasError(false);
        setImageUrl("");

        const url = await getGameStorageUrl(path); // Storage 경로를 실제 URL로 변환함

        if (isMounted) {
          setImageUrl(url);
        }
      } catch {
        if (isMounted) {
          setHasError(true);
          setImageUrl("");
        }
      }
    }

    loadImageUrl();

    return () => {
      isMounted = false;
    };
  }, [path]);

  const shouldShowPlaceholder = !imageUrl || hasError;

  return (
    <div className={`relative overflow-hidden bg-[#fff8ed] ${className}`}>
      {/* 실제 이미지가 들어온 경우: 빛 오버레이 없이 사진만 그대로 보여줌 */}
      {!shouldShowPlaceholder ? (
        <img
          src={imageUrl}
          alt={alt}
          className={`h-full w-full object-cover ${imageClassName}`}
          draggable={false}
          onError={() => {
            setHasError(true);
            setImageUrl("");
          }}
        />
      ) : (
        <>
          {/* 이미지가 없거나 실패했을 때만 보이는 빈 사진 배경 */}
          <div className="absolute inset-0 bg-[linear-gradient(135deg,#fffaf2_0%,#fbf6ed_30%,#f4eadb_66%,#ead6b7_100%)]" />

          {/* placeholder 전용 은은한 결감. 실제 사진에는 적용 안 됨 */}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,248,237,0.08),rgba(95,73,48,0.12))]" />

          <div className="pointer-events-none absolute inset-[1px] rounded-[inherit] border border-[#e2cdae]/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.72)]" />
        </>
      )}
    </div>
  );
}
// src/app/sanctuary/layout.tsx
//
// sanctuary 경로 전체를 감싸는 공통 레이아웃임.
// 리디자인 기준으로 전체 배경을 크림/골드톤으로 통일함.
// 기존 Navbar, Footer, 썸네일 프리페치 연결은 유지함.
// 페이지별 콘텐츠 폭과 중앙 정렬은 각 page.tsx에서 처리함.
// Footer는 main 밖에 두고, overflow-hidden wrapper 밖에 둬서 잘리지 않게 함.
//
// 중요:
// globals.css는 건드리지 않음.
// Footer가 들어가는 부모를 viewport 전체 기준으로 잡기 위해
// sanctuary wrapper는 w-full, Footer wrapper는 w-screen을 사용함.
// left-1/2, -translate-x-1/2 같은 강제 이동은 사용하지 않음.

"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import AuthGuard from "@/components/auth/AuthGuard";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { seriesVideos } from "@/data/series-videos";
import { prefetchThumbnails } from "@/lib/thumbnail-cache";

export default function SanctuaryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const isGamePlayRoute = pathname.startsWith("/sanctuary/game/play/");
  // 실제 게임 플레이 화면인지 판단함
  // 게임 플레이 화면은 별도 전체 화면처럼 보여야 하므로 상단 여백을 제거함

  useEffect(() => {
    prefetchThumbnails(seriesVideos.map((video) => video.thumbnailPath));
  }, []);
  // sanctuary 진입 시 시리즈 썸네일을 미리 불러옴

  return (
    <div className="relative flex min-h-[100dvh] w-full min-w-0 flex-col overflow-x-hidden bg-[#fbf6ed] text-[#211b15]">
      {/* sanctuary 전체 레이아웃 wrapper임 */}
      {/* 부모 기준을 화면 전체 너비로 유지하기 위해 w-full, min-w-0만 사용함 */}

      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Navbar와 page content, 배경 장식만 감싸는 영역임 */}
        {/* 배경 장식 때문에 필요한 overflow-hidden은 이 안쪽 wrapper에만 적용함 */}
        {/* Footer는 이 wrapper 밖에 있으므로 잘리지 않음 */}

        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          {/* 전체 sanctuary 배경 장식을 이 wrapper 안에서만 보이게 자름 */}

          <div className="absolute left-[-220px] top-[-260px] h-[560px] w-[560px] rounded-full bg-[#ead6b7]/55 blur-[150px]" />
          {/* 좌측 상단의 은은한 골드/크림 빛 번짐 장식임 */}

          <div className="absolute right-[-260px] top-[180px] h-[620px] w-[620px] rounded-full bg-[#fff1d8]/80 blur-[170px]" />
          {/* 우측 상단~중단의 밝은 크림 빛 번짐 장식임 */}

          <div className="absolute bottom-[-260px] left-[20%] h-[540px] w-[540px] rounded-full bg-[#eadcc7]/65 blur-[150px]" />
          {/* 하단 쪽의 부드러운 배경 빛 번짐 장식임 */}

          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.68),_rgba(255,255,255,0)_56%)]" />
          {/* 화면 상단에서 내려오는 흰빛 radial 배경 장식임 */}
        </div>

        <Navbar />
        {/* sanctuary 공통 상단 네비게이션임 */}

        <main
          className="relative z-10 w-full min-w-0 flex-1"
          style={{ paddingTop: isGamePlayRoute ? 0 : "86px" }}
        >
          {/* 페이지 실제 콘텐츠 영역임 */}
          {/* 일반 페이지는 Navbar 높이만큼 paddingTop을 주고, 게임 플레이 페이지는 전체 화면용이라 paddingTop을 제거함 */}

          <AuthGuard>{children}</AuthGuard>
        </main>
      </div>

      <div className="relative z-20 w-screen min-w-0 shrink-0 overflow-x-hidden">
        {/* sanctuary 공통 하단 푸터 영역임 */}
        {/* Footer의 부모를 viewport 전체 너비로 잡음 */}
        {/* 왼쪽 벽에 붙는 문제를 막기 위해 이 wrapper에서 w-screen을 사용함 */}

        <Footer />
      </div>
    </div>
  );
}
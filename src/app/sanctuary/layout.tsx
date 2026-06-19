// src/app/sanctuary/layout.tsx
//
// sanctuary 경로 전체를 감싸는 공통 레이아웃임.
// 리디자인 기준으로 전체 배경을 크림/골드톤으로 통일함.
// 기존 AuthGuard, Navbar, Footer, 썸네일 프리페치 연결은 유지함.

"use client"; // 이 파일이 브라우저에서 동작하는 클라이언트 컴포넌트임

import { useEffect } from "react"; // sanctuary 진입 시 썸네일을 백그라운드로 프리페치하기 위해 사용함
import { usePathname } from "next/navigation"; // 현재 경로가 실제 게임 플레이 페이지인지 확인하기 위해 사용함
import AuthGuard from "@/components/auth/AuthGuard"; // 로그인 여부를 확인하고 보호된 페이지 접근을 관리하는 컴포넌트를 가져옴
import Navbar from "@/components/layout/Navbar"; // sanctuary 영역 공통 상단 네비게이션을 가져옴
import Footer from "@/components/layout/Footer"; // sanctuary 영역 공통 하단 푸터를 가져옴
import { seriesVideos } from "@/data/series-videos"; // Home/Series 카드에 쓸 썸네일 path 목록을 가져옴
import { prefetchThumbnails } from "@/lib/thumbnail-cache"; // 백그라운드 URL 발급 + 이미지 바이트 프리로드를 트리거함

export default function SanctuaryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname(); // 현재 페이지 경로를 가져옴
  const isGamePlayRoute = pathname.startsWith("/sanctuary/game/play/"); // 실제 게임 플레이 화면인지 판단함

  useEffect(() => {
    prefetchThumbnails(seriesVideos.map((video) => video.thumbnailPath));
  }, []); // sanctuary 진입 시 시리즈 썸네일을 미리 불러옴

  return (
    <AuthGuard>
      <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#fbf6ed] text-[#211b15]">
        {/* 전체 sanctuary 배경 영역임 */}
        <div className="pointer-events-none absolute left-[-220px] top-[-260px] h-[560px] w-[560px] rounded-full bg-[#ead6b7]/55 blur-[150px]" />
        <div className="pointer-events-none absolute right-[-260px] top-[180px] h-[620px] w-[620px] rounded-full bg-[#fff1d8]/80 blur-[170px]" />
        <div className="pointer-events-none absolute bottom-[-260px] left-[20%] h-[540px] w-[540px] rounded-full bg-[#eadcc7]/65 blur-[150px]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.68),_rgba(255,255,255,0)_56%)]" />

        <Navbar />

        <main
          className="relative z-10 w-full flex-1"
          style={{ paddingTop: isGamePlayRoute ? 0 : "86px" }}
        >
          {children}
        </main>

        <div className="relative z-10 mt-auto w-full">
          <Footer />
        </div>
      </div>
    </AuthGuard>
  );
}
// src/app/sanctuary/layout.tsx
//
// sanctuary 경로 전체를 감싸는 공통 레이아웃임.
// 리디자인 기준으로 전체 배경을 크림/골드톤으로 통일함.
// 기존 Navbar, Footer, 썸네일 프리페치 연결은 유지함.
// 페이지별 콘텐츠 폭과 중앙 정렬은 각 page.tsx에서 처리함.
// 여기에서 공통 max-width shell을 걸면 Game 페이지처럼 이미 자체 중앙 정렬을 가진 페이지까지 틀어질 수 있음.
// Footer가 overflow-hidden 부모 안에 갇히지 않도록 Footer를 장식/본문 wrapper 밖으로 분리함.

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
  const isGamePlayRoute = pathname.startsWith("/sanctuary/game/play/");
  // 실제 게임 플레이 화면인지 판단함
  // 게임 플레이 화면은 별도 전체 화면처럼 보여야 하므로 상단 여백을 제거함

  useEffect(() => {
    prefetchThumbnails(seriesVideos.map((video) => video.thumbnailPath));
  }, []);
  // sanctuary 진입 시 시리즈 썸네일을 미리 불러옴
  // Home/Series 페이지에서 썸네일이 늦게 뜨는 현상을 줄이기 위한 처리임

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col bg-[#fbf6ed] text-[#211b15]">
      {/* sanctuary 전체 레이아웃 wrapper임 */}
      {/* Footer까지 포함하는 최상위 wrapper에는 overflow-hidden을 걸지 않음 */}
      {/* 그래야 Footer가 부모 영역 안에서 잘리거나 왼쪽 폭에 갇히지 않음 */}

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
          {/* 실제 보호가 필요한 페이지 콘텐츠만 AuthGuard로 감쌈 */}

          <AuthGuard>{children}</AuthGuard>
        </main>
      </div>

      <div className="relative z-20 w-full shrink-0">
        {/* sanctuary 공통 하단 푸터 영역임 */}
        {/* overflow-hidden이 걸린 본문 wrapper 밖에 있으므로 화면 전체 너비를 정상적으로 사용함 */}

        <Footer />
      </div>
    </div>
  );
}
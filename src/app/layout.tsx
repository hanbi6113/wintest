// src/app/layout.tsx

import type { Metadata } from "next"; // Next.js에서 메타데이터 타입을 가져옴
import "./globals.css"; // 전체 앱에 적용되는 전역 CSS 파일을 불러옴
import { AuthProvider } from "@/contexts/AuthContext"; // 로그인 상태를 앱 전체에서 사용할 수 있게 감싸주는 Provider를 가져옴
import { LanguageProvider } from "@/contexts/LanguageContext"; // 언어 상태를 앱 전체에서 사용할 수 있게 감싸주는 Provider를 가져옴
import { HeartTrail } from "@/components/effects/ParticleEffect"; // 마우스를 따라다니는 하트 트레일 효과를 사이트 전체에서 사용하기 위해 가져옴

export const metadata: Metadata = {
  // Next.js에서 사용하는 사이트 기본 메타데이터를 정의함
  title: "Winkadia — The Sanctuary", // 브라우저 탭에 표시될 사이트 제목을 설정함
  description:
    "A place where only the chosen may enter. Witness tales of destiny and romance in the world of Winkadia.", // 사이트 설명 문구를 설정함
  icons: { icon: "/favicon.ico" }, // 사이트 파비콘 아이콘 경로를 설정함
};

export default function RootLayout({
  // 전체 페이지를 감싸는 최상위 레이아웃 컴포넌트임
  children,
}: {
  children: React.ReactNode; // 현재 접속한 페이지 컴포넌트가 children으로 들어옴
}) {
  return (
    <html
      lang="ko"
      data-scroll-behavior="smooth"
      className="h-full w-full overflow-x-hidden"
      suppressHydrationWarning
    >
      <body
        className="m-0 min-h-dvh w-full overflow-x-hidden bg-sanctuary"
        suppressHydrationWarning
      >
        {/* 전체 body가 브라우저 화면 전체 너비를 기준으로 잡히도록 함 */}
        {/* 여기에는 max-w, mx-auto, container, px-* 같은 공통 wrapper를 절대 넣지 않음 */}

        <LanguageProvider>
          {/* 언어 상태를 앱 전체에서 사용할 수 있도록 감쌈 */}

          <AuthProvider>
            {/* 인증 상태를 앱 전체에서 사용할 수 있도록 실제 페이지 내용을 감쌈 */}

            <div className="min-h-dvh w-full min-w-0 overflow-x-hidden">
              {/* 실제 앱 페이지들이 들어가는 최상위 viewport 기준 wrapper임 */}
              {/* Footer가 부모 폭 안에 갇히지 않도록 w-full 기준만 잡음 */}
              {/* 여기에도 max-w, mx-auto, container, px-*를 절대 넣지 않음 */}

              {children}
            </div>
          </AuthProvider>
        </LanguageProvider>

        <div className="pointer-events-none fixed inset-0 z-[9999]">
          {/* 하트 트레일 효과가 문서 높이를 차지하지 않도록 fixed 레이어로 분리함 */}

          <HeartTrail />
        </div>
      </body>
    </html>
  );
}
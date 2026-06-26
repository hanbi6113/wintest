// src/components/layout/Footer.tsx
//
// sanctuary 영역 하단 푸터 컴포넌트임.
// 실제 게임 플레이 경로(/sanctuary/game/play/*)에서만 풀페이지 몰입을 위해 숨김.
// 푸터 자체는 CSS 전용 클래스 winkadia-footer-viewport로 화면 전체 너비를 강제함.
// 실제 콘텐츠는 Footer.tsx 내부 style로 헤더급 넓이까지 확장함.
// globals.css의 다른 전역 스타일은 건드리지 않음.

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Mail } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const footerColumns = [
  {
    title: "서비스",
    links: [
      { label: "이용권", href: "/legal/notice" },
      { label: "공지사항", href: "/legal/notice" },
      { label: "이벤트", href: "/sanctuary" },
      { label: "고객센터", href: "/legal/notice" },
    ],
  },
  {
    title: "콘텐츠",
    links: [
      { label: "시리즈", href: "/sanctuary/series" },
      { label: "갤러리", href: "/sanctuary/gallery" },
      { label: "세계관", href: "/sanctuary/world" },
      { label: "게임", href: "/sanctuary/game" },
    ],
  },
  {
    title: "회사",
    links: [
      { label: "회사 소개", href: "/legal/notice" },
      { label: "채용 안내", href: "/legal/notice" },
      { label: "이용 약관", href: "/legal/terms" },
      { label: "개인정보 처리방침", href: "/legal/privacy" },
    ],
  },
];

const socialLinks = [
  {
    label: "YouTube",
    href: "https://www.youtube.com/@%EC%9C%99%EC%B9%B4%EB%94%94%EC%95%84",
    text: "YT",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/winkadia?igsh=MTJqZXhvNDllaGFmMg%3D%3D&utm_source=qr",
    text: "IG",
  },
  {
    label: "X",
    href: "https://x.com",
    text: "X",
  },
];

export default function Footer() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const isGamePlayRoute = pathname.startsWith("/sanctuary/game/play/");

  if (isGamePlayRoute) {
    return null;
  }

  return (
    <footer className="winkadia-footer-viewport shrink-0 border-t border-[#dcc49f] bg-[#f1dfc2] text-[#34291d]">
      {/* 화면 전체 너비를 쓰는 푸터 배경 영역임 */}

      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {/* 푸터 배경 장식 영역임 */}

        <div className="absolute left-[-220px] top-[-220px] h-[460px] w-[460px] rounded-full bg-white/50 blur-[120px]" />
        <div className="absolute right-[-220px] bottom-[-260px] h-[560px] w-[560px] rounded-full bg-[#d7b478]/35 blur-[150px]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,250,242,0.75)_0%,rgba(241,223,194,0.96)_100%)]" />
      </div>

      <div
        className="winkadia-footer-center"
        style={{
          width: "min(1480px, calc(100vw - 72px))",
          maxWidth: "1480px",
        }}
      >
        {/* 실제 푸터 콘텐츠를 헤더와 비슷한 넓이로 크게 잡음 */}

        <div className="grid w-full grid-cols-1 justify-items-center gap-14 py-16 lg:grid-cols-[430px_560px_390px] lg:items-start lg:justify-between xl:gap-20">
          {/* 푸터 상단 콘텐츠 영역임 */}
          {/* 전체 레이아웃 폭과 컬럼 크기를 키워 헤더와 비슷한 스케일로 맞춤 */}

          <section className="flex w-full max-w-[430px] flex-col items-center text-center lg:items-start lg:text-left">
            <Link
              href="/sanctuary"
              className="inline-flex items-center justify-center gap-2"
              style={{ textDecoration: "none" }}
            >
              <span className="font-serif text-[44px] font-semibold tracking-[0.22em] text-[#241a11]">
                WINKADIA
              </span>
              <span className="-ml-1 -mt-8 text-[22px] text-[#b8873f]">
                ✦
              </span>
            </Link>

            <p className="mt-6 max-w-[430px] break-keep text-[18px] font-bold leading-[1.9] text-[#6f5b45]">
              WINKADIA는 판타지 세계를 담은 프리미엄 스토리형 아카이브
              플랫폼입니다.
            </p>

            <div className="mt-8 flex items-center justify-center gap-4 lg:justify-start">
              {socialLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-13 w-13 items-center justify-center rounded-full bg-[#b4843a] text-[14px] font-black text-white shadow-[0_12px_26px_rgba(125,83,28,0.2)] transition hover:-translate-y-0.5 hover:bg-[#93641f]"
                  aria-label={item.label}
                >
                  {item.text}
                </a>
              ))}

              <a
                href="mailto:its.winkadia@gmail.com"
                className="flex h-13 w-13 items-center justify-center rounded-full border border-[#cba978] bg-[#fff8ed] text-[#8a5d21] shadow-[0_12px_26px_rgba(125,83,28,0.12)] transition hover:-translate-y-0.5 hover:bg-white"
                aria-label="Contact"
              >
                <Mail size={20} />
              </a>
            </div>
          </section>

          <section className="grid w-full max-w-[560px] grid-cols-3 justify-items-center gap-10 text-center lg:pt-3">
            {footerColumns.map((column) => (
              <div key={column.title} className="flex flex-col items-center">
                <h2 className="mb-6 text-[18px] font-black text-[#3a2a19]">
                  {column.title}
                </h2>

                <div className="flex flex-col items-center gap-4">
                  {column.links.map((link) => (
                    <Link
                      key={`${column.title}-${link.label}`}
                      href={link.href}
                      className="w-fit py-1 text-[17px] font-bold leading-[1.6] text-[#756048] transition hover:translate-x-0.5 hover:text-[#9a6a24]"
                      style={{ textDecoration: "none" }}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </section>

          <section className="relative w-full max-w-[390px] overflow-hidden rounded-[30px] border border-[#d8bd91] bg-[#fff8ed]/90 p-9 text-center shadow-[0_22px_54px_rgba(111,75,31,0.14)]">
            <div className="pointer-events-none absolute right-[-42px] top-[-54px] h-[160px] w-[160px] rounded-full bg-[#f3d49b]/60 blur-[24px]" />

            <p className="relative text-[15px] font-black uppercase tracking-[0.2em] text-[#b4843a]">
              Start Your Story
            </p>

            <h2 className="relative mt-5 break-keep text-[28px] font-black leading-[1.35] tracking-[-0.04em] text-[#3a2a19]">
              더 많은 이야기를
              <br />
              만나보세요
            </h2>

            <p className="relative mt-5 break-keep text-[17px] font-bold leading-[1.85] text-[#7a6650]">
              새로운 판타지 세계와 선택형 스토리가 당신을 기다립니다.
            </p>

            <Link
              href="/sanctuary/game"
              className="relative mt-8 inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#c08a35] to-[#9e6b23] px-8 text-[16px] font-black text-white shadow-[0_14px_30px_rgba(158,107,35,0.28)] transition hover:-translate-y-0.5"
              style={{ textDecoration: "none" }}
            >
              <span>지금 시작하기</span>
              <ArrowRight size={19} />
            </Link>
          </section>
        </div>

        <div className="w-full border-t border-[#dcc49f]/80 py-5">
          <div className="flex w-full flex-col items-center justify-center gap-4 text-center text-[14px] font-bold text-[#806b54] md:flex-row md:justify-between">
            <p>
              {t.footer.copyright ||
                "© 2024 WINKADIA. All rights reserved."}
            </p>

            <div className="flex items-center justify-center gap-7">
              <Link
                href="/legal/terms"
                className="py-1 transition hover:text-[#9a6a24]"
                style={{ textDecoration: "none" }}
              >
                Terms
              </Link>

              <Link
                href="/legal/privacy"
                className="py-1 transition hover:text-[#9a6a24]"
                style={{ textDecoration: "none" }}
              >
                Privacy
              </Link>

              <a
                href="mailto:its.winkadia@gmail.com"
                className="py-1 transition hover:text-[#9a6a24]"
                style={{ textDecoration: "none" }}
              >
                Contact
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
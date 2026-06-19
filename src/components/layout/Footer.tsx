// src/components/layout/Footer.tsx
//
// sanctuary 영역 하단 푸터 컴포넌트임.
// 실제 게임 플레이 경로(/sanctuary/game/play/*)에서만 풀페이지 몰입을 위해 숨김.
// 리디자인 기준으로 크림 배경, 골드 포인트, 4컬럼 푸터 구조로 구성함.

"use client"; // 이 파일이 브라우저에서 동작하는 클라이언트 컴포넌트임

import Link from "next/link"; // 페이지 이동 링크를 만들기 위해 사용함
import { usePathname } from "next/navigation"; // 현재 경로 기준 푸터 숨김 여부를 판단하기 위해 사용함
import { useLanguage } from "@/contexts/LanguageContext"; // 현재 언어와 번역 문구를 가져오기 위해 사용함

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
]; // 푸터 중앙 컬럼 링크 데이터임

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
  {
    label: "Contact",
    href: "mailto:its.winkadia@gmail.com",
    text: "@",
  },
]; // 푸터 SNS 버튼 데이터임

export default function Footer() {
  const pathname = usePathname(); // 현재 페이지 경로를 가져옴
  const { t } = useLanguage(); // 기존 번역 문구를 가져옴

  const isGamePlayRoute = pathname.startsWith("/sanctuary/game/play/"); // 실제 게임 플레이 화면인지 판단함

  if (isGamePlayRoute) {
    return null;
  } // 실제 게임 플레이 화면에서는 푸터를 숨김

  return (
    <footer className="relative border-t border-[#eadcc7] bg-[#fbf1e1] text-[#34291d]">
      {/* 사이트 하단 전체 푸터 영역임 */}
      <div className="mx-auto grid w-full max-w-[1500px] grid-cols-1 gap-10 px-7 py-10 lg:grid-cols-[1.45fr_1.4fr_1.2fr] lg:px-12">
        <section>
          {/* 브랜드 소개 영역임 */}
          <Link
            href="/sanctuary"
            className="inline-flex items-center gap-1"
            style={{ textDecoration: "none" }}
          >
            <span className="font-serif text-[34px] font-semibold tracking-[0.18em] text-[#2f261c]">
              WINKADIA
            </span>
            <span className="-ml-1 -mt-5 text-[17px] text-[#b8873f]">✦</span>
          </Link>

          <p className="mt-4 max-w-[360px] break-keep text-[15px] font-medium leading-[1.75] text-[#76634e]">
            WINKADIA는 판타지 세계를 담은
            <br />
            프리미엄 스토리형 아카이브 플랫폼입니다.
          </p>

          <div className="mt-6 flex items-center gap-3">
            {/* SNS 원형 버튼 영역임 */}
            {socialLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target={item.href.startsWith("mailto:") ? undefined : "_blank"}
                rel={item.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#b68a4a] text-[13px] font-black text-white shadow-[0_8px_18px_rgba(125,83,28,0.18)] transition hover:-translate-y-0.5 hover:bg-[#9e6b23]"
                aria-label={item.label}
              >
                {item.text}
              </a>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-3 gap-7">
          {/* 푸터 중앙 링크 컬럼 영역임 */}
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h2 className="mb-4 text-[16px] font-black text-[#3a2a19]">
                {column.title}
              </h2>

              <div className="flex flex-col gap-2.5">
                {column.links.map((link) => (
                  <Link
                    key={`${column.title}-${link.label}`}
                    href={link.href}
                    className="text-[14px] font-medium text-[#76634e] transition hover:text-[#9a6a24]"
                    style={{ textDecoration: "none" }}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="rounded-[22px] border border-[#e4d2b9] bg-[#fff8ed] p-7 shadow-[0_12px_32px_rgba(111,75,31,0.08)]">
          {/* 오른쪽 CTA 카드 영역임 */}
          <h2 className="break-keep text-[19px] font-black text-[#5b3c17]">
            더 많은 이야기를 만나보세요
          </h2>

          <p className="mt-3 break-keep text-[14px] font-medium leading-[1.7] text-[#7a6650]">
            WINKADIA에서 새로운 판타지의 세계가 당신을 기다립니다.
          </p>

          <Link
            href="/sanctuary/game"
            className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#c08a35] to-[#9e6b23] px-6 text-[14px] font-black text-white shadow-[0_10px_22px_rgba(158,107,35,0.22)] transition hover:-translate-y-0.5"
            style={{ textDecoration: "none" }}
          >
            <span>지금 시작하기</span>
            <span aria-hidden="true">▶</span>
          </Link>
        </section>
      </div>

      <div className="border-t border-[#eadcc7] px-7 py-4 text-center text-[13px] font-medium text-[#8a7866]">
        {/* 카피라이트 영역임 */}
        {t.footer.copyright || "© 2024 WINKADIA. All rights reserved."}
      </div>
    </footer>
  );
}
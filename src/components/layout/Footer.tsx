// src/components/layout/Footer.tsx
//
// sanctuary 영역 하단 푸터 컴포넌트임.
// 실제 게임 플레이 경로(/sanctuary/game/play/*)에서만 풀페이지 몰입을 위해 숨김.
// 푸터 디자인은 기존 3단형 구조로 복구함.
// 푸터 배경은 화면 전체 너비로 깔고, 실제 콘텐츠는 mx-auto 컨테이너로 가운데 정렬함.
// left-1/2, w-screen, -translate-x-1/2 같은 강제 이동은 사용하지 않음.

"use client"; // 이 파일이 브라우저에서 동작하는 클라이언트 컴포넌트임

import Link from "next/link"; // 페이지 이동 링크를 만들기 위해 사용함
import { usePathname } from "next/navigation"; // 현재 경로 기준 푸터 숨김 여부를 판단하기 위해 사용함
import { ArrowRight, Mail } from "lucide-react"; // 푸터 CTA와 메일 아이콘을 사용함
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
]; // 푸터 SNS 버튼 데이터임

export default function Footer() {
  const pathname = usePathname(); // 현재 페이지 경로를 가져옴
  const { t } = useLanguage(); // 기존 번역 문구를 가져옴

  const isGamePlayRoute = pathname.startsWith("/sanctuary/game/play/");
  // 실제 게임 플레이 화면인지 판단함

  if (isGamePlayRoute) {
    return null;
  }
  // 실제 게임 플레이 화면에서는 푸터를 숨김

  return (
    <footer className="relative w-full shrink-0 overflow-hidden border-t border-[#dcc49f] bg-[#f1dfc2] text-[#34291d]">
      {/* 사이트 하단 전체 푸터 영역임 */}
      {/* 부모 layout이 전체 너비를 보장하므로 footer는 w-full만 사용함 */}

      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {/* 푸터 배경 장식 영역임 */}

        <div className="absolute left-[-180px] top-[-180px] h-[360px] w-[360px] rounded-full bg-white/45 blur-[100px]" />
        <div className="absolute right-[-160px] bottom-[-200px] h-[420px] w-[420px] rounded-full bg-[#d7b478]/30 blur-[120px]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,250,242,0.72)_0%,rgba(241,223,194,0.94)_100%)]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-6 sm:px-8 lg:px-10">
        {/* 실제 푸터 콘텐츠 중앙 컨테이너임 */}
        {/* mx-auto로 화면 가운데에 배치함 */}

        <div className="grid w-full grid-cols-1 gap-12 py-12 lg:grid-cols-[1.1fr_1.4fr_1.05fr] lg:items-start">
          {/* 푸터 상단 콘텐츠 영역임 */}

          <section>
            <Link
              href="/sanctuary"
              className="inline-flex items-center gap-1"
              style={{ textDecoration: "none" }}
            >
              <span className="font-serif text-[36px] font-semibold tracking-[0.2em] text-[#241a11]">
                WINKADIA
              </span>
              <span className="-ml-1 -mt-6 text-[18px] text-[#b8873f]">
                ✦
              </span>
            </Link>

            <p className="mt-5 max-w-[390px] break-keep text-[15px] font-bold leading-[1.9] text-[#6f5b45]">
              WINKADIA는 판타지 세계를 담은 프리미엄 스토리형 아카이브
              플랫폼입니다.
            </p>

            <div className="mt-7 flex items-center gap-3">
              {socialLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[#b4843a] text-[12px] font-black text-white shadow-[0_10px_22px_rgba(125,83,28,0.18)] transition hover:-translate-y-0.5 hover:bg-[#93641f]"
                  aria-label={item.label}
                >
                  {item.text}
                </a>
              ))}

              <a
                href="mailto:its.winkadia@gmail.com"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#cba978] bg-[#fff8ed] text-[#8a5d21] shadow-[0_10px_22px_rgba(125,83,28,0.10)] transition hover:-translate-y-0.5 hover:bg-white"
                aria-label="Contact"
              >
                <Mail size={17} />
              </a>
            </div>
          </section>

          <section className="grid grid-cols-3 gap-8 lg:pt-2">
            {footerColumns.map((column) => (
              <div key={column.title}>
                <h2 className="mb-5 text-[15px] font-black text-[#3a2a19]">
                  {column.title}
                </h2>

                <div className="flex flex-col gap-3">
                  {column.links.map((link) => (
                    <Link
                      key={`${column.title}-${link.label}`}
                      href={link.href}
                      className="w-fit py-1 text-[14px] font-bold leading-[1.6] text-[#756048] transition hover:translate-x-0.5 hover:text-[#9a6a24]"
                      style={{ textDecoration: "none" }}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </section>

          <section className="relative overflow-hidden rounded-[24px] border border-[#d8bd91] bg-[#fff8ed]/90 p-7 shadow-[0_18px_44px_rgba(111,75,31,0.12)]">
            <div className="pointer-events-none absolute right-[-36px] top-[-46px] h-[130px] w-[130px] rounded-full bg-[#f3d49b]/55 blur-[20px]" />

            <p className="relative text-[13px] font-black uppercase tracking-[0.18em] text-[#b4843a]">
              Start Your Story
            </p>

            <h2 className="relative mt-4 break-keep text-[22px] font-black leading-[1.35] tracking-[-0.04em] text-[#3a2a19]">
              더 많은 이야기를
              <br />
              만나보세요
            </h2>

            <p className="relative mt-4 break-keep text-[14px] font-bold leading-[1.8] text-[#7a6650]">
              새로운 판타지 세계와 선택형 스토리가 당신을 기다립니다.
            </p>

            <Link
              href="/sanctuary/game"
              className="relative mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#c08a35] to-[#9e6b23] px-6 text-[14px] font-black text-white shadow-[0_12px_26px_rgba(158,107,35,0.24)] transition hover:-translate-y-0.5"
              style={{ textDecoration: "none" }}
            >
              <span>지금 시작하기</span>
              <ArrowRight size={17} />
            </Link>
          </section>
        </div>

        <div className="border-t border-[#dcc49f]/80 py-4">
          <div className="flex w-full flex-col items-center justify-between gap-3 text-center text-[12px] font-bold text-[#806b54] md:flex-row">
            <p>
              {t.footer.copyright ||
                "© 2024 WINKADIA. All rights reserved."}
            </p>

            <div className="flex items-center gap-5">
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
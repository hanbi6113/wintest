// src/components/layout/Navbar.tsx
//
// sanctuary 영역 상단 네비게이션 컴포넌트임.
// 실제 게임 플레이 경로(/sanctuary/game/play/*)에서만 풀페이지 몰입을 위해 숨김.
// 리디자인 기준으로 크림 배경, 골드 포인트, 중앙 메뉴형 헤더로 구성함.
// 데스크톱에서는 grid 3분할 구조로 로고/메뉴/우측 기능 영역을 분리함.
// 이렇게 해야 우측 로그인/프로필 영역 너비가 달라도 중앙 메뉴가 화면 기준 가운데에 고정됨.

"use client"; // 이 파일이 브라우저에서 동작하는 클라이언트 컴포넌트임

import { useState } from "react"; // 모바일 메뉴 열림 상태를 관리하기 위해 사용함
import Link from "next/link"; // 페이지 이동 링크를 만들기 위해 사용함
import { usePathname } from "next/navigation"; // 현재 경로 기준 활성 메뉴를 판단하기 위해 사용함
import { LogIn, LogOut, Menu, Search, UserRound, X } from "lucide-react"; // 헤더 아이콘을 사용함
import { useAuth } from "@/contexts/AuthContext"; // 로그인 사용자 정보와 로그아웃 함수를 가져오기 위해 사용함
import { useLanguage } from "@/contexts/LanguageContext"; // 번역 문구를 가져오기 위해 사용함
import LanguageToggle from "@/components/ui/LanguageToggle"; // 기존 언어 전환 컴포넌트를 그대로 사용함

const navLinks = [
  { href: "/sanctuary", label: "Home" },
  { href: "/sanctuary/series", label: "Series" },
  { href: "/sanctuary/gallery", label: "Gallery" },
  { href: "/sanctuary/world", label: "World" },
  { href: "/sanctuary/game", label: "Game" },
]; // 상단 메뉴 링크 목록임

export default function Navbar() {
  const pathname = usePathname(); // 현재 페이지 경로를 가져옴
  const { user, logout } = useAuth(); // 로그인 사용자와 로그아웃 함수를 가져옴
  const { t } = useLanguage(); // 번역 문구를 가져옴
  const [mobileOpen, setMobileOpen] = useState(false); // 모바일 메뉴 열림 여부를 저장함

  const isGamePlayRoute = pathname.startsWith("/sanctuary/game/play/"); // 실제 게임 플레이 화면인지 판단함

  if (isGamePlayRoute) {
    return null;
  } // 실제 게임 플레이 화면에서는 헤더를 숨김

  const isActive = (href: string) => {
    if (href === "/sanctuary") return pathname === "/sanctuary";
    return pathname.startsWith(href);
  }; // 현재 경로와 메뉴 경로를 비교해 활성 상태를 판단함

  return (
    <header className="fixed left-0 right-0 top-0 z-50 flex justify-center border-b border-[#eadcc7]/80 bg-[#fbf6ed]/95 backdrop-blur-xl">
      {/* 상단 전체 헤더 영역임 */}

      <div className="grid h-[86px] w-full max-w-[1560px] grid-cols-[1fr_auto_1fr] items-center px-6 sm:px-8 lg:px-10">
        {/* 헤더 내부 최대 폭과 좌우 여백을 잡음 */}
        {/* grid-cols-[1fr_auto_1fr] 구조로 왼쪽/가운데/오른쪽을 분리함 */}
        {/* 가운데 auto 컬럼에 메뉴를 넣어 메뉴가 화면 중앙에 고정되도록 함 */}

        <Link
          href="/sanctuary"
          className="group inline-flex w-fit items-center gap-1 justify-self-start"
          style={{ textDecoration: "none" }}
        >
          {/* 텍스트 로고임 */}
          <span className="font-serif text-[34px] font-semibold tracking-[0.18em] text-[#2f261c] transition group-hover:text-[#b0833d] lg:text-[39px]">
            WINKADIA
          </span>
          <span className="-ml-1 -mt-6 text-[18px] text-[#b8873f]">✦</span>
        </Link>

        <nav className="hidden items-center justify-center gap-12 justify-self-center lg:flex">
          {/* 데스크톱 중앙 메뉴 영역임 */}
          {/* justify-self-center로 로고/우측 기능 영역 너비와 상관없이 메뉴 묶음을 가운데 고정함 */}

          {navLinks.map((item) => {
            const active = isActive(item.href); // 현재 메뉴 활성 여부를 저장함

            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative px-1 py-3 text-[16px] font-black transition"
                style={{
                  textDecoration: "none",
                  color: active ? "#9a6a24" : "#191714",
                }}
              >
                {item.label}

                {active && (
                  <span className="absolute bottom-0 left-1/2 h-[4px] w-[44px] -translate-x-1/2 rounded-full bg-[#b9893e] shadow-[0_3px_8px_rgba(185,137,62,0.26)]" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center justify-end gap-4 justify-self-end lg:flex">
          {/* 데스크톱 오른쪽 기능 영역임 */}
          {/* 오른쪽 기능들은 오른쪽 끝에 붙이고, 중앙 메뉴 위치에는 영향을 주지 않게 함 */}

          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#211b15] transition hover:bg-[#efe2d0]"
            aria-label="Search"
          >
            <Search size={22} />
          </button>

          <LanguageToggle />

          {user ? (
            <>
              <Link
                href="/sanctuary/profile"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#e4d2b9] bg-[#fffaf2] px-4 text-[14px] font-bold text-[#5f4930] shadow-sm transition hover:bg-white"
                style={{ textDecoration: "none" }}
              >
                <UserRound size={18} />
                <span className="max-w-[110px] truncate">
                  {user.displayName || user.email?.split("@")[0]}
                </span>
              </Link>

              <button
                type="button"
                onClick={logout}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e4d2b9] bg-[#fffaf2] text-[#8a642f] shadow-sm transition hover:bg-white"
                title={t.auth.logout}
              >
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#c08a35] to-[#9e6b23] px-6 text-[14px] font-black text-white shadow-[0_10px_22px_rgba(158,107,35,0.22)] transition hover:-translate-y-0.5"
                style={{ textDecoration: "none" }}
              >
                <LogIn size={17} />
                <span>로그인</span>
              </Link>

              <Link
                href="/sanctuary/profile"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e4d2b9] bg-[#fffaf2] text-[#5f4930] shadow-sm transition hover:bg-white"
                style={{ textDecoration: "none" }}
                aria-label="Profile"
              >
                <UserRound size={20} />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e4d2b9] bg-[#fffaf2] text-[#5f4930] justify-self-end lg:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Menu"
        >
          {mobileOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#eadcc7] bg-[#fbf6ed]/98 px-6 py-5 shadow-[0_20px_50px_rgba(80,58,28,0.12)] lg:hidden">
          {/* 모바일 드롭다운 메뉴 영역임 */}

          <div className="mx-auto flex max-w-[560px] flex-col gap-2">
            {/* 모바일 메뉴는 좁은 화면에서만 열리므로 별도 중앙 정렬 폭을 사용함 */}

            {navLinks.map((item) => {
              const active = isActive(item.href); // 모바일 메뉴 활성 여부를 저장함

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-2xl px-5 py-3 text-center text-[17px] font-bold transition"
                  style={{
                    textDecoration: "none",
                    color: active ? "#9a6a24" : "#211b15",
                    background: active ? "rgba(184, 132, 57, 0.12)" : "transparent",
                  }}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="mt-3 border-t border-[#eadcc7] pt-4">
              {/* 모바일 언어 전환 및 로그인/프로필 영역임 */}

              <div className="mb-3 flex justify-center">
                <LanguageToggle />
              </div>

              {user ? (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/sanctuary/profile"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-2xl border border-[#e4d2b9] bg-[#fffaf2] px-5 py-3 text-center text-[15px] font-bold text-[#5f4930]"
                    style={{ textDecoration: "none" }}
                  >
                    Profile
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="rounded-2xl border border-[#e4d2b9] bg-[#fffaf2] px-5 py-3 text-center text-[15px] font-bold text-[#9a6a24]"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-2xl bg-gradient-to-r from-[#c08a35] to-[#9e6b23] px-5 py-3 text-center text-[15px] font-bold text-white"
                  style={{ textDecoration: "none" }}
                >
                  로그인
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
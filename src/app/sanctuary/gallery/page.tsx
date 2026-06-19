// src/app/sanctuary/gallery/page.tsx
//
// WINKADIA Gallery 페이지임.
// 사진 시안 기준으로 배우·캐릭터 아카이브, 검색바, 필터칩, 배우 카드,
// 비하인드 포토 섹션을 구성함.
// 현재 필요한 이미지는 gallery-hero.png, profile1~6.png, behind1~4.png 만 사용함.

"use client"; // 브라우저에서 동작하는 클라이언트 컴포넌트로 사용함

import {
  Camera,
  ChevronDown,
  ChevronRight,
  Search,
  Sparkles,
  UserRound,
} from "lucide-react"; // 갤러리 화면 아이콘을 사용함

const imageRoot = "/images/redesign/gallery"; // 갤러리 정적 이미지 기본 경로임

const images = {
  hero: "/images/redesign/home-hero.png",
  profile1: `${imageRoot}/profile1.png`,
  profile2: `${imageRoot}/profile2.png`,
  profile3: `${imageRoot}/profile3.png`,
  profile4: `${imageRoot}/profile4.png`,
  profile5: `${imageRoot}/profile5.png`,
  profile6: `${imageRoot}/profile6.png`,
  behind1: `${imageRoot}/behind1.png`,
  behind2: `${imageRoot}/behind2.png`,
  behind3: `${imageRoot}/behind3.png`,
  behind4: `${imageRoot}/behind4.png`,
}; // 갤러리에서 사용할 이미지 경로 모음임

const filterChips = [
  "전체",
  "배우",
  "캐릭터",
  "로맨스",
  "판타지",
  "사극",
  "현대극",
  "시대물",
  "액션",
  "학원물",
]; // 검색 아래 필터 칩 목록임

const actorCards = [
  {
    name: "차 수인",
    englishName: "Cha Suin",
    work: "운명의 그림자",
    birth: "1997.04.12",
    role: "주연",
    period: "2021 - 현재",
    badge: "배우",
    image: images.profile1,
  },
  {
    name: "서아린",
    englishName: "Seo Arin",
    work: "아스텔 연대기",
    birth: "1998.09.21",
    role: "주연",
    period: "2022 - 현재",
    badge: "배우",
    image: images.profile2,
  },
  {
    name: "이도현",
    englishName: "Lee Dohyun",
    work: "기사단의 가이",
    birth: "1996.02.18",
    role: "주연",
    period: "2023 - 현재",
    badge: "배우",
    image: images.profile3,
  },
  {
    name: "지한결",
    englishName: "Ji Hangyeol",
    work: "마왕과 루시엘",
    birth: "1999.06.03",
    role: "주연",
    period: "2024 - 현재",
    badge: "배우",
    image: images.profile4,
  },
  {
    name: "한예슬",
    englishName: "Han Yeseul",
    work: "신관 세라의 마음",
    birth: "1998.12.04",
    role: "주연",
    period: "2024 - 현재",
    badge: "배우",
    image: images.profile5,
  },
  {
    name: "배재욱",
    englishName: "Bae Jaewook",
    work: "성전사 라인",
    birth: "1997.08.16",
    role: "주연",
    period: "2023 - 현재",
    badge: "배우",
    image: images.profile6,
  },
]; // 배우·캐릭터 카드 데이터임

const behindPhotos = [
  {
    title: "궁전 촬영 현장",
    desc: "운명의 그림자 비하인드",
    date: "2024.04",
    image: images.behind1,
  },
  {
    title: "아스텔 연대기 대본 리딩",
    desc: "배우들의 첫 테이블 리딩",
    date: "2023.11",
    image: images.behind2,
  },
  {
    title: "황금빛 오후의 촬영",
    desc: "주연 배우 현장 스틸",
    date: "2024.02",
    image: images.behind3,
  },
  {
    title: "장엄한 행진의 전사",
    desc: "기사단 장면 비하인드",
    date: "2024.05",
    image: images.behind4,
  },
]; // 비하인드 포토 데이터임

export default function GalleryPage() {
  const featuredActor = actorCards[0]; // 히어로 오른쪽 대표 배우로 사용할 데이터임

  return (
    <div className="relative isolate w-full overflow-hidden bg-[#fbf6ed] text-[#211b15]">
      {/* 페이지 전체 배경 영역임 */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#fbf6ed_0%,#fff8ed_44%,#f4eadb_100%)]" />
        <div className="absolute left-[-180px] top-[-260px] h-[620px] w-[620px] rounded-full bg-[#ead6b7]/80 blur-[150px]" />
        <div className="absolute right-[-220px] top-[-180px] h-[640px] w-[640px] rounded-full bg-[#fff1d8]/90 blur-[150px]" />
        <div className="absolute bottom-[-240px] left-[20%] h-[520px] w-[520px] rounded-full bg-[#e6d4b9]/75 blur-[150px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1500px] px-7 pb-14 pt-8 lg:px-12">
        {/* 상단 히어로 영역임 */}
        <section className="grid overflow-hidden rounded-[18px] border border-[#d8c3a4] bg-[#fff8ed]/88 shadow-[0_24px_70px_rgba(65,45,22,0.12)] lg:grid-cols-[1.12fr_280px_0.95fr]">
          <div
            className="relative min-h-[330px] px-10 py-12 lg:px-12"
            style={{
              backgroundImage: `linear-gradient(90deg, rgba(255,248,237,0.92) 0%, rgba(255,248,237,0.80) 44%, rgba(255,248,237,0.38) 100%), url(${images.hero})`,
              backgroundPosition: "center",
              backgroundSize: "cover",
            }}
          >
            {/* 히어로 왼쪽 소개 영역임 */}
            <div className="relative z-10 flex h-full flex-col justify-center">
              <p className="text-[13px] font-black uppercase tracking-[0.22em] text-[#b9893e]">
                WINKADIA ARCHIVE
              </p>

              <h1 className="mt-5 break-keep text-[42px] font-light leading-[1.2] tracking-[-0.06em] text-[#2f261c] sm:text-[52px]">
                배우 · 캐릭터 아카이브
              </h1>

              <p className="mt-5 break-keep text-[17px] font-bold leading-[1.7] text-[#756048]">
                WINKADIA의 인물과 순간을 아카이브에서 만나보세요.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center p-5">
            {/* 히어로 중앙 대표 배우 이미지 영역임 */}
            <div className="h-[292px] w-full overflow-hidden rounded-[13px] border border-[#c8a56c] bg-[#2f261c] shadow-[0_18px_42px_rgba(65,45,22,0.18)]">
              <img
                src={featuredActor.image}
                alt={`대표 배우 ${featuredActor.name}`}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col justify-center px-8 py-9 lg:px-10">
            {/* 히어로 오른쪽 배우 정보 영역임 */}
            <span className="mb-4 inline-flex w-fit rounded-md bg-[#ead5ad] px-3 py-1 text-[12px] font-black text-[#9a6a24]">
              대표 배우
            </span>

            <div className="flex flex-wrap items-end gap-3">
              <h2 className="text-[32px] font-light tracking-[-0.04em] text-[#2f261c]">
                {featuredActor.name}
              </h2>

              <p className="pb-1 text-[15px] font-medium text-[#756048]">
                {featuredActor.englishName}
              </p>
            </div>

            <div className="mt-7 grid grid-cols-[82px_1fr] gap-x-5 gap-y-3 text-[14px]">
              <span className="font-black text-[#7a6650]">소속 작품</span>
              <span className="font-bold text-[#3a2a19]">{featuredActor.work}</span>

              <span className="font-black text-[#7a6650]">생일</span>
              <span className="font-bold text-[#3a2a19]">{featuredActor.birth}</span>

              <span className="font-black text-[#7a6650]">포지션</span>
              <span className="font-bold text-[#3a2a19]">{featuredActor.role}</span>

              <span className="font-black text-[#7a6650]">활동 기간</span>
              <span className="font-bold text-[#3a2a19]">{featuredActor.period}</span>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                className="h-12 rounded-lg bg-gradient-to-r from-[#c08a35] to-[#9e6b23] text-[14px] font-black text-white shadow-[0_10px_22px_rgba(158,107,35,0.22)] transition hover:-translate-y-0.5"
              >
                프로필 상세 보기
              </button>

              <button
                type="button"
                className="h-12 rounded-lg border border-[#cdae7a] bg-[#fffaf2] text-[14px] font-black text-[#7a5520] transition hover:bg-white"
              >
                필모그래피 보기
              </button>
            </div>
          </div>
        </section>

        {/* 검색 및 정렬 영역임 */}
        <section className="mt-6">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_150px]">
            <div className="flex h-14 items-center rounded-[12px] border border-[#e2cdae] bg-[#fffaf2]/88 px-5 shadow-[0_10px_24px_rgba(88,59,25,0.06)]">
              <input
                type="text"
                placeholder="배우, 캐릭터, 작품명을 검색하세요."
                className="h-full flex-1 bg-transparent text-[15px] font-bold text-[#3a2a19] outline-none placeholder:text-[#a8957e]"
              />
              <Search size={22} className="text-[#4b351d]" />
            </div>

            <button
              type="button"
              className="flex h-14 items-center justify-between rounded-[12px] border border-[#e2cdae] bg-[#fffaf2]/88 px-5 text-[15px] font-black text-[#5a4229] shadow-[0_10px_24px_rgba(88,59,25,0.06)]"
            >
              <span>최신순</span>
              <ChevronDown size={18} />
            </button>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            {filterChips.map((chip, index) => (
              <button
                key={chip}
                type="button"
                className={[
                  "h-10 rounded-full border px-6 text-[14px] font-black transition",
                  index === 0
                    ? "border-[#a86f25] bg-gradient-to-r from-[#c08a35] to-[#9e6b23] text-white shadow-[0_10px_20px_rgba(158,107,35,0.20)]"
                    : "border-[#e2cdae] bg-[#fffaf2]/76 text-[#7a6650] hover:bg-white",
                ].join(" ")}
              >
                {chip}
              </button>
            ))}
          </div>
        </section>

        {/* 배우·캐릭터 아카이브 섹션임 */}
        <section className="mt-8">
          <SectionHeader title="배우 · 캐릭터 아카이브" icon="profile" />

          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-6">
            {actorCards.map((actor) => (
              <article
                key={actor.name}
                className="overflow-hidden rounded-[14px] border border-[#e2cdae] bg-[#fff8ed]/88 shadow-[0_14px_34px_rgba(88,59,25,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_42px_rgba(88,59,25,0.12)]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#2f261c]">
                  <img
                    src={actor.image}
                    alt={actor.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="px-4 py-4">
                  <span className="inline-flex rounded bg-[#f0dfc5] px-2 py-1 text-[11px] font-black text-[#9a6a24]">
                    {actor.badge}
                  </span>

                  <h3 className="mt-2 text-[17px] font-black tracking-[-0.03em] text-[#2f261c]">
                    {actor.name}
                  </h3>

                  <p className="mt-1 text-[13px] font-bold text-[#7a6650]">
                    {actor.work}
                  </p>
                  <p className="mt-1 text-[13px] font-bold text-[#7a6650]">
                    {actor.role}
                  </p>
                  <p className="mt-2 text-[13px] font-bold text-[#5f4930]">
                    {actor.period}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 비하인드 포토 섹션임 */}
        <section className="mt-8">
          <SectionHeader title="비하인드 포토" icon="camera" />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {behindPhotos.map((photo) => (
              <BehindCard
                key={photo.title}
                title={photo.title}
                desc={photo.desc}
                date={photo.date}
                image={photo.image}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function SectionHeader({
  title,
  icon,
}: {
  title: string;
  icon: "profile" | "camera";
}) {
  const Icon = icon === "profile" ? UserRound : Camera; // 섹션 아이콘을 결정함

  return (
    <div className="mb-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d9bd8e] bg-[#fffaf2] text-[#a36f28]">
          <Icon size={19} />
        </span>

        <h2 className="text-[26px] font-black tracking-[-0.04em] text-[#2d2419]">
          {title}
        </h2>
      </div>

      <button
        type="button"
        className="inline-flex items-center gap-2 text-[15px] font-black text-[#a36f28] transition hover:text-[#7d4e16]"
      >
        <span>전체 보기</span>
        <ChevronRight size={18} />
      </button>
    </div>
  );
}

function BehindCard({
  title,
  desc,
  date,
  image,
}: {
  title: string;
  desc: string;
  date: string;
  image: string;
}) {
  return (
    <article className="group overflow-hidden rounded-[16px] border border-[#e2cdae] bg-[#fff8ed]/88 shadow-[0_14px_34px_rgba(88,59,25,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_42px_rgba(88,59,25,0.12)]">
      <div className="aspect-[16/9] overflow-hidden bg-[#2f261c]">
        <img
          src={image}
          alt={title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>

      <div className="px-4 py-4">
        <h3 className="truncate text-[16px] font-black tracking-[-0.03em] text-[#2d2419]">
          {title}
        </h3>

        <p className="mt-1 text-[13px] font-bold text-[#826d55]">{desc}</p>

        <div className="mt-3 flex items-center gap-2 text-[12px] font-black text-[#9a6a24]">
          <Sparkles size={13} />
          <span>{date}</span>
        </div>
      </div>
    </article>
  );
}
// src/app/sanctuary/gallery/page.tsx
//
// WINKADIA Gallery 페이지임.
// 사진 시안 기준으로 배우·캐릭터 아카이브, 검색바, 필터칩, 배우 카드,
// 비하인드 포토, 대표작 아카이브, WINKADIA 매거진 섹션을 구성함.
// 이번 버전은 전체 글씨를 키우고, 섹션 사이 위아래 여백을 확실히 줌.
// 상단 배너는 왼쪽 소개 + 오른쪽 대표 배우 프로필 카드 구조로 변경함.

"use client";

import {
  Camera,
  ChevronDown,
  ChevronRight,
  Search,
  UserRound,
} from "lucide-react";

const imageRoot = "/images/redesign/gallery";

const images = {
  hero: "/images/redesign/home-hero.png",
  worldShortcut: "/images/redesign/world-shortcut.png",
  gameShortcut: "/images/redesign/game-shortcut.png",
  latest01: "/images/redesign/latest-01.png",
  latest02: "/images/redesign/latest-02.png",
  latest03: "/images/redesign/latest-03.png",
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
};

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
];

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
];

const behindPhotos = [
  {
    title: "운명의 그림자 촬영 현장",
    desc: "2024.04",
    image: images.behind1,
  },
  {
    title: "아스텔 연대기 대본 리딩",
    desc: "2023.11",
    image: images.behind2,
  },
  {
    title: "마왕과 루시엘 비하인드",
    desc: "2024.02",
    image: images.behind3,
  },
  {
    title: "신관 세라의 마음 촬영 현장",
    desc: "2024.05",
    image: images.profile5,
  },
  {
    title: "기사단의 가이 스틸 컷",
    desc: "2023.08",
    image: images.behind4,
  },
];

const archiveWorks = [
  {
    title: "운명의 그림자 (2024)",
    meta: "판타지 · 로맨스 ㅣ 10부작",
    image: images.latest01,
  },
  {
    title: "아스텔 연대기 (2024)",
    meta: "판타지 · 액션 ㅣ 24부작",
    image: images.worldShortcut,
  },
  {
    title: "기사단의 가이 (2023)",
    meta: "판타지 · 로맨스 ㅣ 16부작",
    image: images.behind1,
  },
  {
    title: "마왕과 루시엘 (2024)",
    meta: "판타지 · 드라마 ㅣ 8부작",
    image: images.behind3,
  },
  {
    title: "신관 세라의 마음 (2024)",
    meta: "판타지 · 로맨스 ㅣ 12부작",
    image: images.profile5,
  },
];

const magazineItems = [
  {
    tag: "인터뷰",
    title: "차 수인 인터뷰",
    desc: "새로운 도전에 대한 이야기",
    date: "2024.05.10",
    image: images.profile1,
  },
  {
    tag: "비하인드",
    title: "아스텔 연대기 비하인드",
    desc: "대규모 전투 장면의 숨은 이야기",
    date: "2024.05.08",
    image: images.behind2,
  },
  {
    tag: "기획",
    title: "세계관 집중 분석",
    desc: "WINKADIA 세계의 탄생 비화",
    date: "2024.05.03",
    image: images.worldShortcut,
  },
  {
    tag: "이벤트",
    title: "팬아트 공모전 수상작 발표",
    desc: "수상작과 심사 코멘트 공개",
    date: "2024.04.30",
    image: images.gameShortcut,
  },
];

export default function GalleryPage() {
  const featuredActor = actorCards[0];

  return (
    <div className="relative isolate flex w-full justify-center overflow-hidden bg-[#fbf6ed] px-6 pb-20 pt-8 text-[#211b15] sm:px-8 lg:px-10">
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#fbf6ed_0%,#fff8ed_46%,#f4eadb_100%)]" />
        <div className="absolute left-[-180px] top-[-260px] h-[620px] w-[620px] rounded-full bg-[#ead6b7]/80 blur-[150px]" />
        <div className="absolute right-[-220px] top-[-180px] h-[640px] w-[640px] rounded-full bg-[#fff1d8]/90 blur-[150px]" />
        <div className="absolute bottom-[-240px] left-[20%] h-[520px] w-[520px] rounded-full bg-[#e6d4b9]/75 blur-[150px]" />
      </div>

      <div className="relative z-10 w-full max-w-[1560px]">
        <section
          className="relative overflow-hidden rounded-[24px] border border-[#d8c3a4] bg-[#fff8ed]/90 px-10 py-12 shadow-[0_24px_70px_rgba(65,45,22,0.13)] lg:px-14 lg:py-14"
          style={{
            backgroundImage: `linear-gradient(90deg, rgba(255,248,237,0.96) 0%, rgba(255,248,237,0.90) 42%, rgba(255,248,237,0.55) 100%), url(${images.hero})`,
            backgroundPosition: "center",
            backgroundSize: "cover",
          }}
        >
          <div className="relative z-10 grid min-h-[390px] items-center gap-12 lg:grid-cols-[1fr_430px]">
            <div className="max-w-[760px]">
              <p className="text-[16px] font-black uppercase tracking-[0.24em] text-[#b9893e]">
                WINKADIA ARCHIVE
              </p>

              <h1 className="mt-7 break-keep text-[52px] font-light leading-[1.18] tracking-[-0.065em] text-[#2f261c] sm:text-[66px]">
                배우 · 캐릭터 아카이브
              </h1>

              <p className="mt-7 max-w-[650px] break-keep text-[21px] font-bold leading-[1.8] text-[#756048]">
                WINKADIA의 인물과 순간을 아카이브에서 만나보세요.
              </p>

              <div className="mt-10 flex flex-wrap gap-4">
                <span className="rounded-full border border-[#d9bd8e] bg-[#fffaf2]/86 px-6 py-3 text-[16px] font-black text-[#7a5520]">
                  배우
                </span>
                <span className="rounded-full border border-[#d9bd8e] bg-[#fffaf2]/86 px-6 py-3 text-[16px] font-black text-[#7a5520]">
                  캐릭터
                </span>
                <span className="rounded-full border border-[#d9bd8e] bg-[#fffaf2]/86 px-6 py-3 text-[16px] font-black text-[#7a5520]">
                  비하인드
                </span>
              </div>
            </div>

            <div className="rounded-[24px] border border-[#d8c3a4] bg-[#fffaf2]/88 p-5 shadow-[0_20px_48px_rgba(65,45,22,0.14)]">
              <div className="overflow-hidden rounded-[18px] bg-[#2f261c]">
                <img
                  src={featuredActor.image}
                  alt={`대표 배우 ${featuredActor.name}`}
                  className="h-[330px] w-full object-cover object-[center_16%]"
                />
              </div>

              <div className="px-2 pb-2 pt-6">
                <span className="inline-flex rounded-md bg-[#ead5ad] px-3 py-1.5 text-[13px] font-black text-[#9a6a24]">
                  대표 배우
                </span>

                <div className="mt-4 flex flex-wrap items-end gap-3">
                  <h2 className="text-[38px] font-light tracking-[-0.04em] text-[#2f261c]">
                    {featuredActor.name}
                  </h2>

                  <p className="pb-1.5 text-[17px] font-bold text-[#756048]">
                    {featuredActor.englishName}
                  </p>
                </div>

                <p className="mt-4 break-keep text-[17px] font-bold leading-[1.7] text-[#6f5a42]">
                  {featuredActor.work}의 주연 배우. 섬세한 감정선과 강한 존재감으로
                  WINKADIA 세계관의 중심을 이끕니다.
                </p>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    className="h-[56px] rounded-xl bg-gradient-to-r from-[#c08a35] to-[#9e6b23] px-5 text-[16px] font-black text-white shadow-[0_10px_22px_rgba(158,107,35,0.22)] transition hover:-translate-y-0.5"
                  >
                    프로필 상세
                  </button>

                  <button
                    type="button"
                    className="h-[56px] rounded-xl border border-[#cdae7a] bg-[#fffaf2] px-5 text-[16px] font-black text-[#7a5520] transition hover:bg-white"
                  >
                    필모그래피
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-12">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_170px]">
            <div className="flex h-[68px] items-center rounded-[17px] border border-[#e2cdae] bg-[#fffaf2]/88 px-7 shadow-[0_10px_24px_rgba(88,59,25,0.06)]">
              <input
                type="text"
                placeholder="배우, 캐릭터, 작품명을 검색하세요."
                className="h-full flex-1 bg-transparent text-[18px] font-bold text-[#3a2a19] outline-none placeholder:text-[#a8957e]"
              />
              <Search size={25} className="text-[#4b351d]" />
            </div>

            <button
              type="button"
              className="flex h-[68px] items-center justify-between rounded-[17px] border border-[#e2cdae] bg-[#fffaf2]/88 px-6 text-[17px] font-black text-[#5a4229] shadow-[0_10px_24px_rgba(88,59,25,0.06)]"
            >
              <span>최신순</span>
              <ChevronDown size={20} />
            </button>
          </div>

          <div className="mt-7 flex flex-wrap gap-4">
            {filterChips.map((chip, index) => (
              <button
                key={chip}
                type="button"
                className={[
                  "h-[48px] rounded-full border px-7 text-[16px] font-black transition",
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

        <section className="mt-14">
          <SectionHeader title="배우 · 캐릭터 아카이브" icon="profile" />

          <div className="grid grid-cols-2 gap-6 md:grid-cols-3 xl:grid-cols-6">
            {actorCards.map((actor) => (
              <article
                key={actor.name}
                className="overflow-hidden rounded-[18px] border border-[#e2cdae] bg-[#fff8ed]/88 shadow-[0_14px_34px_rgba(88,59,25,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_42px_rgba(88,59,25,0.12)]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#2f261c]">
                  <img
                    src={actor.image}
                    alt={actor.name}
                    className="h-full w-full object-cover object-[center_18%]"
                  />
                </div>

                <div className="px-5 py-7">
                  <span className="inline-flex rounded bg-[#f0dfc5] px-2.5 py-1.5 text-[13px] font-black text-[#9a6a24]">
                    {actor.badge}
                  </span>

                  <h3 className="mt-4 text-[21px] font-black tracking-[-0.03em] text-[#2f261c]">
                    {actor.name}
                  </h3>

                  <p className="mt-2.5 text-[16px] font-bold text-[#7a6650]">
                    {actor.work}
                  </p>

                  <p className="mt-2 text-[15px] font-bold text-[#7a6650]">
                    {actor.role}
                  </p>

                  <p className="mt-4 text-[15px] font-bold text-[#5f4930]">
                    {actor.period}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <SimpleHeader title="비하인드 포토" />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3 xl:grid-cols-5">
            {behindPhotos.map((photo) => (
              <SmallImageCard
                key={photo.title}
                title={photo.title}
                desc={photo.desc}
                image={photo.image}
              />
            ))}
          </div>
        </section>

        <section className="mt-16">
          <SimpleHeader title="대표작 아카이브" />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3 xl:grid-cols-5">
            {archiveWorks.map((work) => (
              <SmallImageCard
                key={work.title}
                title={work.title}
                desc={work.meta}
                image={work.image}
              />
            ))}
          </div>
        </section>

        <section className="mt-16">
          <SimpleHeader title="WINKADIA 매거진" />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            {magazineItems.map((item) => (
              <MagazineCard key={item.title} item={item} />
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
  const Icon = icon === "profile" ? UserRound : Camera;

  return (
    <div className="mb-7 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#d9bd8e] bg-[#fffaf2] text-[#a36f28]">
          <Icon size={22} />
        </span>

        <h2 className="text-[32px] font-black tracking-[-0.04em] text-[#2d2419]">
          {title}
        </h2>
      </div>

      <button
        type="button"
        className="inline-flex items-center gap-2 text-[17px] font-black text-[#a36f28] transition hover:text-[#7d4e16]"
      >
        <span>전체 보기</span>
        <ChevronRight size={20} />
      </button>
    </div>
  );
}

function SimpleHeader({ title }: { title: string }) {
  return (
    <div className="mb-7 flex items-center justify-between gap-4">
      <h2 className="text-[32px] font-black tracking-[-0.04em] text-[#2d2419]">
        {title}
      </h2>

      <button
        type="button"
        className="inline-flex items-center gap-2 text-[17px] font-black text-[#a36f28] transition hover:text-[#7d4e16]"
      >
        <span>전체 보기</span>
        <ChevronRight size={20} />
      </button>
    </div>
  );
}

function SmallImageCard({
  title,
  desc,
  image,
}: {
  title: string;
  desc: string;
  image: string;
}) {
  return (
    <article className="group">
      <div className="aspect-[16/7.4] overflow-hidden rounded-[18px] border border-[#e2cdae] bg-[#2f261c] shadow-[0_12px_28px_rgba(88,59,25,0.08)]">
        <img
          src={image}
          alt={title}
          className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
        />
      </div>

      <h3 className="mt-5 line-clamp-1 text-[20px] font-black tracking-[-0.03em] text-[#2d2419]">
        {title}
      </h3>

      <p className="mt-2.5 line-clamp-1 text-[16px] font-bold text-[#826d55]">
        {desc}
      </p>
    </article>
  );
}

function MagazineCard({
  item,
}: {
  item: {
    tag: string;
    title: string;
    desc: string;
    date: string;
    image: string;
  };
}) {
  return (
    <article className="grid min-h-[184px] grid-cols-[124px_1fr] gap-5 rounded-[19px] border border-[#e2cdae] bg-[#fff8ed]/88 px-5 py-7 shadow-[0_14px_34px_rgba(88,59,25,0.07)]">
      <div className="overflow-hidden rounded-[14px] bg-[#2f261c]">
        <img
          src={item.image}
          alt={item.title}
          className="h-full min-h-[130px] w-full object-cover object-center"
        />
      </div>

      <div className="min-w-0 py-1">
        <span className="inline-flex rounded-md bg-[#c08a35] px-3 py-1.5 text-[13px] font-black text-white">
          {item.tag}
        </span>

        <h3 className="mt-4 line-clamp-1 text-[21px] font-black tracking-[-0.03em] text-[#34291d]">
          {item.title}
        </h3>

        <p className="mt-2 line-clamp-2 text-[16px] font-bold leading-[1.55] text-[#76634e]">
          {item.desc}
        </p>

        <p className="mt-4 text-[14px] font-bold text-[#8f7a64]">
          {item.date}
        </p>
      </div>
    </article>
  );
}
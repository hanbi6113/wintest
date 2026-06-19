// src/app/sanctuary/page.tsx
//
// WINKADIA Home 페이지임.
// 리디자인 시안 기준으로 히어로, 추천 시리즈, 오리지널, 이동 카드, 최신 업데이트 섹션을 구성함.
// 기존 영상/시리즈 썸네일은 Firebase Storage에서 그대로 불러오고,
// 새로 제작한 정적 이미지는 히어로, 이동 카드, 최신 업데이트 카드에만 사용함.

"use client"; // 이 파일이 브라우저에서 동작하는 클라이언트 컴포넌트임

import { useEffect, useMemo, useState } from "react"; // 썸네일 URL 비동기 로딩과 메타데이터 매핑에 사용함
import Link from "next/link"; // 페이지 이동 링크를 만들기 위해 사용함
import {
  ArrowRight,
  BookOpen,
  Castle,
  ChevronLeft,
  ChevronRight,
  Crown,
  ImageIcon,
  Play,
  Shield,
} from "lucide-react"; // 홈 화면 아이콘을 사용함
import { useLanguage } from "@/contexts/LanguageContext"; // 현재 언어 값을 가져오기 위해 사용함
import { seriesVideos, type SeriesVideoItem } from "@/data/series-videos"; // 시리즈 영상 데이터를 사용함
import { seriesIPs } from "@/data/series-ips"; // 시리즈 IP 메타데이터를 사용함
import { getStorageUrlCached } from "@/lib/thumbnail-cache"; // Firebase Storage 썸네일 URL 캐시 함수를 사용함

type FeaturedFilm = SeriesVideoItem & { thumbnailUrl: string }; // 썸네일 URL이 채워진 영상 타입임
type Locale = "ko" | "en"; // 현재 지원 언어 타입임

const staticImages = {
  hero: "/images/redesign/home-hero.png",
  galleryShortcut: "/images/redesign/gallery-shortcut.png",
  worldShortcut: "/images/redesign/world-shortcut.png",
  gameShortcut: "/images/redesign/game-shortcut.png",
  latest01: "/images/redesign/latest-01.png",
  latest02: "/images/redesign/latest-02.png",
  latest03: "/images/redesign/latest-03.png",
};// Home에서 사용할 정적 이미지 경로임

const homeText = {
  ko: {
    heroTitleTop: "당신의 선택이",
    heroTitleBottom: "그의 운명을 바꿉니다",
    heroLogo: "WINKADIA",
    heroDesc: "판타지 세계를 담은 프리미엄 스토리형 아카이브",
    watchNow: "지금 시청하기",
    detail: "자세히 보기",
    recommended: "추천 시리즈",
    original: "WINKADIA 오리지널",
    latest: "최신 업데이트",
    seeAll: "모두 보기",
    loading: "영상을 불러오는 중...",
    empty: "표시할 추천 시리즈가 없습니다.",
  },
  en: {
    heroTitleTop: "Your choice",
    heroTitleBottom: "changes his fate",
    heroLogo: "WINKADIA",
    heroDesc: "A premium story archive filled with fantasy worlds",
    watchNow: "Watch Now",
    detail: "Details",
    recommended: "Recommended Series",
    original: "WINKADIA Original",
    latest: "Latest Updates",
    seeAll: "View All",
    loading: "Loading videos...",
    empty: "No recommended series available.",
  },
}; // Home 페이지 문구 데이터임

const shortcutCards = [
  {
    title: "갤러리",
    desc: "공식 이미지와 비하인드 스토리를 확인하세요",
    href: "/sanctuary/gallery",
    icon: ImageIcon,
    image: staticImages.galleryShortcut,
  },
  {
    title: "세계관",
    desc: "WINKADIA의 세계와 연대기를 탐험하세요",
    href: "/sanctuary/world",
    icon: Castle,
    image: staticImages.worldShortcut,
  },
  {
    title: "게임",
    desc: "로맨스 세계, 당신의 이야기를 시작하세요",
    href: "/sanctuary/game",
    icon: Shield,
    image: staticImages.gameShortcut,
  },
]; // Home 중간 이동 카드 데이터임

const latestItems = [
  {
    tag: "업데이트",
    title: "루카스 : 운명의 그림자 EP.08 공개",
    desc: "새로운 운명의 드라마는 매주 공개됩니다.",
    date: "2024.05.10",
    image: staticImages.latest01,
  },
  {
    tag: "소식",
    title: "WINKADIA WORLD 확장 안내",
    desc: "아스텔 연대기의 신규 지역 4곳이 업데이트됩니다.",
    date: "2024.05.08",
    image: staticImages.latest02,
  },
  {
    tag: "이벤트",
    title: "5월 출석 이벤트 진행 중",
    desc: "매일 출석하고 다양한 보상을 받아가세요.",
    date: "2024.05.01",
    image: staticImages.latest03,
  },
]; // 최신 업데이트 임시 데이터임

export default function SanctuaryPage() {
  const { lang } = useLanguage(); // 현재 언어 값을 가져옴
  const locale: Locale = lang === "en" ? "en" : "ko"; // 현재 언어를 안전한 타입으로 정리함
  const copy = homeText[locale]; // 현재 언어에 맞는 문구를 선택함

  const [films, setFilms] = useState<FeaturedFilm[]>([]); // 기존 영상 썸네일이 포함된 추천 시리즈 목록을 저장함
  const [isFilmsLoading, setIsFilmsLoading] = useState(true); // 추천 시리즈 로딩 상태를 저장함

  useEffect(() => {
  const wideVideos = seriesVideos.filter((video) => video.aspectRatio === "16:9"); // 16:9 영상 목록을 우선 사용함
  const homeVideos = (wideVideos.length >= 4 ? wideVideos : seriesVideos).slice(0, 4); // 16:9 영상이 4개 미만이면 전체 영상에서 4개를 채움

  Promise.all(
    homeVideos.map(async (video) => ({
      ...video,
      thumbnailUrl: await getStorageUrlCached(video.thumbnailPath),
    })),
  )
    .then((result) => setFilms(result))
    .finally(() => setIsFilmsLoading(false));
}, []); // 최초 진입 시 Firebase Storage 썸네일 URL을 가져옴

  const ipById = useMemo(() => {
    const map = new Map<string, (typeof seriesIPs)[number]>();
    for (const ip of seriesIPs) map.set(ip.id, ip);
    return map;
  }, []); // IP 메타데이터를 빠르게 찾기 위한 Map을 만듦

  const recommendedFilms = films.slice(0, 4); // 추천 시리즈에는 앞 4개만 표시함
  const originalFilms = films.slice(0, 4); // 오리지널 섹션에도 앞 4개를 임시 사용함

  return (
    <div className="mx-auto flex w-full max-w-[1500px] flex-col px-7 pb-12 pt-8 lg:px-12">
      {/* Home 페이지 전체 컨테이너임 */}
      <section
        className="relative min-h-[520px] overflow-hidden rounded-[18px] border border-[#d8c3a4] bg-[#2f261c] shadow-[0_24px_70px_rgba(65,45,22,0.18)]"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(18,16,13,0.88) 0%, rgba(18,16,13,0.64) 38%, rgba(18,16,13,0.16) 72%), url(${staticImages.hero})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* 메인 히어로 배너 영역임 */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_8%,rgba(255,233,190,0.36),rgba(255,233,190,0)_36%)]" />

        <button
          type="button"
          className="absolute left-6 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full text-white/85 transition hover:bg-white/10 lg:flex"
          aria-label="Previous"
        >
          <ChevronLeft size={34} />
        </button>

        <button
          type="button"
          className="absolute right-6 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full text-white/85 transition hover:bg-white/10 lg:flex"
          aria-label="Next"
        >
          <ChevronRight size={34} />
        </button>

        <div className="relative z-10 flex min-h-[520px] max-w-[720px] flex-col justify-center px-10 py-16 lg:px-16">
          {/* 히어로 텍스트 영역임 */}
          <h1 className="break-keep text-[42px] font-light leading-[1.28] tracking-[-0.06em] text-white sm:text-[52px]">
            {copy.heroTitleTop}
            <br />
            {copy.heroTitleBottom}
          </h1>

          <p className="mt-6 font-serif text-[48px] tracking-[0.18em] text-[#e7bd72] sm:text-[66px]">
            {copy.heroLogo}
          </p>

          <p className="mt-5 break-keep text-[18px] font-medium leading-[1.8] text-white/86">
            {copy.heroDesc}
          </p>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <Link
              href="/sanctuary/series"
              className="inline-flex h-14 min-w-[220px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d7a04a] to-[#a86f25] px-7 text-[16px] font-black text-white shadow-[0_14px_30px_rgba(156,101,30,0.32)] transition hover:-translate-y-0.5"
              style={{ textDecoration: "none" }}
            >
              <Play size={17} fill="currentColor" />
              <span>{copy.watchNow}</span>
            </Link>

            <Link
              href="/sanctuary/world"
              className="inline-flex h-14 min-w-[180px] items-center justify-center rounded-xl border border-[#e4c894] bg-black/18 px-7 text-[16px] font-black text-white transition hover:bg-white/10"
              style={{ textDecoration: "none" }}
            >
              {copy.detail}
            </Link>
          </div>
        </div>

        <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
          <span className="h-2.5 w-8 rounded-full bg-[#d7a04a]" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/65" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/65" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/65" />
        </div>
      </section>

      <section className="mt-9">
        {/* 추천 시리즈 섹션임 */}
        <SectionTitle title={copy.recommended} href="/sanctuary/series" label={copy.seeAll} />

        {isFilmsLoading ? (
          <LoadingBlock text={copy.loading} />
        ) : recommendedFilms.length === 0 ? (
          <LoadingBlock text={copy.empty} />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {recommendedFilms.map((video) => (
              <SeriesCard key={video.id} video={video} ipById={ipById} locale={locale} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-11">
        {/* 오리지널 섹션임 */}
        <SectionTitle title={copy.original} href="/sanctuary/series" label={copy.seeAll} />

        {isFilmsLoading ? (
          <LoadingBlock text={copy.loading} />
        ) : originalFilms.length === 0 ? (
          <LoadingBlock text={copy.empty} />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {originalFilms.map((video, index) => (
              <OriginalCard
                key={`original-${video.id}`}
                video={video}
                ipById={ipById}
                locale={locale}
                isNew={index === 0}
              />
            ))}
          </div>
        )}
      </section>

      <section className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* 갤러리, 세계관, 게임 이동 카드 영역임 */}
        {shortcutCards.map((card) => {
          const Icon = card.icon;

          return (
            <Link
              key={card.href}
              href={card.href}
              className="group grid min-h-[132px] grid-cols-[142px_1fr] overflow-hidden rounded-[18px] border border-[#e2cdae] bg-[#fff8ed] shadow-[0_14px_34px_rgba(88,59,25,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_42px_rgba(88,59,25,0.12)]"
              style={{ textDecoration: "none" }}
            >
              <div className="relative overflow-hidden">
                <img
                  src={card.image}
                  alt=""
                  className="h-full min-h-[132px] w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/12" />
              </div>

              <div className="flex items-center justify-between gap-4 p-6">
                <div>
                  <h3 className="text-[24px] font-black tracking-[-0.04em] text-[#4b351d]">
                    {card.title}
                  </h3>
                  <p className="mt-2 break-keep text-[14px] font-medium leading-[1.55] text-[#826d55]">
                    {card.desc}
                  </p>
                </div>

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d7bd92] text-[#a36f28] transition group-hover:bg-[#b9893e] group-hover:text-white">
                  <Icon size={20} />
                </span>
              </div>
            </Link>
          );
        })}
      </section>

      <section className="mt-10">
        {/* 최신 업데이트 섹션임 */}
        <SectionTitle title={copy.latest} href="/sanctuary/series" label={copy.seeAll} />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {latestItems.map((item) => (
            <article
              key={item.title}
              className="grid grid-cols-[112px_1fr] gap-5 rounded-[18px] border border-[#e2cdae] bg-[#fff8ed] p-4 shadow-[0_14px_34px_rgba(88,59,25,0.07)]"
            >
              <div className="min-h-[106px] overflow-hidden rounded-[12px] bg-[#3a2a19]">
                <img
                  src={item.image}
                  alt=""
                  className="h-full min-h-[106px] w-full object-cover"
                />
              </div>

              <div className="min-w-0 py-1">
                <span className="inline-flex rounded-full bg-[#efe2ce] px-3 py-1 text-[12px] font-black text-[#9a6a24]">
                  {item.tag}
                </span>

                <h3 className="mt-2 break-keep text-[17px] font-black leading-[1.45] text-[#34291d]">
                  {item.title}
                </h3>

                <p className="mt-1 line-clamp-2 text-[13px] font-medium leading-[1.5] text-[#76634e]">
                  {item.desc}
                </p>

                <p className="mt-3 text-[13px] font-medium text-[#8f7a64]">
                  {item.date}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function SectionTitle({
  title,
  href,
  label,
}: {
  title: string;
  href: string;
  label: string;
}) {
  return (
    <div className="mb-5 flex items-center justify-between gap-4">
      <h2 className="text-[28px] font-black tracking-[-0.04em] text-[#2d2419]">
        {title}
      </h2>

      <Link
        href={href}
        className="inline-flex items-center gap-2 text-[15px] font-black text-[#a36f28] transition hover:text-[#7d4e16]"
        style={{ textDecoration: "none" }}
      >
        <span>{label}</span>
        <ArrowRight size={17} />
      </Link>
    </div>
  );
}

function LoadingBlock({ text }: { text: string }) {
  return (
    <div className="flex min-h-[220px] items-center justify-center rounded-[18px] border border-[#e2cdae] bg-[#fff8ed] text-[15px] font-bold text-[#8f7a64]">
      {text}
    </div>
  );
}

function SeriesCard({
  video,
  ipById,
  locale,
}: {
  video: FeaturedFilm;
  ipById: Map<string, (typeof seriesIPs)[number]>;
  locale: Locale;
}) {
  const title = video.title[locale] ?? video.title.ko;
  const ip = ipById.get(video.ipId);
  const ipName = ip ? ip.name[locale] ?? ip.name.ko : "WINKADIA";

  return (
    <Link
      href={`/sanctuary/watch/${video.id}`}
      className="group block overflow-hidden rounded-[16px] border border-[#e0caab] bg-[#fff8ed] shadow-[0_16px_34px_rgba(88,59,25,0.09)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_42px_rgba(88,59,25,0.14)]"
      style={{ textDecoration: "none" }}
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-[#3a2a19]">
        <img
          src={video.thumbnailUrl}
          alt={title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/0 to-black/0" />

        <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#e7c57d] bg-black/24 text-white backdrop-blur-sm transition group-hover:bg-[#b9893e]">
          <Play size={17} fill="currentColor" />
        </span>
      </div>

      <div className="px-2 pb-3 pt-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-1 text-[16px] font-black tracking-[-0.03em] text-[#2d2419]">
            {title}
          </h3>

          <span className="rounded-md border border-[#e4cda8] bg-[#fffaf3] px-2 py-0.5 text-[12px] font-black text-[#b07a2f]">
            15+
          </span>
        </div>

        <p className="mt-2 line-clamp-1 text-[13px] font-medium text-[#806d58]">
          {ipName} ㅣ 판타지 ㅣ 2024
        </p>
      </div>
    </Link>
  );
}

function OriginalCard({
  video,
  ipById,
  locale,
  isNew,
}: {
  video: FeaturedFilm;
  ipById: Map<string, (typeof seriesIPs)[number]>;
  locale: Locale;
  isNew: boolean;
}) {
  const title = video.title[locale] ?? video.title.ko;
  const ip = ipById.get(video.ipId);
  const episodeText = ip ? ip.name[locale] ?? ip.name.ko : "12부작";

  return (
    <Link
      href={`/sanctuary/watch/${video.id}`}
      className="group relative block overflow-hidden rounded-[16px] border border-[#e0caab] bg-[#2f261c] shadow-[0_16px_34px_rgba(88,59,25,0.11)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_42px_rgba(88,59,25,0.16)]"
      style={{ textDecoration: "none" }}
    >
      <div className="relative aspect-[16/9] overflow-hidden">
        <img
          src={video.thumbnailUrl}
          alt={title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/76 via-black/18 to-black/0" />

        {isNew && (
          <span className="absolute left-3 top-3 rounded-md bg-[#d7a04a] px-2.5 py-1 text-[12px] font-black text-white">
            NEW
          </span>
        )}

        <span className="absolute left-3 top-3 flex h-8 w-8 translate-y-[38px] items-center justify-center rounded-full bg-[#b9893e] text-white">
          <Crown size={16} />
        </span>

        <div className="absolute bottom-4 left-4 right-4">
          <h3 className="line-clamp-1 text-[22px] font-black tracking-[-0.04em] text-white">
            {title}
          </h3>
          <p className="mt-1 text-[14px] font-bold text-white/82">
            {episodeText}
          </p>
        </div>
      </div>
    </Link>
  );
}
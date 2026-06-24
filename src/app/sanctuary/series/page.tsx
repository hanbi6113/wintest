// src/app/sanctuary/series/page.tsx
//
// WINKADIA Series 페이지임.
// 기존 Firebase Storage 썸네일 로딩, 영상 데이터, Watch 페이지 이동 구조는 유지함.
// 이전에 가운데 정렬이 잘 됐던 바깥 flex justify-center 구조를 유지함.
// 전체 크기는 다시 키워 max-w-[1560px] 기준으로 중앙 배치함.

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Castle,
  ChevronLeft,
  ChevronRight,
  Crown,
  Eye,
  Heart,
  Landmark,
  Play,
} from "lucide-react";
import { seriesVideos, type SeriesVideoItem } from "@/data/series-videos";
import { seriesIPs } from "@/data/series-ips";
import { getStorageUrlCached } from "@/lib/thumbnail-cache";
import { useLanguage } from "@/contexts/LanguageContext";

type Locale = "ko" | "en";

type ResolvedItem = SeriesVideoItem & {
  thumbnailUrl: string;
};

const staticImages = {
  hero: "/images/redesign/home-hero.png",
  worldShortcut: "/images/redesign/world-shortcut.png",
  gameShortcut: "/images/redesign/game-shortcut.png",
  latest01: "/images/redesign/latest-01.png",
  latest02: "/images/redesign/latest-02.png",
  latest03: "/images/redesign/latest-03.png",
};

const genreCards = [
  {
    title: "판타지",
    desc: "마법과 운명의 세계",
    icon: Castle,
  },
  {
    title: "미스터리",
    desc: "진실을 쫓는 이야기",
    icon: Eye,
  },
  {
    title: "로맨스",
    desc: "마음을 움직이는 순간",
    icon: Heart,
  },
  {
    title: "드라마",
    desc: "삶과 관계의 기록",
    icon: Landmark,
  },
];

const originalShowcase = [
  {
    title: "아스텔 연대기",
    meta: "24부작",
    image: staticImages.worldShortcut,
  },
  {
    title: "루카스 : 운명의 그림자",
    meta: "12부작",
    image: staticImages.latest01,
  },
  {
    title: "엘리온 : 달의 서약",
    meta: "16부작",
    image: staticImages.latest02,
  },
  {
    title: "드워프의 맹세",
    meta: "10부작",
    image: staticImages.gameShortcut,
  },
];

const popularShowcase = [
  {
    title: "아스텔 연대기",
    meta: "24부작",
    image: staticImages.worldShortcut,
  },
  {
    title: "루카스 : 운명의 그림자",
    meta: "12부작",
    image: staticImages.latest01,
  },
  {
    title: "엘리온 : 달의 서약",
    meta: "16부작",
    image: staticImages.latest02,
  },
  {
    title: "드워프의 맹세",
    meta: "10부작",
    image: staticImages.gameShortcut,
  },
  {
    title: "카이오 루트",
    meta: "12부작",
    image: staticImages.latest03,
  },
  {
    title: "세라 아린",
    meta: "10부작",
    image: staticImages.latest02,
  },
];

const clipDurations = ["01:12", "00:53", "01:05", "00:43", "01:10", "00:51"];

export default function SeriesPage() {
  const router = useRouter();
  const { t, lang } = useLanguage();
  const copy = t.series;
  const locale: Locale = lang === "en" ? "en" : "ko";

  const [items, setItems] = useState<ResolvedItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    Promise.all(
      seriesVideos.map(async (item) => {
        const thumbnailUrl = await getStorageUrlCached(item.thumbnailPath);

        return {
          ...item,
          thumbnailUrl,
        };
      }),
    )
      .then((result) => {
        if (mounted) setItems(result);
      })
      .catch((error) => {
        console.error("Failed to load series thumbnails:", error);
        if (mounted) setItems([]);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const ipById = useMemo(() => {
    const map = new Map<string, (typeof seriesIPs)[number]>();

    for (const ip of seriesIPs) {
      map.set(ip.id, ip);
    }

    return map;
  }, []);

  const films = items.filter((item) => item.aspectRatio === "16:9");
  const shorts = items.filter((item) => item.aspectRatio === "9:16");

  const originalItems = (films.length >= 4 ? films : items).slice(0, 4);
  const clipItems = (shorts.length > 0 ? shorts : items).slice(0, 6);
  const latestItems = items.slice(0, 4);
  const popularItems = items.slice(0, 6);

  const heroItem = originalItems[0] ?? items[0];

  const goWatch = (videoId?: string) => {
    if (!videoId) return;
    router.push(`/sanctuary/watch/${videoId}`);
  };

  return (
    <div className="relative isolate flex w-full justify-center overflow-hidden bg-[#fbf6ed] px-6 pb-14 pt-8 text-[#211b15] sm:px-8 lg:px-10">
      {/* 이전에 가운데 정렬이 잘 됐던 방식과 동일하게 바깥 wrapper에서 flex justify-center를 사용함 */}

      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#fbf6ed_0%,#fff8ed_44%,#f4eadb_100%)]" />
        <div className="absolute left-[-180px] top-[-260px] h-[620px] w-[620px] rounded-full bg-[#ead6b7]/80 blur-[150px]" />
        <div className="absolute right-[-220px] top-[-180px] h-[640px] w-[640px] rounded-full bg-[#fff1d8]/90 blur-[150px]" />
        <div className="absolute bottom-[-240px] left-[20%] h-[520px] w-[520px] rounded-full bg-[#e6d4b9]/75 blur-[150px]" />
      </div>

      <div className="relative z-10 w-full max-w-[1560px]">
        {/* 실제 Series 페이지 콘텐츠가 들어가는 중앙 컨테이너임 */}
        {/* 크기를 다시 키워서 넓은 시안처럼 보이게 함 */}

        <section
          className="relative min-h-[430px] overflow-hidden rounded-[18px] border border-[#d8c3a4] bg-[#2f261c] shadow-[0_24px_70px_rgba(65,45,22,0.18)]"
          style={{
            backgroundImage: `linear-gradient(90deg, rgba(18,16,13,0.88) 0%, rgba(18,16,13,0.62) 38%, rgba(18,16,13,0.16) 74%), url(${staticImages.hero})`,
            backgroundPosition: "center",
            backgroundSize: "cover",
          }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_76%_8%,rgba(255,233,190,0.34),rgba(255,233,190,0)_36%)]" />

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

          <div
            className="relative z-10 flex min-h-[430px] max-w-[720px] flex-col justify-center px-10 py-14 lg:px-16"
            style={{ transform: "translateX(56px)" }}
          >
            <p className="text-[15px] font-black uppercase tracking-[0.18em] text-[#e2b96d]">
              WINKADIA ORIGINAL
            </p>

            <h1 className="mt-4 break-keep text-[48px] font-light leading-[1.15] tracking-[-0.06em] text-white sm:text-[64px]">
              아스텔 연대기
            </h1>

            <p className="mt-5 max-w-[620px] break-keep text-[18px] font-medium leading-[1.8] text-white/86">
              운명을 선택한 자, 아스텔. 잊힌 연대기의 서막이 열린다.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <button
                type="button"
                onClick={() => goWatch(heroItem?.id)}
                disabled={!heroItem}
                className="inline-flex h-14 min-w-[210px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d7a04a] to-[#a86f25] px-7 text-[16px] font-black text-white shadow-[0_14px_30px_rgba(156,101,30,0.32)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Play size={17} fill="currentColor" />
                <span>지금 시청하기</span>
              </button>

              <button
                type="button"
                onClick={() => goWatch(heroItem?.id)}
                disabled={!heroItem}
                className="inline-flex h-14 min-w-[170px] items-center justify-center rounded-xl border border-[#e4c894] bg-black/18 px-7 text-[16px] font-black text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                상세 정보
              </button>
            </div>
          </div>

          <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
            <span className="h-2.5 w-8 rounded-full bg-[#d7a04a]" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/65" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/65" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/65" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/65" />
          </div>
        </section>

        <section className="mt-8">
          <SectionHeader title="WINKADIA 오리지널" actionLabel="모두 보기" />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {originalShowcase.map((item, index) => (
              <OriginalShowcaseCard
                key={item.title}
                item={item}
                isNew={index === 0}
                onPlay={() => goWatch(originalItems[index]?.id ?? heroItem?.id)}
              />
            ))}
          </div>
        </section>

        <section className="mt-9">
          <SectionHeader title="장르별 탐색" actionLabel="모두 보기" />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {genreCards.map((genre) => {
              const Icon = genre.icon;

              return (
                <button
                  key={genre.title}
                  type="button"
                  className="group flex min-h-[90px] items-center justify-between rounded-[15px] border border-[#e2cdae] bg-[#fff8ed]/86 px-7 py-5 text-left shadow-[0_12px_30px_rgba(88,59,25,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_42px_rgba(88,59,25,0.12)]"
                >
                  <div className="flex items-center gap-5">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl text-[#b9893e]">
                      <Icon size={35} strokeWidth={1.5} />
                    </span>

                    <span>
                      <span className="block text-[17px] font-black text-[#3a2a19]">
                        {genre.title}
                      </span>

                      <span className="mt-1 block text-[13px] font-bold text-[#826d55]">
                        {genre.desc}
                      </span>
                    </span>
                  </div>

                  <ChevronRight
                    size={21}
                    className="text-[#a36f28] transition group-hover:translate-x-1"
                  />
                </button>
              );
            })}
          </div>
        </section>

        <section className="mt-9">
          <SectionHeader title="숏츠 & 클립" actionLabel="모두 보기" />

          {isLoading ? (
            <LoadingBlock message={copy.states.thumbLoading} />
          ) : clipItems.length === 0 ? (
            <EmptyBlock message={copy.comingSoonMessage} />
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
              {clipItems.map((item, index) => (
                <ClipCard
                  key={`clip-${item.id}`}
                  item={item}
                  title={getVideoTitle(item, locale)}
                  subtitle={getIpName(item.ipId, ipById, locale)}
                  duration={clipDurations[index] ?? "00:59"}
                  onPlay={() => goWatch(item.id)}
                />
              ))}
            </div>
          )}
        </section>

        <section className="mt-9">
          <SectionHeader title="최신 공개" actionLabel="모두 보기" />

          {isLoading ? (
            <LoadingBlock message={copy.states.thumbLoading} />
          ) : latestItems.length === 0 ? (
            <EmptyBlock message={copy.comingSoonMessage} />
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
              {latestItems.map((item, index) => (
                <LatestCard
                  key={`latest-${item.id}`}
                  item={item}
                  title={`EP.${String(index + 10).padStart(2, "0")} 공개`}
                  desc={getVideoTitle(item, locale)}
                  date={`2024.05.${String(10 + index * 2).padStart(2, "0")}`}
                  isNew={index < 3}
                  onPlay={() => goWatch(item.id)}
                />
              ))}
            </div>
          )}
        </section>

        <section className="mt-9">
          <SectionHeader title="인기 시리즈" actionLabel="모두 보기" />

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            {popularShowcase.map((item, index) => (
              <PopularCard
                key={item.title}
                item={item}
                rank={index + 1}
                onPlay={() => goWatch(popularItems[index]?.id ?? heroItem?.id)}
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
  actionLabel,
}: {
  title: string;
  actionLabel: string;
}) {
  return (
    <div className="mb-5 flex items-center justify-between gap-4">
      <h2 className="text-[26px] font-black tracking-[-0.04em] text-[#2d2419]">
        {title}
      </h2>

      <button
        type="button"
        className="inline-flex items-center gap-2 text-[15px] font-black text-[#a36f28] transition hover:text-[#7d4e16]"
      >
        <span>{actionLabel}</span>
        <ChevronRight size={18} />
      </button>
    </div>
  );
}

function LoadingBlock({ message }: { message: string }) {
  return (
    <div className="flex min-h-[210px] items-center justify-center rounded-[16px] border border-[#e2cdae] bg-[#fff8ed]/76 px-8 text-center shadow-[0_18px_45px_rgba(88,59,25,0.08)]">
      <p className="text-[15px] font-bold text-[#826d55]">{message}</p>
    </div>
  );
}

function EmptyBlock({ message }: { message: string }) {
  return (
    <div className="flex min-h-[210px] items-center justify-center rounded-[16px] border-2 border-dashed border-[#d9bd8e] bg-[#fff8ed]/58 px-8 text-center">
      <p className="max-w-md break-keep text-[15px] font-bold leading-relaxed text-[#7a6650]">
        {message}
      </p>
    </div>
  );
}

function OriginalShowcaseCard({
  item,
  isNew,
  onPlay,
}: {
  item: {
    title: string;
    meta: string;
    image: string;
  };
  isNew: boolean;
  onPlay: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onPlay}
      className="group relative aspect-[16/9] overflow-hidden rounded-[14px] border border-[#e0caab] bg-[#2f261c] text-left shadow-[0_12px_28px_rgba(88,59,25,0.10)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_42px_rgba(88,59,25,0.16)]"
    >
      <img
        src={item.image}
        alt={item.title}
        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/78 via-black/18 to-black/0" />

      {isNew && (
        <span className="absolute left-3 top-3 rounded-md bg-[#d7a04a] px-2.5 py-1 text-[12px] font-black text-white shadow-[0_8px_18px_rgba(0,0,0,0.18)]">
          NEW
        </span>
      )}

      <span className="absolute left-3 top-3 flex h-8 w-8 translate-y-[38px] items-center justify-center rounded-full bg-[#b9893e] text-white">
        <Crown size={16} />
      </span>

      <div className="absolute bottom-4 left-4 right-4">
        <h3 className="line-clamp-1 text-[22px] font-black tracking-[-0.04em] text-white">
          {item.title}
        </h3>

        <p className="mt-1 text-[13px] font-black text-white/84">
          {item.meta}
        </p>
      </div>
    </button>
  );
}

function ClipCard({
  item,
  title,
  subtitle,
  duration,
  onPlay,
}: {
  item: ResolvedItem;
  title: string;
  subtitle: string;
  duration: string;
  onPlay: () => void;
}) {
  return (
    <button type="button" onClick={onPlay} className="group text-left">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[13px] border border-[#e0caab] bg-[#2f261c] shadow-[0_12px_26px_rgba(88,59,25,0.10)]">
        <img
          src={item.thumbnailUrl}
          alt={title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/58 via-black/10 to-black/0" />

        <span className="absolute bottom-2 left-2 rounded-md bg-black/58 px-2 py-1 text-[11px] font-black text-white">
          {duration}
        </span>

        <span className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full border border-[#e7c57d] bg-black/30 text-white backdrop-blur-sm transition group-hover:bg-[#b9893e]">
          <Play size={14} fill="currentColor" />
        </span>
      </div>

      <h3 className="mt-2 line-clamp-1 text-[14px] font-black tracking-[-0.03em] text-[#2d2419]">
        {title}
      </h3>

      <p className="mt-0.5 line-clamp-1 text-[12px] font-bold text-[#826d55]">
        {subtitle}
      </p>
    </button>
  );
}

function LatestCard({
  item,
  title,
  desc,
  date,
  isNew,
  onPlay,
}: {
  item: ResolvedItem;
  title: string;
  desc: string;
  date: string;
  isNew: boolean;
  onPlay: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onPlay}
      className="grid min-h-[132px] grid-cols-[116px_1fr] gap-4 rounded-[15px] border border-[#e2cdae] bg-[#fff8ed]/86 p-3 text-left shadow-[0_12px_28px_rgba(88,59,25,0.07)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_42px_rgba(88,59,25,0.12)]"
    >
      <div className="relative overflow-hidden rounded-[12px] bg-[#2f261c]">
        <img
          src={item.thumbnailUrl}
          alt={desc}
          className="h-full min-h-[104px] w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/10" />
      </div>

      <div className="min-w-0 py-1">
        {isNew && (
          <span className="inline-flex rounded-full bg-[#d7a04a] px-2.5 py-1 text-[11px] font-black text-white">
            NEW
          </span>
        )}

        <h3 className="mt-2 line-clamp-1 text-[15px] font-black leading-[1.45] text-[#34291d]">
          {title}
        </h3>

        <p className="mt-1 line-clamp-2 text-[13px] font-bold leading-[1.5] text-[#76634e]">
          {desc}
        </p>

        <p className="mt-3 text-[12px] font-bold text-[#8f7a64]">{date}</p>
      </div>
    </button>
  );
}

function PopularCard({
  item,
  rank,
  onPlay,
}: {
  item: {
    title: string;
    meta: string;
    image: string;
  };
  rank: number;
  onPlay: () => void;
}) {
  return (
    <button type="button" onClick={onPlay} className="group text-left">
      <div className="relative aspect-[16/7.8] overflow-hidden rounded-[13px] border border-[#e0caab] bg-[#2f261c] shadow-[0_12px_26px_rgba(88,59,25,0.10)]">
        <img
          src={item.image}
          alt={item.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-black/54 via-black/10 to-black/0" />

        <span className="absolute bottom-1 left-4 font-serif text-[48px] font-black leading-none text-[#e6b668] drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]">
          {rank}
        </span>
      </div>

      <h3 className="mt-2 line-clamp-1 text-[14px] font-black tracking-[-0.03em] text-[#2d2419]">
        {item.title}
      </h3>

      <p className="mt-0.5 line-clamp-1 text-[12px] font-bold text-[#826d55]">
        {item.meta}
      </p>
    </button>
  );
}

function getVideoTitle(item: ResolvedItem | undefined, locale: Locale) {
  if (!item) return "";
  return item.title[locale] ?? item.title.ko;
}

function getIpName(
  ipId: string,
  ipById: Map<string, (typeof seriesIPs)[number]>,
  locale: Locale,
) {
  const ip = ipById.get(ipId);
  return ip?.name[locale] ?? ip?.name.ko ?? "WINKADIA";
}
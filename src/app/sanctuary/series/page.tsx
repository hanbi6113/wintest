// src/app/sanctuary/series/page.tsx
//
// WINKADIA Series 페이지임.
// 기존 Firebase Storage 썸네일 로딩, 영상 데이터, Watch 페이지 이동 구조는 유지함.
// 화면 구성만 사진 시안과 기존 코드의 중간 밀도로 재구성함.
// 구성: 상단 히어로 / WINKADIA 오리지널 4개 / 장르별 탐색 4개 / 숏츠 & 클립 / 최신 공개.

"use client"; // 브라우저에서 Firebase Storage 썸네일을 불러오고 페이지 이동을 처리하기 위해 클라이언트 컴포넌트로 사용함

import { useEffect, useMemo, useState } from "react"; // 썸네일 URL, 로딩 상태, 메타데이터 매핑을 관리하기 위해 사용함
import { useRouter } from "next/navigation"; // 영상 클릭 시 Watch 페이지로 이동하기 위해 사용함
import {
  Castle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Eye,
  Heart,
  Landmark,
  Play,
  Sparkles,
} from "lucide-react"; // 시리즈 페이지 아이콘을 사용함
import { seriesVideos, type SeriesVideoItem } from "@/data/series-videos"; // 영상 데이터와 타입을 가져옴
import { seriesIPs } from "@/data/series-ips"; // IP 메타데이터를 가져옴
import { getStorageUrlCached } from "@/lib/thumbnail-cache"; // Firebase Storage 썸네일 URL 캐시 함수를 사용함
import { useLanguage } from "@/contexts/LanguageContext"; // 현재 언어와 번역 문구를 가져오기 위해 사용함

type Locale = "ko" | "en"; // 현재 지원 언어 타입임

type ResolvedItem = SeriesVideoItem & {
  thumbnailUrl: string;
}; // 화면 카드에 사용할 썸네일 URL이 포함된 영상 타입임

const staticImages = {
  hero: "/images/redesign/main-poster.png",
}; // Series 히어로에 사용할 정적 이미지 경로임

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
]; // 장르별 탐색 카드 데이터임

const clipDurations = ["01:12", "00:53", "01:05", "00:43", "01:10", "00:51"]; // 클립 카드용 임시 시간 표시임

export default function SeriesPage() {
  const router = useRouter(); // 페이지 이동에 사용함
  const { t, lang } = useLanguage(); // 현재 언어와 번역 묶음을 가져옴
  const copy = t.series; // 기존 series 번역 문구를 가져옴
  const locale: Locale = lang === "en" ? "en" : "ko"; // 안전한 언어 타입으로 정리함

  const [items, setItems] = useState<ResolvedItem[]>([]); // Firebase Storage URL이 채워진 영상 목록임
  const [isLoading, setIsLoading] = useState(true); // Storage URL 로딩 상태임

  useEffect(() => {
    let mounted = true; // 언마운트 후 상태 업데이트를 막기 위한 플래그임

    Promise.all(
      seriesVideos.map(async (item) => {
        const thumbnailUrl = await getStorageUrlCached(item.thumbnailPath); // 캐시가 적용된 헬퍼로 썸네일 URL을 발급함

        return {
          ...item,
          thumbnailUrl,
        };
      }),
    )
      .then((result) => {
        if (mounted) setItems(result); // 컴포넌트가 살아 있을 때만 상태를 저장함
      })
      .catch((error) => {
        console.error("Failed to load series thumbnails:", error); // 썸네일 로딩 실패 시 콘솔에 기록함
        if (mounted) setItems([]);
      })
      .finally(() => {
        if (mounted) setIsLoading(false); // 로딩을 종료함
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
  }, []); // ipId로 IP 메타데이터를 빠르게 찾기 위한 Map임

  const itemsByIp = useMemo(() => {
    const map = new Map<string, ResolvedItem[]>();

    for (const item of items) {
      const list = map.get(item.ipId);

      if (list) {
        list.push(item);
      } else {
        map.set(item.ipId, [item]);
      }
    }

    return map;
  }, [items]); // ipId 별 영상 묶음 Map임

  const films = items.filter((item) => item.aspectRatio === "16:9"); // 가로형 영상 목록임
  const shorts = items.filter((item) => item.aspectRatio === "9:16"); // 세로형 영상 목록임

  const originalItems = (films.length >= 4 ? films : items).slice(0, 4); // 오리지널 섹션 4개를 구성함
  const clipItems = (shorts.length > 0 ? shorts : items).slice(0, 6); // 숏츠가 있으면 숏츠를 쓰고, 없으면 전체 영상에서 6개를 구성함
  const latestItems = items.slice(0, 4); // 최신 공개 섹션 4개를 구성함

  const firstAvailableIp = seriesIPs.find((ip) => ip.status === "available") ?? seriesIPs[0]; // 히어로에 사용할 기본 IP임
  const heroItem = originalItems[0] ?? items[0]; // 히어로 버튼이 이동할 대표 영상임
  const heroIp = heroItem ? ipById.get(heroItem.ipId) ?? firstAvailableIp : firstAvailableIp; // 대표 영상의 IP 메타데이터임
  const heroTitle =
    heroIp?.name[locale] ?? heroIp?.name.ko ?? getVideoTitle(heroItem, locale) ?? "아스텔 연대기"; // 히어로 제목임
  const heroDesc =
    heroIp?.description[locale] ??
    heroIp?.description.ko ??
    "운명을 선택한 자, 잊힌 연대기의 서막이 열린다."; // 히어로 설명임

  const goWatch = (videoId?: string) => {
    if (!videoId) return;
    router.push(`/sanctuary/watch/${videoId}`);
  }; // Watch 페이지로 이동함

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
        {/* 상단 히어로 섹션임 */}
        <section
          className="relative min-h-[430px] overflow-hidden rounded-[18px] border border-[#d8c3a4] bg-[#2f261c] shadow-[0_24px_70px_rgba(65,45,22,0.18)]"
          style={{
            backgroundImage: `linear-gradient(90deg, rgba(18,16,13,0.90) 0%, rgba(18,16,13,0.66) 40%, rgba(18,16,13,0.18) 76%), url(${staticImages.hero})`,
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

          <div className="relative z-10 flex min-h-[430px] max-w-[720px] flex-col justify-center px-10 py-14 lg:px-16">
            <p className="text-[15px] font-black uppercase tracking-[0.16em] text-[#e2b96d]">
              WINKADIA ORIGINAL
            </p>

            <h1 className="mt-4 break-keep text-[44px] font-light leading-[1.18] tracking-[-0.06em] text-white sm:text-[60px]">
              {heroTitle}
            </h1>

            <p className="mt-5 max-w-[620px] break-keep text-[17px] font-medium leading-[1.8] text-white/84">
              {heroDesc}
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <button
                type="button"
                onClick={() => goWatch(heroItem?.id)}
                disabled={!heroItem}
                className="inline-flex h-14 min-w-[220px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d7a04a] to-[#a86f25] px-7 text-[16px] font-black text-white shadow-[0_14px_30px_rgba(156,101,30,0.32)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Play size={17} fill="currentColor" />
                <span>지금 시청하기</span>
              </button>

              <button
                type="button"
                onClick={() => goWatch(heroItem?.id)}
                disabled={!heroItem}
                className="inline-flex h-14 min-w-[180px] items-center justify-center rounded-xl border border-[#e4c894] bg-black/18 px-7 text-[16px] font-black text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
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
          </div>
        </section>

        {/* WINKADIA 오리지널 섹션임 */}
        <section className="mt-8">
          <SectionHeader title="WINKADIA 오리지널" actionLabel="모두 보기" />

          {isLoading ? (
            <LoadingBlock message={copy.states.thumbLoading} />
          ) : originalItems.length === 0 ? (
            <EmptyBlock message={copy.comingSoonMessage} />
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
              {originalItems.map((item, index) => (
                <OriginalCard
                  key={item.id}
                  item={item}
                  title={getVideoTitle(item, locale)}
                  meta={getMetaText(item, ipById, itemsByIp, locale)}
                  isNew={index === 0}
                  onPlay={() => goWatch(item.id)}
                />
              ))}
            </div>
          )}
        </section>

        {/* 장르별 탐색 섹션임 */}
        <section className="mt-9">
          <SectionHeader title="장르별 탐색" actionLabel="모두 보기" />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {genreCards.map((genre) => {
              const Icon = genre.icon;

              return (
                <button
                  key={genre.title}
                  type="button"
                  className="group flex min-h-[104px] items-center justify-between rounded-[16px] border border-[#e2cdae] bg-[#fff8ed]/86 px-7 py-5 text-left shadow-[0_14px_34px_rgba(88,59,25,0.07)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_42px_rgba(88,59,25,0.12)]"
                >
                  <div className="flex items-center gap-5">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl text-[#b9893e]">
                      <Icon size={36} strokeWidth={1.5} />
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

        {/* 숏츠 & 클립 섹션임 */}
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

        {/* 최신 공개 섹션임 */}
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
    <div className="flex min-h-[210px] items-center justify-center rounded-[18px] border border-[#e2cdae] bg-[#fff8ed]/76 px-8 text-center shadow-[0_18px_45px_rgba(88,59,25,0.08)]">
      <p className="text-[15px] font-bold text-[#826d55]">{message}</p>
    </div>
  );
}

function EmptyBlock({ message }: { message: string }) {
  return (
    <div className="flex min-h-[210px] items-center justify-center rounded-[18px] border-2 border-dashed border-[#d9bd8e] bg-[#fff8ed]/58 px-8 text-center">
      <p className="max-w-md break-keep text-[15px] font-bold leading-relaxed text-[#7a6650]">
        {message}
      </p>
    </div>
  );
}

function OriginalCard({
  item,
  title,
  meta,
  isNew,
  onPlay,
}: {
  item: ResolvedItem;
  title: string;
  meta: string;
  isNew: boolean;
  onPlay: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onPlay}
      className="group relative aspect-[16/10] overflow-hidden rounded-[16px] border border-[#e0caab] bg-[#2f261c] text-left shadow-[0_16px_34px_rgba(88,59,25,0.11)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_42px_rgba(88,59,25,0.16)]"
    >
      <img
        src={item.thumbnailUrl}
        alt={title}
        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/78 via-black/20 to-black/0" />

      {isNew && (
        <span className="absolute left-3 top-3 rounded-md bg-[#d7a04a] px-2.5 py-1 text-[12px] font-black text-white shadow-[0_8px_18px_rgba(0,0,0,0.18)]">
          NEW
        </span>
      )}

      <span className="absolute left-3 top-3 flex h-8 w-8 translate-y-[38px] items-center justify-center rounded-full bg-[#b9893e] text-white">
        <Crown size={16} />
      </span>

      <div className="absolute bottom-4 left-4 right-4">
        <h3 className="line-clamp-1 text-[21px] font-black tracking-[-0.04em] text-white">
          {title}
        </h3>
        <p className="mt-1 text-[13px] font-black text-white/84">{meta}</p>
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
      className="grid grid-cols-[98px_1fr] gap-4 rounded-[16px] border border-[#e2cdae] bg-[#fff8ed]/86 p-3 text-left shadow-[0_14px_34px_rgba(88,59,25,0.07)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_42px_rgba(88,59,25,0.12)]"
    >
      <div className="relative min-h-[96px] overflow-hidden rounded-[12px] bg-[#2f261c]">
        <img src={item.thumbnailUrl} alt={desc} className="h-full min-h-[96px] w-full object-cover" />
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

function getMetaText(
  item: ResolvedItem,
  ipById: Map<string, (typeof seriesIPs)[number]>,
  itemsByIp: Map<string, ResolvedItem[]>,
  locale: Locale,
) {
  const ipName = getIpName(item.ipId, ipById, locale);
  const count = itemsByIp.get(item.ipId)?.length ?? 1;

  return `${ipName} ㅣ ${count}편`;
}
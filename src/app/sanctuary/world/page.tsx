// src/app/sanctuary/world/page.tsx
//
// WINKADIA World 페이지임.
// 디자인 시안 기준으로 세계관 아카이브, 세계 개요, 대륙 지도, 주요 국가/세력,
// 역사 연대표, 마법과 상징, 유물과 유산, 시스템과 법칙, 세계 구조도,
// 용어 사전/키워드, 자주 묻는 질문 섹션을 구성함.
// 국가 카드의 문장 아이콘은 사진과 텍스트 사이 실제 여백 안에 배치해 글자를 가리지 않게 처리함.

"use client"; // 브라우저에서 동작하는 클라이언트 컴포넌트로 사용함

import Link from "next/link"; // 페이지 내부 이동과 링크 버튼을 만들기 위해 사용함
import { ChevronRight } from "lucide-react"; // 오른쪽 화살표 아이콘을 사용함

const imageRoot = "/images/redesign/world"; // World 페이지 정적 이미지 기본 경로임

const images = {
  hero: "/images/redesign/home-hero.png",
  map: `${imageRoot}/world-map.png`,
  rameline: `${imageRoot}/country-rameline.png`,
  sibelle: `${imageRoot}/country-sibelle.png`,
  nightold: `${imageRoot}/country-nightold.png`,
  artelia: `${imageRoot}/country-artelia.png`,
  hosd: `${imageRoot}/country-hosd.png`,
  magic: `${imageRoot}/magic-symbol.png`,
  relic: `${imageRoot}/relic.png`,
  system: `${imageRoot}/system-law.png`,
  structure: `${imageRoot}/structure-map.png`,
}; // World 페이지에서 사용할 이미지 경로 모음임

const stats = [
  { value: "5", label: "대륙" },
  { value: "18", label: "왕국 & 도시" },
  { value: "27", label: "주요 세력" },
  { value: "∞", label: "이야기의 가능성" },
]; // 세계 개요 통계 데이터임

const countries = [
  {
    name: "라멜린 왕국",
    desc: "빛의 수호를 사명으로 하는 중앙 대륙의 중심국.",
    tags: ["인간", "질서", "신성"],
    image: images.rameline,
    emblem: "♔",
  },
  {
    name: "시벨르 연맹",
    desc: "심록과 달빛을 숭배하는 북부의 도시 연맹.",
    tags: ["인간", "지혜", "자유"],
    image: images.sibelle,
    emblem: "✧",
  },
  {
    name: "나이트홀드",
    desc: "흑철의 기사들이 지키는 강력한 군사 세력.",
    tags: ["인간", "군사", "야망"],
    image: images.nightold,
    emblem: "✦",
  },
  {
    name: "아르텔리아 교단",
    desc: "차원의 흐름을 다루는 기도와 신성의 조직.",
    tags: ["인간", "신앙", "순례"],
    image: images.artelia,
    emblem: "♢",
  },
  {
    name: "홈소드 부족",
    desc: "대륙의 변방에서 살아가는 거친 전사 부족 연합.",
    tags: ["거인", "전사", "맹세"],
    image: images.hosd,
    emblem: "⚒",
  },
]; // 주요 국가/세력 카드 데이터임

const timeline = [
  {
    year: "-3000",
    title: "별의 창명",
    desc: "별의 기운이 첫 문명에 스며들다.",
  },
  {
    year: "-2150",
    title: "고대 왕국의 시대",
    desc: "최초의 인간 왕국들이 번성하기 시작함.",
  },
  {
    year: "-980",
    title: "마력 전쟁",
    desc: "대륙을 뒤흔든 마법사들의 전쟁이 발발함.",
  },
  {
    year: "-320",
    title: "대륙 통합",
    desc: "갈라진 동맹과 각 대륙이 지도 위에 자기 이름을 새김.",
  },
  {
    year: "0",
    title: "현재 연대",
    desc: "새로운 선택의 시작, 운명의 이야기가 시작됨.",
  },
]; // 역사 연대표 데이터임

const loreCards = [
  {
    title: "마법과 상징",
    desc: "마법의 원리와 속성, 상징과 문장 그리고 이를 사용하는 방식에 대해 기록된 사서.",
    image: images.magic,
  },
  {
    title: "유물과 유산",
    desc: "고대 문명과 영웅의 유물이 지닌 힘과 의미, 그리고 그 유산의 기록을 확인하세요.",
    image: images.relic,
  },
  {
    title: "시스템과 법칙",
    desc: "세계의 질서와 마법, 시간, 운명의 상호작용 등 법칙을 설명합니다.",
    image: images.system,
  },
]; // 하단 설명형 카드 데이터임

const keywords = [
  "아카이아",
  "별의 기원",
  "마력 순환",
  "시드",
  "아델문",
  "고대 유산",
  "신의 계시",
  "기사단",
]; // 용어 사전 키워드 데이터임

const faqs = [
  "윙카디아의 시간 흐름은 어떻게 되나요?",
  "마법은 누가 사용할 수 있나요?",
  "다섯 대륙은 어떻게 이어져 있나요?",
  "이야기의 배경 연도는 어디서 볼 수 있나요?",
]; // FAQ 데이터임

export default function WorldPage() {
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
        <section
          className="relative min-h-[345px] overflow-hidden rounded-[18px] border border-[#d8c3a4] bg-[#2f261c] shadow-[0_24px_70px_rgba(65,45,22,0.18)]"
          style={{
            backgroundImage: `url(${images.hero})`,
            backgroundPosition: "center",
            backgroundSize: "cover",
          }}
        >
          {/* 사진은 선명하게 두고 왼쪽 텍스트 영역에만 자연스러운 어두운 그라데이션을 올림 */}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(18,16,13,0.88)_0%,rgba(18,16,13,0.64)_34%,rgba(18,16,13,0.24)_58%,rgba(18,16,13,0.04)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_6%,rgba(255,223,160,0.28),rgba(255,223,160,0)_36%)]" />

          <div className="relative z-10 flex min-h-[345px] max-w-[680px] flex-col justify-center px-10 py-12 lg:px-14">
            <p className="font-serif text-[26px] tracking-[0.22em] text-white">
              WINKADIA
            </p>

            <h1 className="mt-5 break-keep text-[46px] font-light leading-[1.16] tracking-[-0.06em] text-white sm:text-[58px]">
              세계관 아카이브
            </h1>

            <p className="mt-5 max-w-[520px] break-keep text-[17px] font-bold leading-[1.8] text-white/84">
              WINKADIA의 세계에 담긴 역사와 대륙, 국가, 인물, 마법의 모든 기록을 확인하세요.
            </p>

            <Link
              href="#overview"
              className="mt-7 inline-flex h-12 w-fit items-center justify-center gap-2 rounded-lg border border-white/70 bg-black/18 px-6 text-[14px] font-black text-white transition hover:bg-white/12"
              style={{ textDecoration: "none" }}
            >
              <span>세계 개요로 이동</span>
              <ChevronRight size={17} />
            </Link>
          </div>
        </section>

        {/* 세계 개요 + 대륙 지도 영역임 */}
        <section
          id="overview"
          className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[0.82fr_1.5fr]"
        >
          <article className="rounded-[16px] border border-[#e2cdae] bg-[#fff8ed]/88 p-7 shadow-[0_14px_34px_rgba(88,59,25,0.07)]">
            <SectionMiniTitle title="세계 개요" />

            <p className="mt-4 break-keep text-[15px] font-bold leading-[1.8] text-[#5f4930]">
              창조신 아르카이아에 의해 탄생한 윙카디아. 대륙과 바다,
              다양한 종족과 국가가 얽히며 수천 년의 역사를 만들어왔습니다.
              이곳의 선택이 세계의 운명을 바꿉니다.
            </p>

            <div className="mt-8 grid grid-cols-2 overflow-hidden rounded-[12px] border border-[#ead8bd] bg-[#fffaf2] sm:grid-cols-4">
              {stats.map((item) => (
                <div
                  key={item.label}
                  className="flex min-h-[82px] flex-col items-center justify-center border-b border-r border-[#ead8bd] last:border-r-0 sm:border-b-0"
                >
                  <strong className="text-[28px] font-light text-[#2f261c]">
                    {item.value}
                  </strong>
                  <span className="mt-1 text-[12px] font-black text-[#7a6650]">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            <Link
              href="#countries"
              className="mt-7 inline-flex items-center gap-2 text-[14px] font-black text-[#9a6a24]"
              style={{ textDecoration: "none" }}
            >
              <span>자세히 보기</span>
              <ChevronRight size={17} />
            </Link>
          </article>

          <article className="rounded-[16px] border border-[#e2cdae] bg-[#fff8ed]/88 p-7 shadow-[0_14px_34px_rgba(88,59,25,0.07)]">
            <div className="mb-5 flex items-center justify-between gap-4">
              <SectionMiniTitle title="대륙 지도" />

              <button
                type="button"
                className="inline-flex items-center gap-2 text-[14px] font-black text-[#a36f28] transition hover:text-[#7d4e16]"
              >
                <span>지도 전체 보기</span>
                <ChevronRight size={17} />
              </button>
            </div>

            <div className="relative flex min-h-[284px] items-center justify-center overflow-hidden rounded-[14px] bg-[#f6ecd9]">
              {/* 지도는 잘리면 안 되므로 object-contain을 사용함 */}
              <img
                src={images.map}
                alt="WINKADIA 대륙 지도"
                className="h-full max-h-[330px] w-full object-contain"
              />

              <span className="pointer-events-none absolute bottom-5 left-5 text-[52px] font-light leading-none text-[#a36f28]/75">
                ✧
              </span>
            </div>
          </article>
        </section>

        {/* 주요 국가/세력 영역임 */}
        <section
          id="countries"
          className="mt-5 rounded-[16px] border border-[#e2cdae] bg-[#fff8ed]/74 p-5 shadow-[0_14px_34px_rgba(88,59,25,0.06)]"
        >
          <SectionHeader title="주요 국가 / 세력" actionLabel="모든 세력 보기" />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3 xl:grid-cols-5">
            {countries.map((country) => (
              <article
                key={country.name}
                className="group relative overflow-hidden rounded-[14px] border border-[#e0caab] bg-[#fffaf2] shadow-[0_12px_28px_rgba(88,59,25,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_42px_rgba(88,59,25,0.12)]"
              >
                {/* 사진 아래에 실제 여백을 만들어 아이콘과 텍스트가 겹치지 않게 함 */}
                <div className="relative" style={{ marginBottom: 112 }}>
                  <div className="relative aspect-[16/7.2] overflow-hidden rounded-t-[14px] bg-[#2f261c]">
                    {/* 국가 카드는 배경형 이미지라 object-cover를 사용함 */}
                    <img
                      src={country.image}
                      alt={country.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_0%,rgba(0,0,0,0.28)_100%)]" />
                  </div>

                  {/* 문장 아이콘은 사진 아래 여백 안으로 내려와 글자를 가리지 않게 배치함 */}
                  <div
                    className="absolute left-1/2 z-30 flex h-[68px] w-[62px] -translate-x-1/2 items-center justify-center shadow-[0_14px_26px_rgba(61,38,12,0.24)]"
                    style={{ bottom: -66 }}
                  >
                    <div
                      className="absolute inset-0 bg-[#f8ead1]"
                      style={{
                        clipPath:
                          "polygon(50% 0%, 92% 16%, 92% 58%, 50% 100%, 8% 58%, 8% 16%)",
                      }}
                    />

                    <div
                      className="absolute inset-[4px] bg-[#9a6a24]"
                      style={{
                        clipPath:
                          "polygon(50% 0%, 90% 16%, 90% 57%, 50% 96%, 10% 57%, 10% 16%)",
                      }}
                    />

                    <div
                      className="absolute inset-[8px] bg-[#7b511f]"
                      style={{
                        clipPath:
                          "polygon(50% 0%, 88% 17%, 88% 56%, 50% 91%, 12% 56%, 12% 17%)",
                      }}
                    />

                    <span className="relative z-10 translate-y-[-2px] text-[25px] font-black leading-none text-white">
                      {country.emblem}
                    </span>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-0 text-center">
                  <h3 className="text-[17px] font-black tracking-[-0.03em] text-[#2f261c]">
                    {country.name}
                  </h3>

                  <p className="mt-2 min-h-[42px] break-keep text-[13px] font-bold leading-[1.55] text-[#76634e]">
                    {country.desc}
                  </p>

                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {country.tags.map((tag) => (
                      <span
                        key={`${country.name}-${tag}`}
                        className="rounded-md bg-[#efe1ca] px-3 py-1 text-[11px] font-black text-[#8a642f]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 역사 연대표 영역임 */}
        <section className="mt-5 rounded-[16px] border border-[#e2cdae] bg-[#fff8ed]/78 p-6 shadow-[0_14px_34px_rgba(88,59,25,0.06)]">
          <SectionHeader title="역사 연대표" actionLabel="연대표 전체 보기" />

          <div className="relative mt-7">
            <div className="absolute left-0 right-0 top-[19px] hidden h-[2px] bg-[#c79a58] md:block" />

            <div className="relative grid grid-cols-1 gap-8 md:grid-cols-5">
              {timeline.map((item) => (
                <div key={item.year} className="relative text-center">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#bd8940] bg-[#fff8ed] text-[16px] font-black text-[#a36f28] shadow-[0_0_0_5px_rgba(255,248,237,0.92)]">
                    ○
                  </div>

                  <strong className="mt-3 block text-[15px] font-black text-[#5a4229]">
                    {item.year}
                  </strong>

                  <h3 className="mt-2 text-[15px] font-black text-[#2f261c]">
                    {item.title}
                  </h3>

                  <p className="mt-1 break-keep text-[12px] font-bold leading-[1.55] text-[#76634e]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 마법/유물/법칙/구조도 영역임 */}
        <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[1fr_1fr_1fr_1.18fr]">
          {loreCards.map((card) => (
            <article
              key={card.title}
              className="rounded-[16px] border border-[#e2cdae] bg-[#fff8ed]/88 p-5 shadow-[0_14px_34px_rgba(88,59,25,0.07)]"
            >
              <SectionMiniTitle title={card.title} />

              <div className="mt-4 aspect-[16/7.8] overflow-hidden rounded-[12px] bg-[#2f261c]">
                <img
                  src={card.image}
                  alt={card.title}
                  className="h-full w-full object-cover"
                />
              </div>

              <p className="mt-4 min-h-[70px] break-keep text-[13px] font-bold leading-[1.6] text-[#6f5b45]">
                {card.desc}
              </p>

              <button
                type="button"
                className="mt-3 inline-flex items-center gap-2 text-[14px] font-black text-[#9a6a24]"
              >
                <span>자세히 보기</span>
                <ChevronRight size={16} />
              </button>
            </article>
          ))}

          <article className="rounded-[16px] border border-[#e2cdae] bg-[#fff8ed]/88 p-5 shadow-[0_14px_34px_rgba(88,59,25,0.07)]">
            <SectionMiniTitle title="세계 구조도" />

            <div className="mt-4 flex aspect-[16/9] items-center justify-center rounded-[12px] bg-[#fffaf2]">
              {/* 구조도는 잘리면 안 되므로 object-contain을 사용함 */}
              <img
                src={images.structure}
                alt="WINKADIA 세계 구조도"
                className="h-full w-full object-contain"
              />
            </div>

            <button
              type="button"
              className="mt-4 inline-flex items-center gap-2 text-[14px] font-black text-[#9a6a24]"
            >
              <span>자세히 보기</span>
              <ChevronRight size={16} />
            </button>
          </article>
        </section>

        {/* 용어 사전 + FAQ 영역임 */}
        <section className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[0.92fr_1fr]">
          <article className="rounded-[16px] border border-[#e2cdae] bg-[#fff8ed]/82 p-6 shadow-[0_14px_34px_rgba(88,59,25,0.06)]">
            <SectionMiniTitle title="용어 사전 / 키워드" />

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {keywords.map((word) => (
                <button
                  key={word}
                  type="button"
                  className="h-10 rounded-full border border-[#e6d2b4] bg-[#fffaf2] px-4 text-[13px] font-black text-[#7a6650] transition hover:border-[#c08a35] hover:text-[#9a6a24]"
                >
                  {word}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="mt-5 inline-flex items-center gap-2 text-[14px] font-black text-[#9a6a24]"
            >
              <span>전체 용어 보기</span>
              <ChevronRight size={16} />
            </button>
          </article>

          <article className="rounded-[16px] border border-[#e2cdae] bg-[#fff8ed]/82 p-6 shadow-[0_14px_34px_rgba(88,59,25,0.06)]">
            <SectionMiniTitle title="자주 묻는 질문" />

            <div className="mt-5 overflow-hidden rounded-[12px] border border-[#ead8bd] bg-[#fffaf2]">
              {faqs.map((faq) => (
                <button
                  key={faq}
                  type="button"
                  className="flex min-h-[42px] w-full items-center justify-between border-b border-[#ead8bd] px-5 text-left text-[13px] font-black text-[#5f4930] last:border-b-0"
                >
                  <span>{faq}</span>
                  <span className="text-[#a36f28]">⌄</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="mt-4 inline-flex items-center gap-2 text-[14px] font-black text-[#9a6a24]"
            >
              <span>전체 FAQ 보기</span>
              <ChevronRight size={16} />
            </button>
          </article>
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
      <SectionMiniTitle title={title} />

      <button
        type="button"
        className="inline-flex items-center gap-2 text-[14px] font-black text-[#a36f28] transition hover:text-[#7d4e16]"
      >
        <span>{actionLabel}</span>
        <ChevronRight size={17} />
      </button>
    </div>
  );
}

function SectionMiniTitle({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-[24px] leading-none text-[#b9893e]">✦</span>
      <h2 className="text-[22px] font-black tracking-[-0.04em] text-[#2d2419]">
        {title}
      </h2>
    </div>
  );
}
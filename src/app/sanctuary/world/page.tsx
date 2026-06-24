// src/app/sanctuary/world/page.tsx
//
// WINKADIA World 페이지임.
// 사진 시안 기준으로 세계관 아카이브, 세계 개요, 대륙 지도, 주요 국가/세력,
// 역사 연대표, 마법과 상징, 유물과 유산, 시스템과 법칙, 세계 구조도,
// 용어 사전/키워드, 자주 묻는 질문 섹션을 구성함.
// 국가 카드 이미지는 장식 이미지로 처리해서 사진 위에 국가명이 alt 텍스트로 뜨지 않게 함.
// 국가 카드의 실제 제목은 로고 밑으로 충분히 내려오게 처리함.

"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";

const imageRoot = "/images/redesign/world";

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
};

const stats = [
  { value: "5", label: "대륙" },
  { value: "18", label: "왕국 & 도시" },
  { value: "27", label: "주요 세력" },
  { value: "∞", label: "이야기의 가능성" },
];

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
];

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
];

const loreCards = [
  {
    title: "마법과 상징",
    desc: "마법의 원리와 속성, 상징과 문장. 그리고 이를 사용하는 방식에 대해 기록된 사서.",
    image: images.magic,
  },
  {
    title: "유물과 유산",
    desc: "고대 문명과 영웅의 유물이 지닌 힘과 의미. 그리고 그 유산의 기록을 확인하세요.",
    image: images.relic,
  },
  {
    title: "시스템과 법칙",
    desc: "세계의 질서와 마법, 시간, 운명의 상호작용 등 법칙을 설명합니다.",
    image: images.system,
  },
];

const keywords = [
  "아카이아",
  "별의 기원",
  "마력 순환",
  "시드",
  "아델문",
  "고대 유산",
  "신의 계시",
  "기사단",
];

const faqs = [
  "윙카디아의 시간 흐름은 어떻게 되나요?",
  "마법은 누가 사용할 수 있나요?",
  "다섯 대륙은 어떻게 이어져 있나요?",
  "이야기의 배경 연도는 어디서 볼 수 있나요?",
];

export default function WorldPage() {
  return (
    <div className="relative isolate flex w-full justify-center overflow-hidden bg-[#fbf6ed] px-6 pb-20 pt-6 text-[#211b15] sm:px-8 lg:px-10">
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#fbf6ed_0%,#fff8ed_44%,#f4eadb_100%)]" />
        <div className="absolute left-[-180px] top-[-260px] h-[620px] w-[620px] rounded-full bg-[#ead6b7]/80 blur-[150px]" />
        <div className="absolute right-[-220px] top-[-180px] h-[640px] w-[640px] rounded-full bg-[#fff1d8]/90 blur-[150px]" />
        <div className="absolute bottom-[-240px] left-[20%] h-[520px] w-[520px] rounded-full bg-[#e6d4b9]/75 blur-[150px]" />
      </div>

      <div className="relative z-10 w-full max-w-[1500px]">
        <section
          className="relative min-h-[355px] overflow-hidden rounded-[18px] border border-[#d8c3a4] bg-[#2f261c] shadow-[0_24px_70px_rgba(65,45,22,0.18)]"
          style={{
            backgroundImage: `url(${images.hero})`,
            backgroundPosition: "center 46%",
            backgroundSize: "cover",
          }}
        >
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,10,8,0.86)_0%,rgba(12,10,8,0.62)_32%,rgba(12,10,8,0.20)_58%,rgba(12,10,8,0.02)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_74%_8%,rgba(255,223,160,0.26),rgba(255,223,160,0)_36%)]" />

          <div className="relative z-10 flex min-h-[355px] max-w-[690px] flex-col justify-center px-12 py-14 lg:px-14">
            <p className="font-serif text-[27px] tracking-[0.22em] text-white">
              WINKADIA
            </p>

            <h1 className="mt-5 break-keep text-[48px] font-light leading-[1.16] tracking-[-0.06em] text-white sm:text-[62px]">
              세계관 아카이브
            </h1>

            <p className="mt-5 max-w-[560px] break-keep text-[18px] font-bold leading-[1.85] text-white/88">
              WINKADIA의 세계에 담긴 역사와 대륙, 국가, 인물, 마법의 모든 기록을 확인하세요.
            </p>

            <Link
              href="#overview"
              className="mt-8 inline-flex h-[54px] w-fit items-center justify-center gap-2 rounded-lg border border-white/78 bg-black/18 px-7 text-[15px] font-black text-white transition hover:bg-white/12"
              style={{ textDecoration: "none" }}
            >
              <span>세계 개요로 이동</span>
              <ChevronRight size={18} />
            </Link>
          </div>
        </section>

        <section
          id="overview"
          className="mt-8 grid grid-cols-1 gap-7 lg:grid-cols-[0.72fr_1.28fr]"
        >
          <article className="rounded-[17px] border border-[#e2cdae] bg-[#fff8ed]/88 p-8 shadow-[0_14px_34px_rgba(88,59,25,0.07)]">
            <SectionMiniTitle title="세계 개요" />

            <p className="mt-5 break-keep text-[17px] font-bold leading-[1.85] text-[#5f4930]">
              창조신 아르카이아에 의해 탄생한 윙카디아. 대륙과 바다,
              다양한 종족과 국가가 얽히며 수천 년의 역사를 만들어왔습니다.
              이곳의 선택이 세계의 운명을 바꿉니다.
            </p>

            <div className="mt-9 grid grid-cols-2 overflow-hidden rounded-[13px] border border-[#ead8bd] bg-[#fffaf2] sm:grid-cols-4">
              {stats.map((item) => (
                <div
                  key={item.label}
                  className="flex min-h-[96px] flex-col items-center justify-center border-b border-r border-[#ead8bd] last:border-r-0 sm:border-b-0"
                >
                  <strong className="text-[34px] font-light text-[#2f261c]">
                    {item.value}
                  </strong>
                  <span className="mt-2 text-[14px] font-black text-[#7a6650]">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            <Link
              href="#countries"
              className="mt-8 inline-flex items-center gap-2 text-[15px] font-black text-[#9a6a24]"
              style={{ textDecoration: "none" }}
            >
              <span>자세히 보기</span>
              <ChevronRight size={18} />
            </Link>
          </article>

          <article className="rounded-[17px] border border-[#e2cdae] bg-[#fff8ed]/88 p-8 shadow-[0_14px_34px_rgba(88,59,25,0.07)]">
            <div className="mb-6 flex items-center justify-between gap-4">
              <SectionMiniTitle title="대륙 지도" />

              <button
                type="button"
                className="inline-flex items-center gap-2 text-[15px] font-black text-[#a36f28] transition hover:text-[#7d4e16]"
              >
                <span>지도 전체 보기</span>
                <ChevronRight size={18} />
              </button>
            </div>

            <div className="relative flex min-h-[300px] items-center justify-center overflow-hidden rounded-[15px] bg-[#f6ecd9]">
              <img
                src={images.map}
                alt="WINKADIA 대륙 지도"
                className="h-full max-h-[340px] w-full object-contain"
              />

              <span className="pointer-events-none absolute bottom-6 left-6 text-[54px] font-light leading-none text-[#a36f28]/75">
                ✧
              </span>
            </div>
          </article>
        </section>

        <section
          id="countries"
          className="mt-10 rounded-[17px] border border-[#e2cdae] bg-[#fff8ed]/74 p-7 shadow-[0_14px_34px_rgba(88,59,25,0.06)]"
        >
          <SectionHeader title="주요 국가 / 세력" actionLabel="모든 세력 보기" />

          <div className="grid grid-cols-1 gap-7 md:grid-cols-3 xl:grid-cols-5">
            {countries.map((country) => (
              <CountryCard key={country.name} country={country} />
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-[17px] border border-[#e2cdae] bg-[#fff8ed]/78 p-7 shadow-[0_14px_34px_rgba(88,59,25,0.06)]">
          <SectionHeader title="역사 연대표" actionLabel="연대표 전체 보기" />

          <div className="relative mt-9">
            <div className="absolute left-0 right-0 top-[21px] hidden h-[2px] bg-[#c79a58] md:block" />

            <div className="relative grid grid-cols-1 gap-9 md:grid-cols-5">
              {timeline.map((item) => (
                <div key={item.year} className="relative text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#bd8940] bg-[#fff8ed] text-[17px] font-black text-[#a36f28] shadow-[0_0_0_5px_rgba(255,248,237,0.92)]">
                    ○
                  </div>

                  <strong className="mt-4 block text-[16px] font-black text-[#5a4229]">
                    {item.year}
                  </strong>

                  <h3 className="mt-2 text-[16px] font-black text-[#2f261c]">
                    {item.title}
                  </h3>

                  <p className="mx-auto mt-2 max-w-[190px] break-keep text-[13px] font-bold leading-[1.65] text-[#76634e]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-10 grid grid-cols-1 gap-7 xl:grid-cols-[1fr_1fr_1fr_1.18fr]">
          {loreCards.map((card) => (
            <article
              key={card.title}
              className="rounded-[17px] border border-[#e2cdae] bg-[#fff8ed]/88 p-6 shadow-[0_14px_34px_rgba(88,59,25,0.07)]"
            >
              <SectionMiniTitle title={card.title} />

              <div className="mt-5 aspect-[16/7.8] overflow-hidden rounded-[13px] bg-[#2f261c]">
                <img
                  src={card.image}
                  alt={card.title}
                  className="h-full w-full object-cover"
                />
              </div>

              <p className="mt-5 min-h-[82px] break-keep text-[15px] font-bold leading-[1.7] text-[#6f5b45]">
                {card.desc}
              </p>

              <button
                type="button"
                className="mt-4 inline-flex items-center gap-2 text-[15px] font-black text-[#9a6a24]"
              >
                <span>자세히 보기</span>
                <ChevronRight size={17} />
              </button>
            </article>
          ))}

          <article className="rounded-[17px] border border-[#e2cdae] bg-[#fff8ed]/88 p-6 shadow-[0_14px_34px_rgba(88,59,25,0.07)]">
            <SectionMiniTitle title="세계 구조도" />

            <div className="mt-5 flex aspect-[16/9] items-center justify-center rounded-[13px] bg-[#fffaf2]">
              <img
                src={images.structure}
                alt="WINKADIA 세계 구조도"
                className="h-full w-full object-contain"
              />
            </div>

            <button
              type="button"
              className="mt-5 inline-flex items-center gap-2 text-[15px] font-black text-[#9a6a24]"
            >
              <span>자세히 보기</span>
              <ChevronRight size={17} />
            </button>
          </article>
        </section>

        <section className="mt-10 grid grid-cols-1 gap-7 lg:grid-cols-[0.92fr_1fr]">
          <article className="rounded-[17px] border border-[#e2cdae] bg-[#fff8ed]/82 p-7 shadow-[0_14px_34px_rgba(88,59,25,0.06)]">
            <SectionMiniTitle title="용어 사전 / 키워드" />

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {keywords.map((word) => (
                <button
                  key={word}
                  type="button"
                  className="h-[46px] rounded-full border border-[#e6d2b4] bg-[#fffaf2] px-4 text-[15px] font-black text-[#7a6650] transition hover:border-[#c08a35] hover:text-[#9a6a24]"
                >
                  {word}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="mt-6 inline-flex items-center gap-2 text-[15px] font-black text-[#9a6a24]"
            >
              <span>전체 용어 보기</span>
              <ChevronRight size={17} />
            </button>
          </article>

          <article className="rounded-[17px] border border-[#e2cdae] bg-[#fff8ed]/82 p-7 shadow-[0_14px_34px_rgba(88,59,25,0.06)]">
            <SectionMiniTitle title="자주 묻는 질문" />

            <div className="mt-6 overflow-hidden rounded-[13px] border border-[#ead8bd] bg-[#fffaf2]">
              {faqs.map((faq) => (
                <button
                  key={faq}
                  type="button"
                  className="flex min-h-[48px] w-full items-center justify-between border-b border-[#ead8bd] px-6 text-left text-[15px] font-black text-[#5f4930] last:border-b-0"
                >
                  <span>{faq}</span>
                  <span className="text-[#a36f28]">⌄</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="mt-5 inline-flex items-center gap-2 text-[15px] font-black text-[#9a6a24]"
            >
              <span>전체 FAQ 보기</span>
              <ChevronRight size={17} />
            </button>
          </article>
        </section>
      </div>
    </div>
  );
}

function CountryCard({
  country,
}: {
  country: {
    name: string;
    desc: string;
    tags: string[];
    image: string;
    emblem: string;
  };
}) {
  return (
    <article className="group overflow-hidden rounded-[16px] border border-[#e0caab] bg-[#fffaf2] shadow-[0_12px_28px_rgba(88,59,25,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_42px_rgba(88,59,25,0.12)]">
      <div className="aspect-[16/7.2] overflow-hidden bg-[#2f261c]">
        <img
          src={country.image}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>

      <div className="flex flex-col items-center px-5 pb-6 text-center">
        <div className="relative z-10 -mt-[38px] mb-7 flex h-[74px] w-[68px] items-center justify-center shadow-[0_14px_26px_rgba(61,38,12,0.24)]">
          <div
            className="absolute inset-0 bg-[#f8ead1]"
            style={{
              clipPath:
                "polygon(50% 0%, 92% 16%, 92% 58%, 50% 100%, 8% 58%, 8% 16%)",
            }}
          />

          <div
            className="absolute inset-[5px] bg-[#9a6a24]"
            style={{
              clipPath:
                "polygon(50% 0%, 90% 16%, 90% 57%, 50% 96%, 10% 57%, 10% 16%)",
            }}
          />

          <div
            className="absolute inset-[10px] bg-[#7b511f]"
            style={{
              clipPath:
                "polygon(50% 0%, 88% 17%, 88% 56%, 50% 91%, 12% 56%, 12% 17%)",
            }}
          />

          <span className="relative z-10 translate-y-[-2px] text-[27px] font-black leading-none text-white">
            {country.emblem}
          </span>
        </div>

        <h3 className="text-[18px] font-black tracking-[-0.03em] text-[#2f261c]">
          {country.name}
        </h3>

        <p className="mt-3 min-h-[42px] max-w-[220px] break-keep text-[13px] font-bold leading-[1.55] text-[#76634e]">
          {country.desc}
        </p>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {country.tags.map((tag) => (
            <span
              key={`${country.name}-${tag}`}
              className="rounded-md bg-[#efe1ca] px-3 py-1 text-[12px] font-black text-[#8a642f]"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </article>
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
    <div className="mb-7 flex items-center justify-between gap-4">
      <SectionMiniTitle title={title} />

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

function SectionMiniTitle({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-[25px] leading-none text-[#b9893e]">✦</span>
      <h2 className="text-[24px] font-black tracking-[-0.04em] text-[#2d2419]">
        {title}
      </h2>
    </div>
  );
}
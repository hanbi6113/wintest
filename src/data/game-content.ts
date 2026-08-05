// src/data/game-content.ts
//
// 황후 면접 Game 페이지에서 사용할 기본 데이터임
// 이미지와 영상 파일은 Firebase Storage에 저장하고, 이 파일에는 Storage 경로만 작성함

import type {
  GameCharacter,
  GameEpisode,
  GameGalleryItem,
  GameRoute,
} from "@/types/game"; // Game 페이지 데이터 타입을 가져옴

export const gameHero = {
  badge: "WINKADIA FMV GAME",
  title: "황후 면접",
  subTitle: "FMV Game",
  description:
    "현실의 면접장에 들어선 서이현이 낯선 황궁의 후보자가 되는 순간, 선택과 장면으로 이어지는 여성향 판타지 실사형 게임입니다.",
  previewTitle: "Chapter Preview",
  previewDescription:
    "황궁으로 이어지는 첫 장면, 낯선 면접의 문이 열립니다.",
  posterPath: "game/empress-interview/hero/main-poster.png",
  previewVideoPath:
    "game/empress-interview/hero/main-preview.mp4",
}; // Game 메인 히어로에 사용할 데이터임

export const gameCharacters: GameCharacter[] = [
  {
    id: "seo-ihyun",
    label: "Heroine",
    name: "서이현",
    enName: "Seo Ihyun",
    desc: "현실의 면접장에서 낯선 황궁의 후보자로 불려온 인물",
    tags: ["현실인", "후보자", "오른손 인장"],
    imagePath:
      "game/empress-interview/characters/seo-ihyun.png",
  },
  {
    id: "kairen",
    label: "Main Route",
    name: "카이렌",
    enName: "Kairen",
    desc: "차갑고 위압적인 시선으로 이현을 흔드는 황궁의 권력자",
    tags: ["저음", "압도감", "집착"],
    imagePath:
      "game/empress-interview/characters/kairen.png",
  },
  {
    id: "leonil",
    label: "Coming Soon",
    name: "레오닐",
    enName: "Leonil",
    desc: "능글맞은 미소와 부드러운 말투 뒤에 속내를 감춘 인물",
    tags: ["여유", "능글", "위험한 흥미"],
    imagePath:
      "game/empress-interview/characters/leonil.png",
  },
  {
    id: "adriel",
    label: "Coming Soon",
    name: "아드리엘",
    enName: "Adriel",
    desc: "차분하고 단호하게 황궁의 균형을 지켜보는 인물",
    tags: ["냉정함", "판단", "경계"],
    imagePath:
      "game/empress-interview/characters/adriel.png",
  },
]; // 등장인물 소개 데이터임

export const gameRoutes: GameRoute[] = [
  {
    id: "kairen",
    tag: "Main Route",
    title: "카이렌 루트",
    desc: "차갑고 위압적인 황궁의 권력자와 마주하는 이야기",
    status: "선택하기",
    imagePath:
      "game/empress-interview/routes/kairen-route.png",
    routeTitle: "Kairen Route",
    routeDesc:
      "차가운 시선과 위압적인 침묵 속에서, 서이현은 황궁의 권력자 카이렌과 가장 위험한 거리를 마주합니다.",
    keywords: [
      "Main Route",
      "Tension",
      "Imperial Palace",
      "Kairen",
    ],
  },
  {
    id: "leonil",
    tag: "Coming Soon",
    title: "레오닐 루트",
    desc: "능글맞은 미소 뒤에 숨은 진심을 따라가는 이야기",
    status: "Coming Soon",
    imagePath:
      "game/empress-interview/routes/leonil-route.png",
    routeTitle: "Leonil Route",
    routeDesc:
      "부드러운 말투와 여유로운 미소 뒤에 감춰진 레오닐의 진심을 따라가는 루트입니다.",
    keywords: [
      "Coming Soon",
      "Leonil",
      "Hidden Room",
      "Smile",
    ],
  },
  {
    id: "adriel",
    tag: "Coming Soon",
    title: "아드리엘 루트",
    desc: "차분하고 단호한 목소리로 진실을 말하는 이야기",
    status: "Coming Soon",
    imagePath:
      "game/empress-interview/routes/adriel-route.png",
    routeTitle: "Adriel Route",
    routeDesc:
      "차분하고 단호한 판단으로 황궁의 균형을 바라보는 아드리엘의 루트입니다.",
    keywords: [
      "Coming Soon",
      "Adriel",
      "Judgement",
      "Balance",
    ],
  },
  {
    id: "hidden",
    tag: "Hidden",
    title: "히든 루트",
    desc: "아직 공개되지 않은 황궁의 숨겨진 이야기",
    status: "Locked",
    imagePath:
      "game/empress-interview/routes/hidden-route.png",
    routeTitle: "Hidden Route",
    routeDesc:
      "검은 유리 너머 감춰진 시선과 아직 드러나지 않은 황궁의 비밀을 따라가는 루트입니다.",
    keywords: ["Locked", "Hidden", "Secret", "Black Glass"],
  },
]; // 루트 선택 데이터임

export const gameEpisodes: GameEpisode[] = [
  {
    id: "ep-01",
    title: "EP 01. 황궁 면접",
    desc: "서이현이 낯선 황궁의 후보자로 불려가는 첫 장면",
    status: "Play",
    thumbnailPath:
      "game/empress-interview/episodes/ep-01/poster.png",
    videoPath:
      "game/empress-interview/episodes/ep-01/1-1.mp4",
    routeId: "kairen",
    scenes: [
      {
        id: "opening",
        title:
          "선택지 1. 당신은 선택받고 싶습니까, 선택하고 싶습니까?",
        desc: "현실의 면접장에 들어선 서이현은 낯선 황궁의 질문 앞에 서게 됩니다.",
        videoPath:
          "game/empress-interview/episodes/ep-01/1-1.mp4",
        posterPath:
          "game/empress-interview/episodes/ep-01/poster.png",
        choices: [
          {
            id: "choice-a",
            label: "A. 선택받고 싶다",
            desc: "",
            nextSceneId: "choice-a",
            affectionChange: 8,
          },
          {
            id: "choice-b",
            label: "B. 선택하고 싶다",
            desc: "",
            nextSceneId: "choice-b",
            affectionChange: 12,
          },
          {
            id: "choice-c",
            label: "C. 둘 다 싫다",
            desc: "",
            nextSceneId: "choice-c",
            affectionChange: -4,
          },
        ],
      },
      {
        id: "choice-a",
        title: "A. 선택받고 싶다",
        desc: "",
        videoPath:
          "game/empress-interview/episodes/ep-01/1-1A.mp4",
        posterPath:
          "game/empress-interview/episodes/ep-01/poster.png",
        choices: [],
      },
      {
        id: "choice-b",
        title: "B. 선택하고 싶다",
        desc: "",
        videoPath:
          "game/empress-interview/episodes/ep-01/1-1B.mp4",
        posterPath:
          "game/empress-interview/episodes/ep-01/poster.png",
        choices: [],
      },
      {
        id: "choice-c",
        title: "C. 둘 다 싫다",
        desc: "",
        videoPath:
          "game/empress-interview/episodes/ep-01/1-1C.mp4",
        posterPath:
          "game/empress-interview/episodes/ep-01/poster.png",
        choices: [],
      },
      {
        id: "after-choice",
        title: "EP 01. 황궁 면접",
        desc: "",
        videoPath:
          "game/empress-interview/episodes/ep-01/1-2.mp4",
        posterPath:
          "game/empress-interview/episodes/ep-01/poster.png",
        choices: [],
      },
    ],
  },
  {
    id: "ep-02",
    title: "EP 02. 후보자 인장",
    desc: "오른손에 나타난 금색 인장과 바뀐 이름",
    status: "Play",
    thumbnailPath:
      "game/empress-interview/episodes/ep-02/poster.png",
    videoPath:
      "game/empress-interview/episodes/ep-02/2-1.mp4",
    routeId: "kairen",
    scenes: [
      {
        id: "ep-02-opening",
        title: "선택지 1. 물을 마실까?",
        desc: "",
        videoPath:
          "game/empress-interview/episodes/ep-02/2-1.mp4",
        posterPath:
          "game/empress-interview/episodes/ep-02/poster.png",
        choices: [
          {
            id: "ep-02-choice-1-a",
            label: "2-1A. 마시지 않는다",
            desc: "",
            nextSceneId: "ep-02-choice-1-a",
            affectionChange: 4,
          },
          {
            id: "ep-02-choice-1-b",
            label: "2-1B. 잔을 들고 냄새만 맡는다",
            desc: "",
            nextSceneId: "ep-02-choice-1-b",
            affectionChange: 8,
          },
          {
            id: "ep-02-choice-1-c",
            label: "2-1C. 일부러 마시는 척만 한다",
            desc: "",
            nextSceneId: "ep-02-choice-1-c",
            affectionChange: 6,
          },
        ],
      },
      {
        id: "ep-02-choice-1-a",
        title: "2-1A. 마시지 않는다",
        desc: "",
        videoPath:
          "game/empress-interview/episodes/ep-02/2-1A.mp4",
        posterPath:
          "game/empress-interview/episodes/ep-02/poster.png",
        choices: [],
      },
      {
        id: "ep-02-choice-1-b",
        title: "2-1B. 잔을 들고 냄새만 맡는다",
        desc: "",
        videoPath:
          "game/empress-interview/episodes/ep-02/2-1B.mp4",
        posterPath:
          "game/empress-interview/episodes/ep-02/poster.png",
        choices: [],
      },
      {
        id: "ep-02-choice-1-c",
        title: "2-1C. 일부러 마시는 척만 한다",
        desc: "",
        videoPath:
          "game/empress-interview/episodes/ep-02/2-1C.mp4",
        posterPath:
          "game/empress-interview/episodes/ep-02/poster.png",
        choices: [],
      },
      {
        id: "ep-02-middle",
        title:
          "선택지 2. “황제가 당신을 사랑하면 받아들이겠습니까?”",
        desc: "",
        videoPath:
          "game/empress-interview/episodes/ep-02/2-2.mp4",
        posterPath:
          "game/empress-interview/episodes/ep-02/poster.png",
        choices: [
          {
            id: "ep-02-choice-2-a",
            label:
              "2-2A. “황제라면 먼저 저를 설득해야 하지 않을까요?”",
            desc: "",
            nextSceneId: "ep-02-choice-2-a",
            affectionChange: 10,
          },
          {
            id: "ep-02-choice-2-b",
            label:
              "2-2B. “사랑도 계약 조건에 포함됩니까?”",
            desc: "",
            nextSceneId: "ep-02-choice-2-b",
            affectionChange: 6,
          },
          {
            id: "ep-02-choice-2-c",
            label:
              "2-2C. “제가 그 사람을 사랑하는지가 먼저 아닐까요?”",
            desc: "",
            nextSceneId: "ep-02-choice-2-c",
            affectionChange: 12,
          },
        ],
      },
      {
        id: "ep-02-choice-2-a",
        title:
          "2-2A. 황제라면 먼저 저를 설득해야 하지 않을까요?",
        desc: "",
        videoPath:
          "game/empress-interview/episodes/ep-02/2-2A.mp4",
        posterPath:
          "game/empress-interview/episodes/ep-02/poster.png",
        choices: [],
      },
      {
        id: "ep-02-choice-2-b",
        title: "2-2B. 사랑도 계약 조건에 포함됩니까?",
        desc: "",
        videoPath:
          "game/empress-interview/episodes/ep-02/2-2B.mp4",
        posterPath:
          "game/empress-interview/episodes/ep-02/poster.png",
        choices: [],
      },
      {
        id: "ep-02-choice-2-c",
        title:
          "2-2C. 제가 그 사람을 사랑하는지가 먼저 아닐까요?",
        desc: "",
        videoPath:
          "game/empress-interview/episodes/ep-02/2-2C.mp4",
        posterPath:
          "game/empress-interview/episodes/ep-02/poster.png",
        choices: [],
      },
      {
        id: "ep-02-final",
        title: "EP 02. 후보자 인장",
        desc: "",
        videoPath:
          "game/empress-interview/episodes/ep-02/2-3.mp4",
        posterPath:
          "game/empress-interview/episodes/ep-02/poster.png",
        choices: [],
      },
    ],
  },
  {
    id: "ep-03",
    title: "EP 03. 황궁의 복도",
    desc: "황궁 복도에서 시작되는 위험한 첫 대면",
    status: "Play",
    thumbnailPath:
      "game/empress-interview/episodes/ep-03/poster.png",
    videoPath:
      "game/empress-interview/episodes/ep-03/3-1.mp4",
    routeId: "kairen",
    scenes: [
      {
        id: "ep-03-opening",
        title: "EP 03. 황궁의 복도",
        desc: "",
        videoPath:
          "game/empress-interview/episodes/ep-03/3-1.mp4",
        posterPath:
          "game/empress-interview/episodes/ep-03/poster.png",
        choices: [],
      },
    ],
  },
]; // 에피소드 데이터임

export const gameGalleryItems: GameGalleryItem[] = [
  {
    id: "cg-01",
    title: "황궁 복도",
    imagePath:
      "game/empress-interview/gallery/cg-01.png",
  },
  {
    id: "cg-02",
    title: "면접장",
    imagePath:
      "game/empress-interview/gallery/cg-02.png",
  },
  {
    id: "cg-03",
    title: "후보자 인장",
    imagePath:
      "game/empress-interview/gallery/cg-03.png",
  },
  {
    id: "cg-04",
    title: "카이렌",
    imagePath:
      "game/empress-interview/gallery/cg-04.png",
  },
  {
    id: "cg-05",
    title: "서이현",
    imagePath:
      "game/empress-interview/gallery/cg-05.png",
  },
  {
    id: "cg-06",
    title: "선택의 순간",
    imagePath:
      "game/empress-interview/gallery/cg-06.png",
  },
]; // CG 갤러리 데이터임
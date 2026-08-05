// src/components/game/GameFmvPlayer.tsx
//
// FMV 에피소드 영상을 풀페이지 게임 화면으로 재생하고,
// 여성향 로맨스 판타지 스타일의 HUD, 호감도와 선택지를 표시하는 컴포넌트임

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type SyntheticEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Crown,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import type { GameEpisode, GameScene } from "@/types/game";
import { getGameStorageUrl } from "@/lib/game-storage";

type GameFmvPlayerProps = {
  episode: GameEpisode;
};

type SceneAssetUrls = {
  videoUrl: string;
  posterUrl: string;
};

type DecorativeSparkle = {
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
  size: number;
  delay: string;
  duration: string;
};

const PLAYBACK_RATES = [1, 1.25, 1.5, 2];
const NEXT_EPISODE_AUTO_DELAY_MS = 6000;
const PLAYBACK_UI_HIDE_DELAY_MS = 2500;
const AFFECTION_CHANGE_VISIBLE_MS = 1800;
const MAX_AFFECTION = 100;
const AFFECTION_GEM_COUNT = 5;

const AUTO_NEXT_SCENE_BY_ID: Record<string, string> = {
  "choice-a": "after-choice",
  "choice-b": "after-choice",
  "choice-c": "after-choice",

  "ep-02-choice-1-a": "ep-02-middle",
  "ep-02-choice-1-b": "ep-02-middle",
  "ep-02-choice-1-c": "ep-02-middle",

  "ep-02-choice-2-a": "ep-02-final",
  "ep-02-choice-2-b": "ep-02-final",
  "ep-02-choice-2-c": "ep-02-final",
};

const AUTO_NEXT_ROUTE_BY_SCENE_ID: Record<string, string> = {
  "after-choice": "/sanctuary/game/play/ep-02",
  "ep-02-final": "/sanctuary/game/play/ep-03",
};

const ROUTE_AFFECTION_NAME_BY_ID: Record<string, string> = {
  kairen: "카이렌",
  leonil: "레오닐",
  adriel: "아드리엘",
  hidden: "히든",
};

const DECORATIVE_SPARKLES: DecorativeSparkle[] = [
  {
    top: "18%",
    left: "8%",
    size: 5,
    delay: "0s",
    duration: "4.8s",
  },
  {
    top: "28%",
    left: "16%",
    size: 3,
    delay: "1.1s",
    duration: "5.4s",
  },
  {
    top: "20%",
    right: "9%",
    size: 4,
    delay: "0.6s",
    duration: "5.1s",
  },
  {
    top: "34%",
    right: "15%",
    size: 3,
    delay: "1.7s",
    duration: "4.6s",
  },
  {
    bottom: "27%",
    left: "9%",
    size: 4,
    delay: "2.2s",
    duration: "5.8s",
  },
  {
    bottom: "20%",
    right: "11%",
    size: 5,
    delay: "1.4s",
    duration: "5.2s",
  },
];

function formatVideoTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return "00:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds,
  ).padStart(2, "0")}`;
}

function clampNumber(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function getSceneCacheKey(scene: GameScene) {
  return `${scene.videoPath}::${scene.posterPath ?? ""}`;
}

function getAffectionMessage(affection: number) {
  if (affection >= 80) {
    return "서로를 향한 감정이 깊게 이어지고 있습니다";
  }

  if (affection >= 60) {
    return "그의 시선이 당신에게 오래 머물기 시작했습니다";
  }

  if (affection >= 40) {
    return "마음의 거리가 조금씩 가까워지고 있습니다";
  }

  if (affection >= 20) {
    return "당신을 향한 관심이 천천히 피어나고 있습니다";
  }

  if (affection > 0) {
    return "아직은 조심스럽게 서로를 알아가는 중입니다";
  }

  return "아직 마음의 변화가 드러나지 않았습니다";
}

export default function GameFmvPlayer({
  episode,
}: GameFmvPlayerProps) {
  const router = useRouter();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastTimeUpdateRef = useRef(0);
  const maxUnlockedTimeRef = useRef(0);
  const playbackUiHideTimerRef = useRef<number | null>(null);
  const affectionChangeTimerRef = useRef<number | null>(null);
  const affectionPanelRef = useRef<HTMLDivElement | null>(null);

  const assetCacheRef = useRef<Map<string, SceneAssetUrls>>(
    new Map(),
  );

  const preloadedVideoElementsRef = useRef<
    Map<string, HTMLVideoElement>
  >(new Map());

  const firstSceneId = useMemo(() => {
    return episode.scenes[0]?.id ?? "";
  }, [episode.scenes]);

  const affectionStorageKey = useMemo(() => {
    return `winkadia:game:affection:${episode.routeId}`;
  }, [episode.routeId]);

  const affectionCharacterName = useMemo(() => {
    return (
      ROUTE_AFFECTION_NAME_BY_ID[episode.routeId] ??
      episode.routeId
    );
  }, [episode.routeId]);

  const [currentSceneId, setCurrentSceneId] =
    useState(firstSceneId);
  const [restartToken, setRestartToken] = useState(0);
  const [videoUrl, setVideoUrl] = useState("");
  const [posterUrl, setPosterUrl] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [maxUnlockedTime, setMaxUnlockedTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [shouldAutoPlay, setShouldAutoPlay] = useState(false);
  const [nextRouteTarget, setNextRouteTarget] = useState("");
  const [nextRouteProgress, setNextRouteProgress] = useState(0);
  const [isPlaybackUiVisible, setIsPlaybackUiVisible] =
    useState(true);

  const [affection, setAffection] = useState(0);
  const [affectionDelta, setAffectionDelta] = useState<
    number | null
  >(null);
  const [isAffectionHovered, setIsAffectionHovered] =
    useState(false);
  const [isAffectionPinned, setIsAffectionPinned] =
    useState(false);

  const currentScene = useMemo<GameScene | undefined>(() => {
    return episode.scenes.find(
      (scene) => scene.id === currentSceneId,
    );
  }, [episode.scenes, currentSceneId]);

  const currentSceneIndex = useMemo(() => {
    return episode.scenes.findIndex(
      (scene) => scene.id === currentSceneId,
    );
  }, [episode.scenes, currentSceneId]);

  const sceneProgress = useMemo(() => {
    if (episode.id === "ep-01") {
      if (currentSceneId === "after-choice") {
        return {
          current: 2,
          total: 2,
        };
      }

      return {
        current: 1,
        total: 2,
      };
    }

    if (episode.id === "ep-02") {
      if (currentSceneId === "ep-02-final") {
        return {
          current: 3,
          total: 3,
        };
      }

      if (
        currentSceneId === "ep-02-middle" ||
        currentSceneId === "ep-02-choice-2-a" ||
        currentSceneId === "ep-02-choice-2-b" ||
        currentSceneId === "ep-02-choice-2-c"
      ) {
        return {
          current: 2,
          total: 3,
        };
      }

      return {
        current: 1,
        total: 3,
      };
    }

    return {
      current: Math.max(currentSceneIndex + 1, 1),
      total: Math.max(episode.scenes.length, 1),
    };
  }, [
    episode.id,
    episode.scenes.length,
    currentSceneId,
    currentSceneIndex,
  ]);

  const progressPercent = useMemo(() => {
    if (!duration || duration <= 0) {
      return 0;
    }

    return clampNumber((currentTime / duration) * 100, 0, 100);
  }, [currentTime, duration]);

  const unlockedPercent = useMemo(() => {
    if (!duration || duration <= 0) {
      return 0;
    }

    return clampNumber(
      (maxUnlockedTime / duration) * 100,
      0,
      100,
    );
  }, [duration, maxUnlockedTime]);

  const affectionPercent = useMemo(() => {
    return clampNumber(
      (affection / MAX_AFFECTION) * 100,
      0,
      100,
    );
  }, [affection]);

  const activeAffectionGems = useMemo(() => {
    if (affection <= 0) {
      return 0;
    }

    return Math.ceil(
      (affection / MAX_AFFECTION) * AFFECTION_GEM_COUNT,
    );
  }, [affection]);

  const shouldShowChoiceOverlay = Boolean(
    currentScene &&
      !nextRouteTarget &&
      isEnded &&
      currentScene.choices.length > 0,
  );

  const shouldShowNextEpisodeOverlay =
    Boolean(nextRouteTarget);

  const shouldHideBottomControls =
    shouldShowChoiceOverlay ||
    shouldShowNextEpisodeOverlay;

  const shouldDisplayBottomControls =
    !shouldHideBottomControls &&
    isPlaybackUiVisible;

  const shouldHideSideDecoration =
    shouldShowChoiceOverlay ||
    shouldShowNextEpisodeOverlay;

  const isAffectionPanelOpen =
    isAffectionHovered ||
    isAffectionPinned ||
    affectionDelta !== null;

  const clearPlaybackUiHideTimer = useCallback(() => {
    if (playbackUiHideTimerRef.current === null) {
      return;
    }

    window.clearTimeout(playbackUiHideTimerRef.current);
    playbackUiHideTimerRef.current = null;
  }, []);

  const clearAffectionChangeTimer = useCallback(() => {
    if (affectionChangeTimerRef.current === null) {
      return;
    }

    window.clearTimeout(affectionChangeTimerRef.current);
    affectionChangeTimerRef.current = null;
  }, []);

  const schedulePlaybackUiHide = useCallback(() => {
    clearPlaybackUiHideTimer();

    if (
      !isPlaying ||
      isEnded ||
      shouldHideBottomControls
    ) {
      setIsPlaybackUiVisible(true);
      return;
    }

    playbackUiHideTimerRef.current = window.setTimeout(() => {
      setIsPlaybackUiVisible(false);
      playbackUiHideTimerRef.current = null;
    }, PLAYBACK_UI_HIDE_DELAY_MS);
  }, [
    clearPlaybackUiHideTimer,
    isPlaying,
    isEnded,
    shouldHideBottomControls,
  ]);

  const handlePlaybackUiActivity = useCallback(() => {
    setIsPlaybackUiVisible(true);
    schedulePlaybackUiHide();
  }, [schedulePlaybackUiHide]);

  const handlePlaybackUiHover = useCallback(() => {
    clearPlaybackUiHideTimer();
    setIsPlaybackUiVisible(true);
  }, [clearPlaybackUiHideTimer]);

  const preloadVideoUrl = useCallback((url: string) => {
    if (!url || typeof document === "undefined") {
      return;
    }

    if (preloadedVideoElementsRef.current.has(url)) {
      return;
    }

    const video = document.createElement("video");

    video.src = url;
    video.preload = "auto";
    video.muted = true;
    video.playsInline = true;
    video.load();

    preloadedVideoElementsRef.current.set(url, video);
  }, []);

  const resolveSceneAssets = useCallback(
    async (scene: GameScene) => {
      const cacheKey = getSceneCacheKey(scene);
      const cachedAssets =
        assetCacheRef.current.get(cacheKey);

      if (cachedAssets) {
        preloadVideoUrl(cachedAssets.videoUrl);
        return cachedAssets;
      }

      const loadedVideoUrl = await getGameStorageUrl(
        scene.videoPath,
      );

      let loadedPosterUrl = "";

      if (scene.posterPath) {
        try {
          loadedPosterUrl = await getGameStorageUrl(
            scene.posterPath,
          );
        } catch (posterError) {
          console.warn(
            "[GameFmvPlayer] poster preload failed:",
            scene.posterPath,
            posterError,
          );
        }
      }

      const nextAssets = {
        videoUrl: loadedVideoUrl,
        posterUrl: loadedPosterUrl,
      };

      assetCacheRef.current.set(cacheKey, nextAssets);
      preloadVideoUrl(loadedVideoUrl);

      return nextAssets;
    },
    [preloadVideoUrl],
  );

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const savedAffection = Number(
      window.sessionStorage.getItem(
        affectionStorageKey,
      ) ?? "0",
    );

    setAffection(
      Number.isFinite(savedAffection)
        ? clampNumber(
            savedAffection,
            0,
            MAX_AFFECTION,
          )
        : 0,
    );

    setAffectionDelta(null);
    setIsAffectionPinned(false);
  }, [affectionStorageKey]);

  useEffect(() => {
    function handleDocumentPointerDown(event: PointerEvent) {
      const panelElement = affectionPanelRef.current;

      if (
        !panelElement ||
        panelElement.contains(event.target as Node)
      ) {
        return;
      }

      setIsAffectionPinned(false);
    }

    document.addEventListener(
      "pointerdown",
      handleDocumentPointerDown,
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleDocumentPointerDown,
      );
    };
  }, []);

  useEffect(() => {
    handlePlaybackUiActivity();

    return () => {
      clearPlaybackUiHideTimer();
    };
  }, [
    handlePlaybackUiActivity,
    clearPlaybackUiHideTimer,
    currentSceneId,
  ]);

  useEffect(() => {
    return () => {
      clearPlaybackUiHideTimer();
      clearAffectionChangeTimer();
    };
  }, [
    clearPlaybackUiHideTimer,
    clearAffectionChangeTimer,
  ]);

  useEffect(() => {
    if (!currentSceneId && firstSceneId) {
      setCurrentSceneId(firstSceneId);
    }
  }, [currentSceneId, firstSceneId]);

  useEffect(() => {
    Object.values(AUTO_NEXT_ROUTE_BY_SCENE_ID).forEach(
      (routePath) => {
        router.prefetch(routePath);
      },
    );
  }, [router]);

  useEffect(() => {
    if (!nextRouteTarget) {
      return;
    }

    const startedAt = performance.now();
    let animationFrameId = 0;
    let timeoutId = 0;

    function updateProgress() {
      const elapsed = performance.now() - startedAt;

      const nextProgress = clampNumber(
        elapsed / NEXT_EPISODE_AUTO_DELAY_MS,
        0,
        1,
      );

      setNextRouteProgress(nextProgress);

      if (nextProgress < 1) {
        animationFrameId =
          window.requestAnimationFrame(updateProgress);
      }
    }

    animationFrameId =
      window.requestAnimationFrame(updateProgress);

    timeoutId = window.setTimeout(() => {
      router.push(nextRouteTarget);
    }, NEXT_EPISODE_AUTO_DELAY_MS);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.clearTimeout(timeoutId);
    };
  }, [nextRouteTarget, router]);

  useEffect(() => {
    let isMounted = true;

    async function loadVideo() {
      if (!currentScene) {
        setIsLoading(false);
        return;
      }

      const cachedAssets = assetCacheRef.current.get(
        getSceneCacheKey(currentScene),
      );

      setHasError(false);
      setIsEnded(false);
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      setMaxUnlockedTime(0);
      setNextRouteTarget("");
      setNextRouteProgress(0);
      setIsPlaybackUiVisible(true);

      clearPlaybackUiHideTimer();

      lastTimeUpdateRef.current = 0;
      maxUnlockedTimeRef.current = 0;

      if (cachedAssets) {
        setVideoUrl(cachedAssets.videoUrl);
        setPosterUrl(cachedAssets.posterUrl);
        setIsLoading(false);
        preloadVideoUrl(cachedAssets.videoUrl);
        return;
      }

      try {
        setIsLoading(true);
        setVideoUrl("");
        setPosterUrl("");

        const loadedAssets =
          await resolveSceneAssets(currentScene);

        if (isMounted) {
          setVideoUrl(loadedAssets.videoUrl);
          setPosterUrl(loadedAssets.posterUrl);
        }
      } catch (error) {
        console.error(
          "[GameFmvPlayer] video load failed:",
          currentScene.videoPath,
          error,
        );

        if (isMounted) {
          setHasError(true);
          setIsEnded(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadVideo();

    return () => {
      isMounted = false;
    };
  }, [
    currentScene,
    restartToken,
    resolveSceneAssets,
    preloadVideoUrl,
    clearPlaybackUiHideTimer,
  ]);

  useEffect(() => {
    let isMounted = true;

    async function preloadChoiceAndNextVideos() {
      if (!currentScene) {
        return;
      }

      await Promise.all(
        currentScene.choices.map(async (choice) => {
          if (!choice.nextSceneId) {
            return;
          }

          const nextScene = episode.scenes.find(
            (scene) =>
              scene.id === choice.nextSceneId,
          );

          if (!nextScene) {
            return;
          }

          try {
            const nextAssets =
              await resolveSceneAssets(nextScene);

            if (isMounted) {
              preloadVideoUrl(nextAssets.videoUrl);
            }

            const autoNextSceneId =
              AUTO_NEXT_SCENE_BY_ID[nextScene.id];

            if (!autoNextSceneId) {
              return;
            }

            const autoNextScene = episode.scenes.find(
              (scene) =>
                scene.id === autoNextSceneId,
            );

            if (!autoNextScene) {
              return;
            }

            const autoNextAssets =
              await resolveSceneAssets(autoNextScene);

            if (isMounted) {
              preloadVideoUrl(
                autoNextAssets.videoUrl,
              );
            }
          } catch (error) {
            console.warn(
              "[GameFmvPlayer] choice video preload failed:",
              choice.nextSceneId,
              error,
            );
          }
        }),
      );
    }

    preloadChoiceAndNextVideos();

    return () => {
      isMounted = false;
    };
  }, [
    currentScene,
    episode.scenes,
    resolveSceneAssets,
    preloadVideoUrl,
  ]);

  useEffect(() => {
    if (!videoRef.current) {
      return;
    }

    videoRef.current.playbackRate = playbackRate;
  }, [playbackRate, videoUrl]);

  useEffect(() => {
    if (
      !videoUrl ||
      !shouldAutoPlay ||
      !videoRef.current
    ) {
      return;
    }

    const video = videoRef.current;

    const timer = window.setTimeout(() => {
      video.playbackRate = playbackRate;

      video
        .play()
        .then(() => {
          setIsPlaying(true);
          setShouldAutoPlay(false);
        })
        .catch((error) => {
          console.warn(
            "[GameFmvPlayer] autoplay failed:",
            error,
          );

          setIsPlaying(false);
          setShouldAutoPlay(false);
        });
    }, 60);

    return () => {
      window.clearTimeout(timer);
    };
  }, [videoUrl, shouldAutoPlay, playbackRate]);

  function applyAffectionChange(
    affectionChange?: number,
  ) {
    const safeChange = affectionChange ?? 0;

    if (safeChange === 0) {
      return;
    }

    setAffection((previousAffection) => {
      const nextAffection = clampNumber(
        previousAffection + safeChange,
        0,
        MAX_AFFECTION,
      );

      try {
        window.sessionStorage.setItem(
          affectionStorageKey,
          String(nextAffection),
        );
      } catch (error) {
        console.warn(
          "[GameFmvPlayer] affection save failed:",
          error,
        );
      }

      return nextAffection;
    });

    setAffectionDelta(safeChange);
    clearAffectionChangeTimer();

    affectionChangeTimerRef.current =
      window.setTimeout(() => {
        setAffectionDelta(null);
        affectionChangeTimerRef.current = null;
      }, AFFECTION_CHANGE_VISIBLE_MS);
  }

  function resetPlaybackStateBeforeSceneChange() {
    setIsEnded(false);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setMaxUnlockedTime(0);
    setNextRouteTarget("");
    setNextRouteProgress(0);
    setIsPlaybackUiVisible(true);

    clearPlaybackUiHideTimer();

    lastTimeUpdateRef.current = 0;
    maxUnlockedTimeRef.current = 0;
  }

  function getAllowedForwardTime() {
    if (isEnded && duration > 0) {
      return duration;
    }

    return Math.max(
      maxUnlockedTimeRef.current,
      maxUnlockedTime,
      currentTime,
    );
  }

  function handleExitGame() {
    router.push("/sanctuary/game");
  }

  function handleGoToNextEpisode() {
    if (!nextRouteTarget) {
      return;
    }

    router.push(nextRouteTarget);
  }

  function handleAffectionBlur(
    event: FocusEvent<HTMLDivElement>,
  ) {
    if (
      event.currentTarget.contains(
        event.relatedTarget as Node | null,
      )
    ) {
      return;
    }

    setIsAffectionHovered(false);
  }

  function handleAffectionPointerDown(
    event: ReactPointerEvent<HTMLButtonElement>,
  ) {
    event.stopPropagation();
  }

  async function handleTogglePlay() {
    const video = videoRef.current;

    if (!video || hasError || isLoading) {
      return;
    }

    if (video.paused) {
      try {
        video.playbackRate = playbackRate;
        await video.play();
        setIsPlaying(true);
      } catch (error) {
        console.warn(
          "[GameFmvPlayer] play failed:",
          error,
        );
      }

      return;
    }

    video.pause();
    setIsPlaying(false);
    setIsPlaybackUiVisible(true);

    clearPlaybackUiHideTimer();
  }

  function handleLoadedMetadata(
    event: SyntheticEvent<HTMLVideoElement>,
  ) {
    const target = event.currentTarget;
    const nextDuration = target.duration || 0;
    const nextCurrentTime =
      target.currentTime || 0;

    setDuration(nextDuration);
    setCurrentTime(nextCurrentTime);
    setMaxUnlockedTime(nextCurrentTime);

    maxUnlockedTimeRef.current = nextCurrentTime;
    target.playbackRate = playbackRate;
  }

  function handleTimeUpdate(
    event: SyntheticEvent<HTMLVideoElement>,
  ) {
    const target = event.currentTarget;
    const nextCurrentTime =
      target.currentTime || 0;
    const now = performance.now();

    maxUnlockedTimeRef.current = Math.max(
      maxUnlockedTimeRef.current,
      nextCurrentTime,
    );

    if (
      now - lastTimeUpdateRef.current <
      250
    ) {
      return;
    }

    lastTimeUpdateRef.current = now;

    setCurrentTime(nextCurrentTime);
    setMaxUnlockedTime(
      maxUnlockedTimeRef.current,
    );
  }

  function handleVideoEnded() {
    const safeDuration =
      videoRef.current?.duration || duration;

    const autoNextSceneId = currentScene
      ? AUTO_NEXT_SCENE_BY_ID[currentScene.id]
      : undefined;

    const autoNextRoute = currentScene
      ? AUTO_NEXT_ROUTE_BY_SCENE_ID[
          currentScene.id
        ]
      : undefined;

    maxUnlockedTimeRef.current = safeDuration;

    setIsPlaying(false);
    setCurrentTime(safeDuration);
    setMaxUnlockedTime(safeDuration);
    setIsPlaybackUiVisible(true);

    clearPlaybackUiHideTimer();

    if (autoNextSceneId) {
      const nextScene = episode.scenes.find(
        (scene) =>
          scene.id === autoNextSceneId,
      );

      resetPlaybackStateBeforeSceneChange();
      setShouldAutoPlay(true);

      if (nextScene) {
        const cachedAssets =
          assetCacheRef.current.get(
            getSceneCacheKey(nextScene),
          );

        if (cachedAssets) {
          setIsLoading(false);
          setHasError(false);
          setVideoUrl(cachedAssets.videoUrl);
          setPosterUrl(
            cachedAssets.posterUrl,
          );

          preloadVideoUrl(
            cachedAssets.videoUrl,
          );
        } else {
          setIsLoading(true);
        }
      }

      setCurrentSceneId(autoNextSceneId);
      return;
    }

    if (autoNextRoute) {
      setIsEnded(true);
      setIsPlaying(false);
      setShouldAutoPlay(false);
      setNextRouteTarget(autoNextRoute);
      setNextRouteProgress(0);
      return;
    }

    setIsEnded(true);
  }

  function handleSeekTo(targetTime: number) {
    const video = videoRef.current;

    if (
      !video ||
      !duration ||
      hasError ||
      isLoading
    ) {
      return;
    }

    const allowedForwardTime =
      getAllowedForwardTime();

    const safeTime = clampNumber(
      targetTime,
      0,
      allowedForwardTime,
    );

    video.currentTime = safeTime;
    setCurrentTime(safeTime);

    maxUnlockedTimeRef.current = Math.max(
      maxUnlockedTimeRef.current,
      safeTime,
    );

    setMaxUnlockedTime(
      maxUnlockedTimeRef.current,
    );

    if (
      duration > 0 &&
      safeTime >= duration - 0.15
    ) {
      handleVideoEnded();
      return;
    }

    setIsEnded(false);
  }

  function handleTimelineClick(
    event: MouseEvent<HTMLButtonElement>,
  ) {
    if (!duration || duration <= 0) {
      return;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    const clickX =
      event.clientX - rect.left;

    const clickRatio = clampNumber(
      clickX / rect.width,
      0,
      1,
    );

    const targetTime =
      duration * clickRatio;

    handleSeekTo(targetTime);
  }

  function handleSeekBy(seconds: number) {
    handleSeekTo(currentTime + seconds);
  }

  function handleCyclePlaybackRate() {
    const currentIndex =
      PLAYBACK_RATES.indexOf(playbackRate);

    const nextIndex =
      currentIndex >= 0
        ? (currentIndex + 1) %
          PLAYBACK_RATES.length
        : 0;

    const nextRate =
      PLAYBACK_RATES[nextIndex];

    setPlaybackRate(nextRate);

    if (videoRef.current) {
      videoRef.current.playbackRate =
        nextRate;
    }
  }

  function handleChoice(
    nextSceneId?: string,
    href?: string,
    affectionChange?: number,
  ) {
    applyAffectionChange(affectionChange);

    if (href) {
      router.push(href);
      return;
    }

    if (!nextSceneId) {
      return;
    }

    const nextScene = episode.scenes.find(
      (scene) =>
        scene.id === nextSceneId,
    );

    resetPlaybackStateBeforeSceneChange();
    setShouldAutoPlay(true);

    if (nextScene) {
      const cachedAssets =
        assetCacheRef.current.get(
          getSceneCacheKey(nextScene),
        );

      if (cachedAssets) {
        setIsLoading(false);
        setHasError(false);
        setVideoUrl(cachedAssets.videoUrl);
        setPosterUrl(
          cachedAssets.posterUrl,
        );

        preloadVideoUrl(
          cachedAssets.videoUrl,
        );
      } else {
        setIsLoading(true);
      }
    }

    if (nextSceneId === currentSceneId) {
      setRestartToken(
        (previousValue) =>
          previousValue + 1,
      );
      return;
    }

    setCurrentSceneId(nextSceneId);
  }

  function handleRestart() {
    setCurrentSceneId(firstSceneId);

    setRestartToken(
      (previousValue) =>
        previousValue + 1,
    );

    setShouldAutoPlay(true);
    setIsEnded(false);
    setHasError(false);
    setCurrentTime(0);
    setDuration(0);
    setMaxUnlockedTime(0);
    setNextRouteTarget("");
    setNextRouteProgress(0);
    setIsPlaybackUiVisible(true);

    clearPlaybackUiHideTimer();

    lastTimeUpdateRef.current = 0;
    maxUnlockedTimeRef.current = 0;
  }

  if (!currentScene) {
    return (
      <main className="fixed inset-0 z-[9999] flex min-h-[100dvh] items-center justify-center overflow-hidden bg-[#08040d] px-6 text-white">
        <section className="relative w-full max-w-[560px] overflow-hidden rounded-[36px] border border-[#eed9ff]/30 bg-[#150b1f]/90 p-8 text-center backdrop-blur-2xl sm:p-10">
          <div className="pointer-events-none absolute inset-[7px] rounded-[29px] border border-white/10" />

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#eed38c]/50 bg-[#efd68f]/10 text-[#f3dda8]">
            <Crown
              size={27}
              strokeWidth={1.5}
            />
          </div>

          <h1 className="mt-5 text-[29px] font-black tracking-[-0.045em] sm:text-[36px]">
            에피소드를 찾을 수 없습니다
          </h1>

          <button
            type="button"
            onClick={handleExitGame}
            className="mt-8 inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full border border-[#f2dcff]/30 bg-gradient-to-r from-[#a96fc2] via-[#cf7faa] to-[#c795c4] px-8 text-[14px] font-black text-white transition hover:-translate-y-0.5 hover:brightness-110"
          >
            <ArrowLeft size={16} />
            게임홈으로 돌아가기
          </button>
        </section>
      </main>
    );
  }

  const canUseVideoControls = Boolean(
    videoUrl &&
      !hasError &&
      !isLoading,
  );

  return (
    <main
      className="fixed inset-0 z-[9999] min-h-[100dvh] overflow-hidden bg-black text-white"
      onPointerMove={
        handlePlaybackUiActivity
      }
      onPointerDown={
        handlePlaybackUiActivity
      }
    >
      {/* 하단 HUD가 나타나면 영상 영역 자체를 위로 줄임 */}
      <section
        className={`absolute inset-x-0 top-0 overflow-hidden bg-black transition-[bottom] duration-500 ease-out ${
          shouldDisplayBottomControls
            ? "bottom-[172px] sm:bottom-[148px] lg:bottom-[132px]"
            : "bottom-0"
        }`}
      >
        {isLoading ? (
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#09040e]">
            <div className="relative flex flex-col items-center">
              <div className="relative flex h-[70px] w-[70px] items-center justify-center rounded-full border border-[#ecd2ff]/30 bg-white/5 backdrop-blur-xl">
                <span className="absolute inset-[5px] animate-spin rounded-full border border-transparent border-r-[#e6b8d6] border-t-[#efd690]" />

                <Crown
                  size={25}
                  strokeWidth={1.5}
                  className="text-[#f0d8a0]"
                />
              </div>

              <p className="mt-5 text-[15px] font-black text-white/80">
                영상을 불러오는 중
              </p>
            </div>
          </div>
        ) : videoUrl && !hasError ? (
          <video
            ref={videoRef}
            key={`${currentScene.id}-${restartToken}`}
            src={videoUrl}
            poster={
              posterUrl || undefined
            }
            className="h-full w-full bg-black object-contain"
            playsInline
            preload="auto"
            onLoadedMetadata={
              handleLoadedMetadata
            }
            onTimeUpdate={
              handleTimeUpdate
            }
            onEnded={handleVideoEnded}
            onPlay={() => {
              setIsPlaying(true);
              handlePlaybackUiActivity();
            }}
            onPause={() => {
              setIsPlaying(false);
              setIsPlaybackUiVisible(true);
              clearPlaybackUiHideTimer();
            }}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#09040e] px-8 text-center">
            <Sparkles
              size={28}
              strokeWidth={1.5}
              className="text-[#efd69a]"
            />

            <p className="mt-5 text-[27px] font-black">
              영상 준비 중
            </p>

            <p className="mt-4 max-w-[640px] break-all text-[13px] font-semibold leading-6 text-white/40">
              {currentScene.videoPath}
            </p>
          </div>
        )}
      </section>

      {/* 상단에만 어두운 그라데이션을 적용함 */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-[230px] bg-gradient-to-b from-[#08020c]/88 via-[#110817]/30 to-transparent" />

      {/* 화면 안쪽 황실 프레임을 표시함 */}
      <div className="pointer-events-none absolute inset-[12px] z-10 border border-[#efd694]/15 sm:inset-[22px]" />

      <div className="pointer-events-none absolute inset-[18px] z-10 border border-[#e5b9df]/10 sm:inset-[31px]" />

      {/* 화면 가장자리에 별빛을 표시함 */}
      {DECORATIVE_SPARKLES.map(
        (sparkle, index) => (
          <span
            key={index}
            className="winkadia-floating-sparkle pointer-events-none absolute z-10 rotate-45 border border-[#fff0bd]/60 bg-[#f4d9ee]/70"
            style={{
              top: sparkle.top,
              bottom: sparkle.bottom,
              left: sparkle.left,
              right: sparkle.right,
              width: sparkle.size,
              height: sparkle.size,
              animationDelay:
                sparkle.delay,
              animationDuration:
                sparkle.duration,
            }}
          />
        ),
      )}

      {/* 왼쪽 아라베스크 장식을 표시함 */}
      <div
        className={`pointer-events-none absolute left-0 top-[154px] z-[18] hidden w-[310px] transition-all duration-700 xl:block ${
          shouldDisplayBottomControls
            ? "bottom-[160px]"
            : "bottom-[30px]"
        } ${
          shouldHideSideDecoration
            ? "-translate-x-20 opacity-0"
            : "translate-x-0 opacity-100"
        }`}
      >
        <div className="absolute inset-y-[5%] left-[-120px] w-[360px] rounded-r-full border-r border-y border-[#efd694]/22" />

        <div className="absolute inset-y-[10%] left-[-96px] w-[316px] rounded-r-full border-r border-y border-[#dba6d5]/18" />

        <div className="absolute inset-y-[16%] left-[-68px] w-[270px] rounded-r-full border-r border-y border-[#efd694]/14" />

        <span className="absolute bottom-[11%] left-[45px] top-[11%] w-px bg-gradient-to-b from-transparent via-[#efd694]/42 to-transparent" />

        <div className="absolute left-[91px] top-1/2 h-[62px] w-[62px] -translate-y-1/2 rotate-45 border border-[#fff0bd]/65 bg-gradient-to-br from-[#f4d7ea] via-[#d88bb8] to-[#74477f] shadow-[0_0_42px_rgba(222,143,194,0.45)]">
          <span className="absolute inset-[7px] border border-white/35 bg-white/10" />

          <span className="absolute inset-[17px] border border-[#fff0bd]/50 bg-[#a96caa]/25" />
        </div>

        <div className="absolute left-[126px] top-1/2 h-[210px] w-[130px] -translate-y-1/2">
          <span className="absolute left-0 top-1/2 h-px w-[118px] -rotate-[23deg] bg-gradient-to-r from-[#efd694]/68 to-transparent" />

          <span className="absolute left-0 top-1/2 h-px w-[130px] -rotate-[11deg] bg-gradient-to-r from-[#dba6d5]/48 to-transparent" />

          <span className="absolute left-0 top-1/2 h-px w-[138px] bg-gradient-to-r from-[#efd694]/55 to-transparent" />

          <span className="absolute left-0 top-1/2 h-px w-[130px] rotate-[11deg] bg-gradient-to-r from-[#dba6d5]/48 to-transparent" />

          <span className="absolute left-0 top-1/2 h-px w-[118px] rotate-[23deg] bg-gradient-to-r from-[#efd694]/68 to-transparent" />
        </div>
      </div>

      {/* 오른쪽 아라베스크 장식을 표시함 */}
      <div
        className={`pointer-events-none absolute right-0 top-[154px] z-[18] hidden w-[310px] transition-all duration-700 xl:block ${
          shouldDisplayBottomControls
            ? "bottom-[160px]"
            : "bottom-[30px]"
        } ${
          shouldHideSideDecoration
            ? "translate-x-20 opacity-0"
            : "translate-x-0 opacity-100"
        }`}
      >
        <div className="absolute inset-y-[5%] right-[-120px] w-[360px] rounded-l-full border-l border-y border-[#efd694]/22" />

        <div className="absolute inset-y-[10%] right-[-96px] w-[316px] rounded-l-full border-l border-y border-[#dba6d5]/18" />

        <div className="absolute inset-y-[16%] right-[-68px] w-[270px] rounded-l-full border-l border-y border-[#efd694]/14" />

        <span className="absolute bottom-[11%] right-[45px] top-[11%] w-px bg-gradient-to-b from-transparent via-[#efd694]/42 to-transparent" />

        <div className="absolute right-[91px] top-1/2 h-[62px] w-[62px] -translate-y-1/2 rotate-45 border border-[#fff0bd]/65 bg-gradient-to-br from-[#f4d7ea] via-[#d88bb8] to-[#74477f] shadow-[0_0_42px_rgba(222,143,194,0.45)]">
          <span className="absolute inset-[7px] border border-white/35 bg-white/10" />

          <span className="absolute inset-[17px] border border-[#fff0bd]/50 bg-[#a96caa]/25" />
        </div>

        <div className="absolute right-[126px] top-1/2 h-[210px] w-[130px] -translate-y-1/2">
          <span className="absolute right-0 top-1/2 h-px w-[118px] rotate-[23deg] bg-gradient-to-l from-[#efd694]/68 to-transparent" />

          <span className="absolute right-0 top-1/2 h-px w-[130px] rotate-[11deg] bg-gradient-to-l from-[#dba6d5]/48 to-transparent" />

          <span className="absolute right-0 top-1/2 h-px w-[138px] bg-gradient-to-l from-[#efd694]/55 to-transparent" />

          <span className="absolute right-0 top-1/2 h-px w-[130px] -rotate-[11deg] bg-gradient-to-l from-[#dba6d5]/48 to-transparent" />

          <span className="absolute right-0 top-1/2 h-px w-[118px] -rotate-[23deg] bg-gradient-to-l from-[#efd694]/68 to-transparent" />
        </div>
      </div>

      {/* 상단 좌우 버튼과 중앙 노치를 표시함 */}
      <header className="absolute inset-x-0 top-0 z-20 grid grid-cols-[1fr_auto_1fr] items-start gap-3 px-5 py-5 sm:px-9 sm:py-8">
        <div className="flex justify-start">
          <button
            type="button"
            onClick={handleExitGame}
            className="group inline-flex h-[46px] items-center gap-2 rounded-full border border-[#ecd5ff]/25 bg-[#13091c]/65 px-4 text-[12px] font-black text-white/80 backdrop-blur-2xl transition hover:border-[#efd99c]/60 hover:bg-[#efe0f2] hover:text-[#36203e] sm:h-[50px] sm:px-5 sm:text-[13px]"
          >
            <ArrowLeft
              size={16}
              strokeWidth={1.8}
              className="transition group-hover:-translate-x-0.5"
            />

            <span className="hidden sm:inline">
              나가기
            </span>
          </button>
        </div>

        {/* 중앙 황실 노치를 표시함 */}
        <div className="relative hidden w-[520px] md:block lg:w-[680px]">
          <div className="relative overflow-visible rounded-b-[42px] rounded-t-[12px] border border-[#eed8ff]/30 bg-gradient-to-b from-[#32173d]/92 via-[#201029]/88 to-[#100716]/82 px-10 pb-8 pt-4 text-center backdrop-blur-2xl lg:px-16">
            <div className="pointer-events-none absolute inset-[7px] rounded-b-[34px] rounded-t-[7px] border border-white/10" />

            <div className="relative flex items-center justify-center gap-4">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#efd690]/75" />

              <span className="h-2 w-2 rotate-45 border border-[#fff0bd]/70 bg-[#9b66a9]/65" />

              <div className="winkadia-crown-breathe relative flex h-11 w-11 items-center justify-center rounded-full border border-[#efd694]/50 bg-gradient-to-br from-[#7f508f]/70 to-[#2d1537]/80 text-[#f6dfa5]">
                <Crown
                  size={20}
                  strokeWidth={1.5}
                />
              </div>

              <p className="text-[10px] font-black uppercase tracking-[0.38em] text-white/55">
                Imperial Romance
              </p>

              <span className="h-2 w-2 rotate-45 border border-[#fff0bd]/70 bg-[#9b66a9]/65" />

              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#efd690]/75" />
            </div>

            <p className="relative mt-3 truncate text-[16px] font-black tracking-[-0.025em] text-white lg:text-[19px]">
              {episode.title}
            </p>

            <div className="relative mt-4 flex items-center justify-center gap-4">
              {Array.from({
                length: sceneProgress.total,
              }).map((_, index) => {
                const isActive =
                  index + 1 <=
                  sceneProgress.current;

                const isCurrent =
                  index + 1 ===
                  sceneProgress.current;

                return (
                  <div
                    key={index}
                    className="flex items-center gap-4"
                  >
                    <span
                      className={`relative flex h-5 w-5 rotate-45 items-center justify-center border transition ${
                        isActive
                          ? "border-[#fff0bd]/80 bg-gradient-to-br from-[#f5d4ec] via-[#d58bb8] to-[#8f5da3]"
                          : "border-white/20 bg-white/10"
                      } ${
                        isCurrent
                          ? "scale-110"
                          : "scale-90"
                      }`}
                    >
                      {isCurrent && (
                        <span className="absolute inset-[4px] border border-white/55 bg-white/20" />
                      )}
                    </span>

                    {index <
                      sceneProgress.total -
                        1 && (
                      <span
                        className={`h-px w-12 ${
                          isActive
                            ? "bg-gradient-to-r from-[#d58bb8]/80 to-[#efd694]/70"
                            : "bg-white/15"
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <p className="relative mt-4 text-[10px] font-black uppercase tracking-[0.3em] text-white/40">
              Scene{" "}
              {sceneProgress.current} of{" "}
              {sceneProgress.total}
            </p>

            <span className="pointer-events-none absolute bottom-[-22px] left-1/2 z-10 h-5 w-5 -translate-x-1/2 rotate-45 border border-[#fff0bd]/70 bg-gradient-to-br from-[#f7e3f0] via-[#d78db9] to-[#815391]" />
          </div>
        </div>

        {/* 오른쪽 상단 호감도와 처음부터 버튼을 표시함 */}
        <div className="flex justify-end gap-2">
          <div
            ref={affectionPanelRef}
            className="relative"
            onPointerEnter={() => {
              setIsAffectionHovered(true);
            }}
            onPointerLeave={() => {
              setIsAffectionHovered(false);
            }}
            onFocusCapture={() => {
              setIsAffectionHovered(true);
            }}
            onBlurCapture={
              handleAffectionBlur
            }
          >
            <button
              type="button"
              aria-expanded={
                isAffectionPanelOpen
              }
              aria-controls="winkadia-affection-panel"
              onPointerDown={
                handleAffectionPointerDown
              }
              onClick={() => {
                setIsAffectionPinned(
                  (previousValue) =>
                    !previousValue,
                );
              }}
              className={`group relative inline-flex h-[46px] items-center gap-2 overflow-hidden rounded-full border px-4 text-[12px] font-black backdrop-blur-2xl transition sm:h-[50px] sm:px-5 sm:text-[13px] ${
                isAffectionPanelOpen
                  ? "border-[#efd694]/65 bg-gradient-to-r from-[#e9d8ee] to-[#dbaed2] text-[#3c2143]"
                  : "border-[#ecd5ff]/25 bg-[#13091c]/65 text-white/80 hover:border-[#efd99c]/60 hover:bg-[#efe0f2] hover:text-[#36203e]"
              }`}
            >
              <Heart
                size={16}
                strokeWidth={1.7}
              />

              <span className="hidden lg:inline">
                호감도 보기
              </span>

              <span className="min-w-[24px] rounded-full border border-current/15 bg-black/10 px-1.5 py-0.5 text-center text-[10px] tabular-nums">
                {affection}
              </span>

              {affectionDelta !==
                null && (
                <span
                  aria-live="polite"
                  className={`winkadia-affection-delta pointer-events-none absolute -top-6 right-2 text-[12px] font-black ${
                    affectionDelta > 0
                      ? "text-[#ffd5eb]"
                      : "text-[#d7c2ff]"
                  }`}
                >
                  {affectionDelta > 0
                    ? "+"
                    : ""}
                  {affectionDelta}
                </span>
              )}
            </button>

            <section
              id="winkadia-affection-panel"
              className={`absolute right-0 top-[58px] z-50 w-[min(330px,calc(100vw_-_2.5rem))] origin-top-right overflow-hidden rounded-[30px] border border-[#efd9ff]/32 bg-[#170b20]/94 p-5 text-left shadow-[0_26px_90px_rgba(0,0,0,0.55),0_0_45px_rgba(215,135,190,0.14)] backdrop-blur-2xl transition duration-300 sm:p-6 ${
                isAffectionPanelOpen
                  ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                  : "pointer-events-none -translate-y-2 scale-95 opacity-0"
              }`}
            >
              <div className="pointer-events-none absolute inset-[6px] rounded-[23px] border border-white/8" />

              <div className="relative flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rotate-45 border border-[#efd694]/55 bg-gradient-to-br from-[#8d5799] to-[#32163c] text-[#f4d6e8]">
                  <Heart
                    size={22}
                    strokeWidth={1.5}
                    className="-rotate-45"
                  />
                </div>

                <div className="min-w-0">
                  <p className="text-[9px] font-black uppercase tracking-[0.32em] text-white/38">
                    Affection
                  </p>

                  <h2 className="mt-1 truncate text-[19px] font-black text-white">
                    {affectionCharacterName} 호감도
                  </h2>
                </div>

                <span className="ml-auto text-[24px] font-black tabular-nums text-[#f3d0e4]">
                  {affection}
                </span>
              </div>

              <div className="relative my-5 flex items-center gap-3 text-[#efd694]/35">
                <span className="h-px flex-1 bg-current" />
                <Sparkles size={12} />
                <span className="h-px flex-1 bg-current" />
              </div>

              <div className="relative flex items-center justify-between px-2">
                {Array.from({
                  length:
                    AFFECTION_GEM_COUNT,
                }).map((_, index) => {
                  const isActive =
                    index <
                    activeAffectionGems;

                  return (
                    <div
                      key={index}
                      className="flex flex-1 items-center"
                    >
                      <span
                        className={`relative h-5 w-5 shrink-0 rotate-45 border ${
                          isActive
                            ? "border-[#fff0bd]/80 bg-gradient-to-br from-[#fff5fb] via-[#e59abe] to-[#90549a]"
                            : "border-white/18 bg-white/8"
                        }`}
                      />

                      {index <
                        AFFECTION_GEM_COUNT -
                          1 && (
                        <span
                          className={`h-px flex-1 ${
                            index <
                            activeAffectionGems -
                              1
                              ? "bg-gradient-to-r from-[#df8cb8]/80 to-[#efd694]/65"
                              : "bg-white/12"
                          }`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="relative mt-5">
                <div className="flex items-center justify-between text-[10px] font-bold text-white/38">
                  <span>마음의 거리</span>

                  <span>
                    {affection} /{" "}
                    {MAX_AFFECTION}
                  </span>
                </div>

                <div className="mt-2 h-[10px] overflow-hidden rounded-full bg-white/10">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-[#9a62b4] via-[#dc82b3] to-[#efd28e] transition-[width] duration-700"
                    style={{
                      width: `${affectionPercent}%`,
                    }}
                  />
                </div>
              </div>

              <p className="mt-4 break-keep text-[12px] font-semibold leading-5 text-white/48">
                {getAffectionMessage(
                  affection,
                )}
              </p>
            </section>
          </div>

          <button
            type="button"
            onClick={handleRestart}
            className="group inline-flex h-[46px] items-center gap-2 rounded-full border border-[#ecd5ff]/25 bg-[#13091c]/65 px-4 text-[12px] font-black text-white/80 backdrop-blur-2xl transition hover:border-[#efd99c]/60 hover:bg-[#efe0f2] hover:text-[#36203e] sm:h-[50px] sm:px-5 sm:text-[13px]"
          >
            <RotateCcw
              size={15}
              strokeWidth={1.8}
              className="transition group-hover:-rotate-45"
            />

            <span className="hidden sm:inline">
              처음부터
            </span>
          </button>
        </div>
      </header>

      {/* 모바일 중앙 노치를 표시함 */}
      <div className="pointer-events-none absolute left-5 right-5 top-[78px] z-20 md:hidden">
        <div className="relative mx-auto max-w-[430px] rounded-b-[30px] rounded-t-[12px] border border-[#ecd6ff]/25 bg-gradient-to-b from-[#30163a]/85 to-[#14091c]/75 px-5 pb-6 pt-4 text-center backdrop-blur-2xl">
          <p className="truncate text-[13px] font-black text-white/90">
            {episode.title}
          </p>

          <p className="mt-1.5 text-[9px] font-black uppercase tracking-[0.24em] text-[#efd99d]/55">
            Scene{" "}
            {sceneProgress.current} /{" "}
            {sceneProgress.total}
          </p>
        </div>
      </div>

      {/* 중앙 재생 버튼을 표시함 */}
      {!isLoading &&
        videoUrl &&
        !hasError &&
        !isEnded && (
          <div
            className={`group absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 transition duration-300 ${
              isPlaying
                ? "opacity-0 hover:opacity-100"
                : "opacity-100"
            }`}
          >
            <button
              type="button"
              onClick={handleTogglePlay}
              className={`flex items-center justify-center rounded-full border border-[#efd694]/70 bg-gradient-to-br from-[#f1e6f3]/95 via-[#d5a5d1]/95 to-[#8f5b9d]/95 text-[#3c2143] transition hover:scale-105 ${
                isPlaying
                  ? "h-[76px] w-[76px]"
                  : "h-[96px] w-[96px]"
              }`}
            >
              {isPlaying ? (
                <Pause size={29} />
              ) : (
                <Play
                  size={37}
                  className="ml-1"
                />
              )}
            </button>
          </div>
        )}

      {/* 선택지 패널을 뷰포트 정중앙에 고정함 */}
      {shouldShowChoiceOverlay && (
        <section className="fixed inset-0 z-30 overflow-hidden">
          <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(196,130,210,0.24),transparent_38%),linear-gradient(180deg,rgba(7,2,10,0.28),rgba(7,2,10,0.58))]" />

          <div className="fixed left-1/2 top-1/2 max-h-[calc(100dvh_-_2rem)] w-[calc(100vw_-_2rem)] max-w-[1060px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[42px] border border-[#efd9ff]/35 bg-[#160b20]/90 p-5 backdrop-blur-2xl sm:w-[calc(100vw_-_4rem)] sm:p-9">
            <div className="pointer-events-none absolute inset-[7px] rounded-[34px] border border-white/10" />

            <div className="relative mx-auto w-full text-center">
              <div className="mx-auto flex items-center justify-center gap-4">
                <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#efd694]/70 sm:w-28" />

                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#efd694]/55 bg-gradient-to-br from-[#714378]/75 to-[#25102e]/85 text-[#f3dca4]">
                  <Heart
                    size={24}
                    strokeWidth={1.5}
                  />
                </div>

                <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#efd694]/70 sm:w-28" />
              </div>

              <p className="mt-5 text-center text-[10px] font-black uppercase tracking-[0.42em] text-white/45">
                Choose Your Destiny
              </p>

              <h1 className="mx-auto mt-3 max-w-[840px] break-keep text-center text-[25px] font-black leading-[1.3] tracking-[-0.045em] text-white sm:text-[39px]">
                {currentScene.title}
              </h1>

              {currentScene.desc && (
                <p className="mx-auto mt-3 max-w-[730px] break-keep text-center text-[13px] font-semibold leading-6 text-white/55 sm:text-[14px]">
                  {currentScene.desc}
                </p>
              )}
            </div>

            {/* 선택지 버튼 묶음 자체를 가운데 정렬함 */}
            <div className="relative mx-auto mt-7 flex w-full max-w-[930px] flex-col items-center gap-3 sm:mt-9 sm:gap-4">
              {currentScene.choices.map(
                (choice, index) => (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() =>
                      handleChoice(
                        choice.nextSceneId,
                        choice.href,
                        choice.affectionChange,
                      )
                    }
                    className="group relative block w-full max-w-[930px] overflow-hidden rounded-[28px] border border-[#ecd7ff]/20 bg-gradient-to-r from-white/5 via-[#dba7d8]/10 to-white/5 px-4 py-4 text-center backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-[#efd694]/65 hover:bg-[#efe1f1] sm:px-7 sm:py-5"
                  >
                    <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition duration-700 group-hover:translate-x-full" />

                    {/* 양쪽 영역의 너비를 동일하게 유지해 중앙 문구를 고정함 */}
                    <span className="relative grid w-full grid-cols-[48px_minmax(0,1fr)_48px] items-center gap-3 sm:grid-cols-[56px_minmax(0,1fr)_56px] sm:gap-5">
                      <span className="relative flex h-12 w-12 items-center justify-center justify-self-center rotate-45 border border-[#efd694]/50 bg-gradient-to-br from-[#6e3f76]/80 to-[#2a1233]/90 text-[14px] font-black text-[#f4dda8] transition group-hover:bg-[#71466f] group-hover:text-white sm:h-14 sm:w-14">
                        <span className="-rotate-45">
                          {String.fromCharCode(
                            65 + index,
                          )}
                        </span>
                      </span>

                      <span className="min-w-0 justify-self-center text-center">
                        <span className="block break-keep text-center text-[16px] font-black leading-[1.45] text-white/92 transition group-hover:text-[#3c2340] sm:text-[19px]">
                          {choice.label}
                        </span>

                        {choice.desc && (
                          <span className="mt-1.5 block break-keep text-center text-[12px] font-semibold leading-5 text-white/48 transition group-hover:text-[#69486b]/65 sm:text-[13px]">
                            {choice.desc}
                          </span>
                        )}
                      </span>

                      <span className="flex h-12 w-12 flex-col items-center justify-center justify-self-center rotate-45 border border-[#efd694]/25 bg-[#4d2854]/28 transition group-hover:bg-[#d8b5d3] sm:h-14 sm:w-14">
                        <Heart
                          size={14}
                          strokeWidth={1.5}
                          className="-rotate-45 text-[#efd694]/65 transition group-hover:text-[#765178]"
                        />

                        {typeof choice.affectionChange ===
                          "number" && (
                          <span className="-rotate-45 text-[8px] font-black text-white/35 transition group-hover:text-[#765178]/70">
                            {choice.affectionChange >
                            0
                              ? "+"
                              : ""}
                            {
                              choice.affectionChange
                            }
                          </span>
                        )}
                      </span>
                    </span>
                  </button>
                ),
              )}
            </div>

            <p className="relative mt-7 text-center text-[10px] font-bold tracking-[0.14em] text-white/25">
              당신의 선택이 운명의 흐름을 바꿉니다
            </p>
          </div>
        </section>
      )}

      {/* 다음 에피소드 이동 화면을 표시함 */}
      {shouldShowNextEpisodeOverlay && (
        <section className="fixed inset-0 z-30 flex items-center justify-center px-4 py-5 sm:px-8">
          <div className="relative mx-auto w-full max-w-[670px] overflow-hidden rounded-[42px] border border-[#efd9ff]/35 bg-[#160b20]/88 p-7 text-center backdrop-blur-2xl sm:p-11">
            <Crown
              size={30}
              strokeWidth={1.5}
              className="mx-auto text-[#f3dca5]"
            />

            <h1 className="mt-5 text-[32px] font-black text-white sm:text-[46px]">
              다음 화 보기
            </h1>

            <p className="mx-auto mt-3 max-w-[440px] text-[13px] font-semibold leading-6 text-white/55 sm:text-[14px]">
              6초 뒤 새로운 이야기가 자동으로 시작됩니다
            </p>

            <button
              type="button"
              onClick={
                handleGoToNextEpisode
              }
              className="mt-8 inline-flex min-h-[60px] w-full max-w-[350px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#a970c4] via-[#d07fae] to-[#ca9ac7] px-7 text-[14px] font-black text-white"
            >
              <Heart size={17} />
              다음 화 보기
            </button>

            <div className="mx-auto mt-7 h-[10px] w-full max-w-[350px] overflow-hidden rounded-full bg-white/10">
              <span
                className="block h-full rounded-full bg-gradient-to-r from-[#ad7bc5] via-[#e2a6c8] to-[#efd38f]"
                style={{
                  width: `${nextRouteProgress * 100}%`,
                }}
              />
            </div>
          </div>
        </section>
      )}

      {/* 화면 하단에 고정 HUD를 표시함 */}
      <footer
        className={`absolute inset-x-0 bottom-0 z-40 h-[172px] w-full transform-gpu transition-all duration-500 ease-out sm:h-[148px] lg:h-[132px] ${
          shouldDisplayBottomControls
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-full opacity-0"
        }`}
        onPointerMove={(event) => {
          event.stopPropagation();
          handlePlaybackUiHover();
        }}
        onPointerEnter={
          handlePlaybackUiHover
        }
        onPointerLeave={
          schedulePlaybackUiHide
        }
      >
        <div className="relative h-[calc(100%_-_16px)] w-full border-t border-[#efd694]/24 bg-gradient-to-b from-[#2b1535] via-[#1d0d27] to-[#120718] backdrop-blur-2xl">
          <div className="grid h-full grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_1fr] items-center gap-x-3 px-4 pb-3 pt-5 sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:grid-rows-1 lg:gap-8 lg:px-12 lg:pb-4 lg:pt-5">
            <div className="min-w-0 self-end text-left lg:self-center">
              <p className="truncate text-[12px] font-black text-white/90 sm:text-[14px]">
                {currentScene.title}
              </p>

              <p className="mt-1 text-[10px] font-bold tabular-nums text-white/50 sm:text-[11px]">
                {formatVideoTime(
                  currentTime,
                )}
                <span className="mx-1.5 text-white/20">
                  /
                </span>
                {formatVideoTime(duration)}
              </p>
            </div>

            <button
              type="button"
              disabled={
                !canUseVideoControls
              }
              onClick={
                handleCyclePlaybackRate
              }
              className="justify-self-end self-end rounded-full border border-white/15 bg-white/5 px-4 py-2 text-[12px] font-black text-white/70 lg:col-start-3 lg:row-start-1 lg:self-center"
            >
              {playbackRate}x
            </button>

            <div className="col-span-2 row-start-2 flex items-center justify-center gap-3 lg:col-span-1 lg:col-start-2 lg:row-start-1">
              <button
                type="button"
                disabled={
                  !canUseVideoControls
                }
                onClick={() =>
                  handleSeekBy(-5)
                }
                className="h-[44px] min-w-[62px] rounded-full border border-white/15 bg-white/5 text-[12px] font-black text-white/65"
              >
                -5s
              </button>

              <button
                type="button"
                disabled={
                  !canUseVideoControls
                }
                onClick={
                  handleTogglePlay
                }
                className="flex h-[66px] w-[66px] items-center justify-center rounded-full border border-[#efd694]/70 bg-gradient-to-br from-[#f5edf6] via-[#dcaed5] to-[#9b65a7] text-[#38203d] lg:h-[72px] lg:w-[72px]"
              >
                {isPlaying ? (
                  <Pause size={23} />
                ) : (
                  <Play
                    size={26}
                    className="ml-0.5"
                  />
                )}
              </button>

              <button
                type="button"
                disabled={
                  !canUseVideoControls
                }
                onClick={() =>
                  handleSeekBy(5)
                }
                className="h-[44px] min-w-[62px] rounded-full border border-white/15 bg-white/5 text-[12px] font-black text-white/65"
              >
                +5s
              </button>
            </div>
          </div>
        </div>

        {/* 전체 화면 재생 진행바를 표시함 */}
        <button
          type="button"
          disabled={
            !canUseVideoControls ||
            duration <= 0
          }
          onClick={
            handleTimelineClick
          }
          className="group relative block h-4 w-full bg-[#160b1e]"
          aria-label="이미 본 구간 안에서 영상 위치 이동"
        >
          <span
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#694f79]/40 via-[#a66e9d]/45 to-[#d39fc3]/45"
            style={{
              width: `${unlockedPercent}%`,
            }}
          />

          <span
            className="absolute inset-y-0 left-0 overflow-hidden bg-gradient-to-r from-[#8f5bb3] via-[#dc85b6] to-[#efd082]"
            style={{
              width: `${progressPercent}%`,
            }}
          >
            <span className="winkadia-progress-shine absolute inset-y-0 w-24 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent" />
          </span>

          <span
            className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rotate-45 border-2 border-[#fff0bd] bg-gradient-to-br from-white via-[#edc9e6] to-[#b878b9] opacity-0 transition group-hover:opacity-100"
            style={{
              left: `${progressPercent}%`,
            }}
          />
        </button>
      </footer>

      <style jsx global>{`
        @keyframes winkadiaFloatingSparkle {
          0%,
          100% {
            opacity: 0.2;
            transform: translateY(0)
              rotate(45deg) scale(0.7);
          }

          50% {
            opacity: 0.85;
            transform: translateY(-8px)
              rotate(45deg) scale(1.1);
          }
        }

        @keyframes winkadiaProgressShine {
          0% {
            left: -120px;
            opacity: 0;
          }

          50% {
            opacity: 0.7;
          }

          100% {
            left: calc(100% + 120px);
            opacity: 0;
          }
        }

        @keyframes winkadiaCrownBreathe {
          0%,
          100% {
            box-shadow: 0 0 22px
              rgba(235, 202, 125, 0.12);
          }

          50% {
            box-shadow:
              0 0 38px
                rgba(235, 202, 125, 0.26),
              0 0 55px
                rgba(210, 137, 196, 0.12);
          }
        }

        @keyframes winkadiaAffectionDelta {
          0% {
            opacity: 0;
            transform: translateY(8px)
              scale(0.8);
          }

          25% {
            opacity: 1;
            transform: translateY(0)
              scale(1.08);
          }

          100% {
            opacity: 0;
            transform: translateY(-16px)
              scale(1);
          }
        }

        .winkadia-floating-sparkle {
          animation-name: winkadiaFloatingSparkle;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
        }

        .winkadia-progress-shine {
          animation: winkadiaProgressShine
            3.6s linear infinite;
        }

        .winkadia-crown-breathe {
          animation: winkadiaCrownBreathe
            3.8s ease-in-out infinite;
        }

        .winkadia-affection-delta {
          animation: winkadiaAffectionDelta
            1.8s ease-out forwards;
        }

        @media (prefers-reduced-motion: reduce) {
          .winkadia-floating-sparkle,
          .winkadia-progress-shine,
          .winkadia-crown-breathe,
          .winkadia-affection-delta {
            animation: none;
          }
        }
      `}</style>
    </main>
  );
}
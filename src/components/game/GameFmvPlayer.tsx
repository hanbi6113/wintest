// src/components/game/GameFmvPlayer.tsx
//
// FMV 에피소드 영상을 풀페이지 게임 화면으로 재생하고,
// 영상 종료 후 선택지를 화면 위에 띄우는 플레이어 컴포넌트임.

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type SyntheticEvent,
} from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Pause, Play, RotateCcw } from "lucide-react";
import type { GameEpisode, GameScene } from "@/types/game";
import { getGameStorageUrl } from "@/lib/game-storage";

type GameFmvPlayerProps = {
  episode: GameEpisode;
};

type SceneAssetUrls = {
  videoUrl: string;
  posterUrl: string;
};

const PLAYBACK_RATES = [1, 1.25, 1.5, 2];
const NEXT_EPISODE_AUTO_DELAY_MS = 6000;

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

function formatVideoTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return "00:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function clampNumber(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function getSceneCacheKey(scene: GameScene) {
  return `${scene.videoPath}::${scene.posterPath ?? ""}`;
}

export default function GameFmvPlayer({ episode }: GameFmvPlayerProps) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastTimeUpdateRef = useRef(0);
  const maxUnlockedTimeRef = useRef(0);
  const assetCacheRef = useRef<Map<string, SceneAssetUrls>>(new Map());
  const preloadedVideoElementsRef = useRef<Map<string, HTMLVideoElement>>(new Map());

  const firstSceneId = useMemo(() => {
    return episode.scenes[0]?.id ?? "";
  }, [episode.scenes]);

  const [currentSceneId, setCurrentSceneId] = useState(firstSceneId);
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

  const currentScene = useMemo<GameScene | undefined>(() => {
    return episode.scenes.find((scene) => scene.id === currentSceneId);
  }, [episode.scenes, currentSceneId]);

  const currentSceneIndex = useMemo(() => {
    return episode.scenes.findIndex((scene) => scene.id === currentSceneId);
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
  }, [episode.id, episode.scenes.length, currentSceneId, currentSceneIndex]);

  const progressPercent = useMemo(() => {
    if (!duration || duration <= 0) {
      return 0;
    }

    return Math.min(100, Math.max(0, (currentTime / duration) * 100));
  }, [currentTime, duration]);

  const unlockedPercent = useMemo(() => {
    if (!duration || duration <= 0) {
      return 0;
    }

    return Math.min(100, Math.max(0, (maxUnlockedTime / duration) * 100));
  }, [duration, maxUnlockedTime]);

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
      const cachedAssets = assetCacheRef.current.get(cacheKey);

      if (cachedAssets) {
        preloadVideoUrl(cachedAssets.videoUrl);
        return cachedAssets;
      }

      const loadedVideoUrl = await getGameStorageUrl(scene.videoPath);
      let loadedPosterUrl = "";

      if (scene.posterPath) {
        try {
          loadedPosterUrl = await getGameStorageUrl(scene.posterPath);
        } catch (posterError) {
          console.warn("[GameFmvPlayer] poster preload failed:", scene.posterPath, posterError);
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
    if (!currentSceneId && firstSceneId) {
      setCurrentSceneId(firstSceneId);
    }
  }, [currentSceneId, firstSceneId]);

  useEffect(() => {
    Object.values(AUTO_NEXT_ROUTE_BY_SCENE_ID).forEach((routePath) => {
      router.prefetch(routePath);
    });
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
      const nextProgress = clampNumber(elapsed / NEXT_EPISODE_AUTO_DELAY_MS, 0, 1);

      setNextRouteProgress(nextProgress);

      if (nextProgress < 1) {
        animationFrameId = window.requestAnimationFrame(updateProgress);
      }
    }

    animationFrameId = window.requestAnimationFrame(updateProgress);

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

      const cachedAssets = assetCacheRef.current.get(getSceneCacheKey(currentScene));

      setHasError(false);
      setIsEnded(false);
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      setMaxUnlockedTime(0);
      setNextRouteTarget("");
      setNextRouteProgress(0);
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

        const loadedAssets = await resolveSceneAssets(currentScene);

        if (isMounted) {
          setVideoUrl(loadedAssets.videoUrl);
          setPosterUrl(loadedAssets.posterUrl);
        }
      } catch (error) {
        console.error("[GameFmvPlayer] video load failed:", currentScene.videoPath, error);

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
  }, [currentScene, restartToken, resolveSceneAssets, preloadVideoUrl]);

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

          const nextScene = episode.scenes.find((scene) => scene.id === choice.nextSceneId);

          if (!nextScene) {
            return;
          }

          try {
            const nextAssets = await resolveSceneAssets(nextScene);

            if (isMounted) {
              preloadVideoUrl(nextAssets.videoUrl);
            }

            const autoNextSceneId = AUTO_NEXT_SCENE_BY_ID[nextScene.id];

            if (!autoNextSceneId) {
              return;
            }

            const autoNextScene = episode.scenes.find((scene) => scene.id === autoNextSceneId);

            if (!autoNextScene) {
              return;
            }

            const autoNextAssets = await resolveSceneAssets(autoNextScene);

            if (isMounted) {
              preloadVideoUrl(autoNextAssets.videoUrl);
            }
          } catch (error) {
            console.warn("[GameFmvPlayer] choice video preload failed:", choice.nextSceneId, error);
          }
        }),
      );
    }

    preloadChoiceAndNextVideos();

    return () => {
      isMounted = false;
    };
  }, [currentScene, episode.scenes, resolveSceneAssets, preloadVideoUrl]);

  useEffect(() => {
    if (!videoRef.current) {
      return;
    }

    videoRef.current.playbackRate = playbackRate;
  }, [playbackRate, videoUrl]);

  useEffect(() => {
    if (!videoUrl || !shouldAutoPlay || !videoRef.current) {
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
          console.warn("[GameFmvPlayer] autoplay failed:", error);
          setIsPlaying(false);
          setShouldAutoPlay(false);
        });
    }, 60);

    return () => {
      window.clearTimeout(timer);
    };
  }, [videoUrl, shouldAutoPlay, playbackRate]);

  function resetPlaybackStateBeforeSceneChange() {
    setIsEnded(false);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setMaxUnlockedTime(0);
    setNextRouteTarget("");
    setNextRouteProgress(0);
    lastTimeUpdateRef.current = 0;
    maxUnlockedTimeRef.current = 0;
  }

  function getAllowedForwardTime() {
    if (isEnded && duration > 0) {
      return duration;
    }

    return Math.max(maxUnlockedTimeRef.current, maxUnlockedTime, currentTime);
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
        console.warn("[GameFmvPlayer] play failed:", error);
      }

      return;
    }

    video.pause();
    setIsPlaying(false);
  }

  function handleLoadedMetadata(event: SyntheticEvent<HTMLVideoElement>) {
    const target = event.currentTarget;
    const nextDuration = target.duration || 0;
    const nextCurrentTime = target.currentTime || 0;

    setDuration(nextDuration);
    setCurrentTime(nextCurrentTime);
    setMaxUnlockedTime(nextCurrentTime);
    maxUnlockedTimeRef.current = nextCurrentTime;
    target.playbackRate = playbackRate;
  }

  function handleTimeUpdate(event: SyntheticEvent<HTMLVideoElement>) {
    const target = event.currentTarget;
    const nextCurrentTime = target.currentTime || 0;
    const now = performance.now();

    maxUnlockedTimeRef.current = Math.max(maxUnlockedTimeRef.current, nextCurrentTime);

    if (now - lastTimeUpdateRef.current < 250) {
      return;
    }

    lastTimeUpdateRef.current = now;
    setCurrentTime(nextCurrentTime);
    setMaxUnlockedTime(maxUnlockedTimeRef.current);
  }

  function handleVideoEnded() {
    const safeDuration = videoRef.current?.duration || duration;
    const autoNextSceneId = currentScene ? AUTO_NEXT_SCENE_BY_ID[currentScene.id] : undefined;
    const autoNextRoute = currentScene ? AUTO_NEXT_ROUTE_BY_SCENE_ID[currentScene.id] : undefined;

    maxUnlockedTimeRef.current = safeDuration;
    setIsPlaying(false);
    setCurrentTime(safeDuration);
    setMaxUnlockedTime(safeDuration);

    if (autoNextSceneId) {
      const nextScene = episode.scenes.find((scene) => scene.id === autoNextSceneId);

      resetPlaybackStateBeforeSceneChange();
      setShouldAutoPlay(true);

      if (nextScene) {
        const cachedAssets = assetCacheRef.current.get(getSceneCacheKey(nextScene));

        if (cachedAssets) {
          setIsLoading(false);
          setHasError(false);
          setVideoUrl(cachedAssets.videoUrl);
          setPosterUrl(cachedAssets.posterUrl);
          preloadVideoUrl(cachedAssets.videoUrl);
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

    if (!video || !duration || hasError || isLoading) {
      return;
    }

    const allowedForwardTime = getAllowedForwardTime();
    const safeTime = clampNumber(targetTime, 0, allowedForwardTime);

    video.currentTime = safeTime;
    setCurrentTime(safeTime);
    maxUnlockedTimeRef.current = Math.max(maxUnlockedTimeRef.current, safeTime);
    setMaxUnlockedTime(maxUnlockedTimeRef.current);

    if (duration > 0 && safeTime >= duration - 0.15) {
      handleVideoEnded();
      return;
    }

    setIsEnded(false);
  }

  function handleTimelineClick(event: MouseEvent<HTMLButtonElement>) {
    if (!duration || duration <= 0) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickRatio = clampNumber(clickX / rect.width, 0, 1);
    const targetTime = duration * clickRatio;

    handleSeekTo(targetTime);
  }

  function handleSeekBy(seconds: number) {
    const targetTime = currentTime + seconds;

    handleSeekTo(targetTime);
  }

  function handleCyclePlaybackRate() {
    const currentIndex = PLAYBACK_RATES.indexOf(playbackRate);
    const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % PLAYBACK_RATES.length : 0;
    const nextRate = PLAYBACK_RATES[nextIndex];

    setPlaybackRate(nextRate);

    if (videoRef.current) {
      videoRef.current.playbackRate = nextRate;
    }
  }

  function handleChoice(nextSceneId?: string, href?: string) {
    if (href) {
      router.push(href);
      return;
    }

    if (!nextSceneId) {
      return;
    }

    const nextScene = episode.scenes.find((scene) => scene.id === nextSceneId);

    resetPlaybackStateBeforeSceneChange();
    setShouldAutoPlay(true);

    if (nextScene) {
      const cachedAssets = assetCacheRef.current.get(getSceneCacheKey(nextScene));

      if (cachedAssets) {
        setIsLoading(false);
        setHasError(false);
        setVideoUrl(cachedAssets.videoUrl);
        setPosterUrl(cachedAssets.posterUrl);
        preloadVideoUrl(cachedAssets.videoUrl);
      } else {
        setIsLoading(true);
      }
    }

    if (nextSceneId === currentSceneId) {
      setRestartToken((prev) => prev + 1);
      return;
    }

    setCurrentSceneId(nextSceneId);
  }

  function handleRestart() {
    setCurrentSceneId(firstSceneId);
    setRestartToken((prev) => prev + 1);
    setShouldAutoPlay(true);
    setIsEnded(false);
    setHasError(false);
    setCurrentTime(0);
    setDuration(0);
    setMaxUnlockedTime(0);
    setNextRouteTarget("");
    setNextRouteProgress(0);
    lastTimeUpdateRef.current = 0;
    maxUnlockedTimeRef.current = 0;
  }

  if (!currentScene) {
    return (
      <main className="fixed inset-0 z-[9999] flex min-h-[100dvh] items-center justify-center bg-black px-6 text-white">
        <section className="w-full max-w-[560px] rounded-[32px] border border-white/15 bg-black/80 p-8 text-center">
          <p className="text-[12px] font-black uppercase tracking-[0.24em] text-white/45">
            WINKADIA GAME
          </p>
          <h1 className="mt-4 text-[30px] font-black tracking-[-0.04em]">
            에피소드를 찾을 수 없습니다.
          </h1>
          <button
            type="button"
            onClick={handleExitGame}
            className="mt-8 inline-flex min-h-[52px] items-center justify-center rounded-full bg-white px-8 text-[14px] font-black text-black"
          >
            게임홈으로 돌아가기
          </button>
        </section>
      </main>
    );
  }

  const canUseVideoControls = Boolean(videoUrl && !hasError && !isLoading);
  const shouldShowChoiceOverlay = !nextRouteTarget && isEnded && currentScene.choices.length > 0;
  const shouldShowNextEpisodeOverlay = Boolean(nextRouteTarget);

  return (
    <main className="fixed inset-0 z-[9999] min-h-[100dvh] overflow-hidden bg-black text-white">
      <section className="absolute inset-0">
        {isLoading ? (
          <div className="flex h-full w-full items-center justify-center bg-black text-[15px] font-black text-white/70">
            영상 불러오는 중
          </div>
        ) : videoUrl && !hasError ? (
          <video
            ref={videoRef}
            key={`${currentScene.id}-${restartToken}`}
            src={videoUrl}
            poster={posterUrl || undefined}
            className="h-full w-full object-cover"
            playsInline
            preload="auto"
            onLoadedMetadata={handleLoadedMetadata}
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleVideoEnded}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-black px-8 text-center">
            <p className="text-[26px] font-black">영상 준비 중</p>
            <p className="mt-4 max-w-[640px] break-all text-[13px] font-semibold leading-6 text-white/50">
              {currentScene.videoPath}
            </p>
          </div>
        )}
      </section>

      <div className="pointer-events-none absolute inset-x-0 top-0 h-[120px] bg-gradient-to-b from-black/25 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[170px] bg-gradient-to-t from-black/35 via-black/10 to-transparent" />

      <header className="absolute left-0 right-0 top-0 z-20 flex items-start justify-between gap-4 px-5 py-5 sm:px-8 sm:py-7">
        <button
          type="button"
          onClick={handleExitGame}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/18 bg-black/45 px-4 text-[13px] font-black text-white/88 transition hover:bg-white hover:text-black"
        >
          <ArrowLeft size={16} />
          나가기
        </button>

        <div className="pointer-events-none hidden rounded-full border border-white/14 bg-black/36 px-5 py-3 text-center sm:block">
          <p className="text-[10px] font-black uppercase tracking-[0.28em] text-white/50">
            WINKADIA ORIGINAL
          </p>
          <p className="mt-1 text-[13px] font-black text-white/92">
            {episode.title} · Scene {sceneProgress.current} / {sceneProgress.total}
          </p>
        </div>

        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/18 bg-black/45 px-4 text-[13px] font-black text-white/88 transition hover:bg-white hover:text-black"
        >
          <RotateCcw size={15} />
          처음부터
        </button>
      </header>

      <div className="pointer-events-none absolute left-1/2 top-[82px] z-20 w-[calc(100%-40px)] -translate-x-1/2 rounded-full border border-white/12 bg-black/36 px-4 py-2 text-center sm:hidden">
        <p className="truncate text-[11px] font-black text-white/80">
          {episode.title} · Scene {sceneProgress.current} / {sceneProgress.total}
        </p>
      </div>

      {!isLoading && videoUrl && !hasError && !isEnded && (
        <button
          type="button"
          onClick={handleTogglePlay}
          className={
            isPlaying
              ? "absolute left-1/2 top-1/2 z-20 flex h-[72px] w-[72px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/14 bg-black/15 text-white/0 opacity-0 transition hover:bg-black/45 hover:text-white hover:opacity-100"
              : "absolute left-1/2 top-1/2 z-20 flex h-[84px] w-[84px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/22 bg-black/45 text-white transition hover:scale-105 hover:bg-white hover:text-black"
          }
          aria-label={isPlaying ? "영상 일시정지" : "영상 재생"}
        >
          {isPlaying ? <Pause size={30} /> : <Play size={34} className="ml-1" />}
        </button>
      )}

      {shouldShowChoiceOverlay && (
        <section className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-5 sm:px-8">
          <div className="pointer-events-auto mx-auto w-full max-w-[960px] rounded-[32px] border border-white/14 bg-black/72 p-5 sm:p-7">
            <div className="mb-5 text-center">
              <p className="text-[11px] font-black uppercase tracking-[0.28em] text-white/45">
                Make Your Choice
              </p>

              <h1 className="mt-3 break-keep text-center text-[26px] font-black leading-[1.2] tracking-[-0.04em] text-white sm:text-[36px]">
                {currentScene.title}
              </h1>

              {currentScene.desc && (
                <p className="mx-auto mt-3 max-w-[720px] break-keep text-center text-[13px] font-semibold leading-6 text-white/62 sm:text-[14px]">
                  {currentScene.desc}
                </p>
              )}
            </div>

            <div className="mx-auto grid w-full max-w-[920px] gap-3 sm:gap-4">
              {currentScene.choices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => handleChoice(choice.nextSceneId, choice.href)}
                  className="group w-full rounded-[24px] border border-white/14 bg-white/10 px-5 py-5 text-center transition hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-black sm:px-7"
                >
                  <span className="block break-keep text-center text-[16px] font-black leading-[1.35] text-white transition group-hover:text-black sm:text-[18px]">
                    {choice.label}
                  </span>

                  {choice.desc && (
                    <span className="mt-2 block break-keep text-center text-[12px] font-semibold leading-5 text-white/56 transition group-hover:text-black/58 sm:text-[13px]">
                      {choice.desc}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {shouldShowNextEpisodeOverlay && (
        <section className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-5 sm:px-8">
          <div className="pointer-events-auto mx-auto w-full max-w-[620px] rounded-[32px] border border-white/14 bg-black/74 p-6 text-center sm:p-8">
            <p className="text-[11px] font-black uppercase tracking-[0.28em] text-white/45">
              Next Episode
            </p>

            <h1 className="mt-3 break-keep text-[28px] font-black leading-[1.2] tracking-[-0.04em] text-white sm:text-[40px]">
              다음 화 보기
            </h1>

            <p className="mx-auto mt-3 max-w-[420px] break-keep text-[13px] font-semibold leading-6 text-white/58 sm:text-[14px]">
              6초 뒤 자동으로 다음 화가 시작됩니다.
            </p>

            <button
              type="button"
              onClick={handleGoToNextEpisode}
              className="mt-7 inline-flex min-h-[54px] w-full max-w-[320px] items-center justify-center rounded-full bg-white px-7 text-[14px] font-black text-black transition hover:scale-[1.02]"
            >
              다음 화 보기
            </button>

            <div className="mx-auto mt-5 h-[8px] w-full max-w-[320px] overflow-hidden rounded-full bg-white/14">
              <span
                className="block h-full rounded-full bg-white"
                style={{ width: `${nextRouteProgress * 100}%` }}
              />
            </div>
          </div>
        </section>
      )}

      <footer className="absolute inset-x-0 bottom-0 z-40">
        <div className="px-4 pb-5 sm:px-8 sm:pb-6">
          <div className="mb-3 flex flex-col gap-3 rounded-[24px] border border-white/10 bg-black/52 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="min-w-0">
              <p className="truncate text-[12px] font-black text-white/78">
                {currentScene.title}
              </p>
              <p className="mt-1 text-[11px] font-bold text-white/42">
                {formatVideoTime(currentTime)} / {formatVideoTime(duration)}
              </p>
            </div>

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={!canUseVideoControls}
                onClick={() => handleSeekBy(-5)}
                className="inline-flex h-10 min-w-[58px] items-center justify-center rounded-full border border-white/12 bg-white/10 px-3 text-[12px] font-black text-white/80 transition hover:bg-white hover:text-black disabled:cursor-default disabled:opacity-35 disabled:hover:bg-white/10 disabled:hover:text-white/80"
              >
                -5s
              </button>

              <button
                type="button"
                disabled={!canUseVideoControls}
                onClick={handleTogglePlay}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-black transition hover:scale-105 disabled:cursor-default disabled:opacity-35 disabled:hover:scale-100"
                aria-label={isPlaying ? "영상 일시정지" : "영상 재생"}
              >
                {isPlaying ? <Pause size={18} /> : <Play size={20} className="ml-0.5" />}
              </button>

              <button
                type="button"
                disabled={!canUseVideoControls}
                onClick={() => handleSeekBy(5)}
                className="inline-flex h-10 min-w-[58px] items-center justify-center rounded-full border border-white/12 bg-white/10 px-3 text-[12px] font-black text-white/80 transition hover:bg-white hover:text-black disabled:cursor-default disabled:opacity-35 disabled:hover:bg-white/10 disabled:hover:text-white/80"
              >
                +5s
              </button>
            </div>

            <div className="flex items-center justify-center gap-2 sm:justify-end">
              <button
                type="button"
                disabled={!canUseVideoControls}
                onClick={handleCyclePlaybackRate}
                className="inline-flex h-10 min-w-[72px] items-center justify-center rounded-full border border-white/12 bg-white/10 px-4 text-[12px] font-black text-white/80 transition hover:bg-white hover:text-black disabled:cursor-default disabled:opacity-35 disabled:hover:bg-white/10 disabled:hover:text-white/80"
              >
                {playbackRate}x
              </button>

              <span className="hidden text-[11px] font-bold text-white/38 sm:inline">
                본 구간까지만 이동 가능
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={!canUseVideoControls || duration <= 0}
          onClick={handleTimelineClick}
          className="group relative block h-[10px] w-full overflow-hidden bg-white/12 disabled:cursor-default"
          aria-label="이미 본 구간 안에서 영상 위치 이동"
        >
          <span
            className="absolute inset-y-0 left-0 bg-white/28"
            style={{ width: `${unlockedPercent}%` }}
          />

          <span
            className="absolute inset-y-0 left-0 bg-white"
            style={{ width: `${progressPercent}%` }}
          />

          <span
            className="absolute top-1/2 h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/70 bg-white opacity-0 transition group-hover:opacity-100"
            style={{ left: `${progressPercent}%` }}
          />
        </button>
      </footer>
    </main>
  );
}
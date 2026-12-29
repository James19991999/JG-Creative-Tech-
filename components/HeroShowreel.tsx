"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Full-bleed hero video: the 20-second JG Creative Tech ad.
 *
 * Drop-in replacement for <HeroVideo />. Same framing (absolute, fills
 * the hero section) and the same load-bearing dark scrim behind the
 * overlaid headline.
 *
 * - Tall screens (phones, tablets held upright): the vertical 9:16 cut.
 * - Wide screens (laptops, desktops, landscape tablets): the 16:9 cut.
 * - Quality (480p / 720p / 1080p) follows the section size and pixel
 *   density, and drops to 480p on Save-Data or 2G/3G connections.
 * - WebM first (smaller), MP4 fallback (Safari / iPhone).
 * - Respects prefers-reduced-motion: stays on the poster until the
 *   person presses play. The footage has no audio track.
 *
 * Browsers ignore the `media` attribute on <source> inside <video>, so
 * the cut is chosen in JS and re-chosen when the screen changes shape.
 */

type Cut = "portrait" | "landscape";
type Quality = 480 | 720 | 1080;

const BASE = "/videos/jg-showreel";
const QUALITIES: Record<Cut, Quality[]> = {
  portrait: [480, 720],
  landscape: [480, 720, 1080],
};

function pickQuality(cut: Cut, w: number, h: number): Quality {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  const slow =
    nav.connection?.saveData === true ||
    /(^|-)2g$|3g/.test(nav.connection?.effectiveType ?? "");
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  // Portrait files are named by width, landscape files by height.
  // object-cover scales the video up to fill, so use the larger need.
  const need =
    cut === "portrait"
      ? Math.max(w, (h * 9) / 16) * dpr
      : Math.max(h, (w * 9) / 16) * dpr;
  const wanted: Quality = slow ? 480 : need <= 600 ? 480 : need <= 900 ? 720 : 1080;
  const list = QUALITIES[cut];
  return list.includes(wanted) ? wanted : list[list.length - 1];
}

export function HeroShowreel() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cut, setCut] = useState<Cut>("landscape");
  const [quality, setQuality] = useState<Quality>(720);
  const [isPlaying, setIsPlaying] = useState(false);
  // The still poster paints first (it is the Largest Contentful Paint). The
  // video file itself is only requested after the page has loaded, so it can
  // never compete with the page's own scripts, styles and fonts.
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const arm = () => {
      timer = setTimeout(() => setVideoReady(true), 400);
    };
    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });
    return () => {
      window.removeEventListener("load", arm);
      if (timer) clearTimeout(timer);
    };
  }, []);

  // Choose the cut and quality; choose again if the window or phone rotates.
  useEffect(() => {
    const update = () => {
      const el = wrapRef.current;
      const w = el?.clientWidth || window.innerWidth;
      const h = el?.clientHeight || window.innerHeight;
      const next: Cut = h > w ? "portrait" : "landscape";
      setCut(next);
      setQuality(pickQuality(next, w, h));
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
    };
  }, []);

  // Autoplay when visible (unless reduced motion); pause when scrolled away.
  useEffect(() => {
    const el = wrapRef.current;
    const video = videoRef.current;
    if (!el || !video) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !reduced) {
          video.muted = true;
          video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
        } else if (!entry.isIntersecting) {
          video.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [cut, quality, videoReady]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) {
      setVideoReady(true);
      return;
    }
    if (video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const stem = `${BASE}-${cut}`;

  return (
    <div ref={wrapRef} className="absolute inset-0 w-full h-full overflow-hidden group">
      {/* Still frame, chosen by CSS so the right one is in the first HTML. */}
      <picture>
        <source media="(orientation: portrait)" srcSet={`${BASE}-portrait-poster.webp`} />
        <img
          src={`${BASE}-landscape-poster.webp`}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover"
        />
      </picture>
      {videoReady && (
        <video
          // Re-mount when the cut or quality changes so the browser reloads.
          key={`${cut}-${quality}`}
          ref={videoRef}
          poster={`${stem}-poster.webp`}
          loop
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
        >
          {quality <= 720 && <source src={`${stem}-${quality}.webm`} type="video/webm" />}
          <source src={`${stem}-${quality}.mp4`} type="video/mp4" />
        </video>
      )}

      {/* Load-bearing scrim (same as before): keeps the white headline
          readable over any frame, strongest where the text sits. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/30"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/10"
      />

      {/* "In Motion" badge */}
      <div className="absolute top-24 right-6 flex items-center gap-1.5 bg-black/40 backdrop-blur px-3 py-1.5 rounded-full">
        <span className="relative flex h-2 w-2" aria-hidden="true">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-on-tertiary-container opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-on-tertiary-container" />
        </span>
        <span className="text-[10px] font-manrope font-bold tracking-widest uppercase text-white">
          In Motion
        </span>
      </div>

      {/* Play / pause. Always visible on touch screens, where there is no hover. */}
      <div className="absolute bottom-6 right-6 flex items-center gap-2 md:opacity-0 md:group-hover:opacity-100 group-focus-within:opacity-100 focus-within:opacity-100 transition-opacity duration-300">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? "Pause showcase video" : "Play showcase video"}
          className="w-9 h-9 rounded-full bg-black/50 backdrop-blur flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
        >
          <span className="material-symbols-outlined text-white text-lg" aria-hidden="true">
            {isPlaying ? "pause" : "play_arrow"}
          </span>
        </button>
      </div>
    </div>
  );
}

export default HeroShowreel;

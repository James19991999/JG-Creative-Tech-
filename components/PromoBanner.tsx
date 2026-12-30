"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The 15-second "Book a free consultation" banner.
 *
 * - The poster (the final call-to-action frame) is plain HTML, so the banner
 *   is readable before any script runs and never shifts the layout.
 * - The video is only requested once the banner is close to the viewport,
 *   plays while visible and pauses when it scrolls away.
 * - Three cuts: square on phones, 1280x400 on tablets and small laptops,
 *   1920x600 on larger screens. Save-Data / 2G-3G connections and people who
 *   prefer reduced motion keep the poster only.
 * - There is no audio track.
 */

type Cut = "square" | "medium" | "wide";

const SRC: Record<Cut, string> = {
  square: "/videos/jg-banner-720x720.mp4",
  medium: "/videos/jg-banner-1280x400.mp4",
  wide: "/videos/jg-banner-1920x600.mp4",
};

function pickCut(): Cut | null {
  if (typeof window.matchMedia !== "function") return null;
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  const slow =
    nav.connection?.saveData === true ||
    /(^|-)2g$|3g/.test(nav.connection?.effectiveType ?? "");
  if (slow || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return null;
  }
  if (window.matchMedia("(max-width: 767px)").matches) return "square";
  if (window.matchMedia("(max-width: 1279px)").matches) return "medium";
  return "wide";
}

export function PromoBanner() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cut, setCut] = useState<Cut | null>(null);
  const [near, setNear] = useState(false);

  // Decide which file to use, and re-decide if the screen changes shape.
  useEffect(() => {
    const update = () => setCut(pickCut());
    update();
    if (typeof window.matchMedia !== "function") return;
    const queries = [
      window.matchMedia("(max-width: 767px)"),
      window.matchMedia("(max-width: 1279px)"),
    ];
    queries.forEach((q) => q.addEventListener("change", update));
    return () => queries.forEach((q) => q.removeEventListener("change", update));
  }, []);

  // Start loading when the banner is near the screen; play only while visible.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || !cut || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
        const video = videoRef.current;
        if (!video) return;
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { rootMargin: "200px 0px", threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [cut, near]);

  return (
    <div
      ref={wrapRef}
      className="relative w-full overflow-hidden aspect-square md:aspect-[16/5] bg-primary"
    >
      <picture>
        <source
          media="(max-width: 767px)"
          srcSet="/videos/jg-banner-poster-square.webp"
        />
        <img
          src="/videos/jg-banner-poster-wide.webp"
          alt=""
          width={1600}
          height={500}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </picture>
      {cut && near ? (
        <video
          key={cut}
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          src={SRC[cut]}
          poster={
            cut === "square"
              ? "/videos/jg-banner-poster-square.webp"
              : "/videos/jg-banner-poster-wide.webp"
          }
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          disablePictureInPicture
        />
      ) : null}
    </div>
  );
}

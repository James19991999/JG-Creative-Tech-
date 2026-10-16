"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

/**
 * Non-critical, floating UI (cookie banner, WhatsApp button, chat, analytics)
 * loaded in a separate client chunk after hydration. None of it is needed for
 * first paint, so keeping it out of the initial bundle (and out of the SSR
 * HTML) lowers JS evaluation time and stops the cookie banner from becoming
 * the Largest Contentful Paint element.
 */
const CookieBanner = dynamic(
  () => import("@/components/CookieBanner").then((m) => m.CookieBanner),
  { ssr: false },
);
const WhatsAppButton = dynamic(
  () => import("@/components/WhatsAppButton").then((m) => m.WhatsAppButton),
  { ssr: false },
);
const ChatWidget = dynamic(
  () => import("@/components/ChatWidget").then((m) => m.ChatWidget),
  { ssr: false },
);
const Analytics = dynamic(
  () => import("@/components/Analytics").then((m) => m.Analytics),
  { ssr: false },
);

/**
 * True once the page has finished loading plus `ms`. The consent banner is
 * not needed for first paint; showing it after load keeps it from competing
 * with the hero as the Largest Contentful Paint element.
 */
function useAfterLoad(ms: number) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const arm = () => {
      timer = setTimeout(() => setReady(true), ms);
    };
    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });
    return () => {
      window.removeEventListener("load", arm);
      if (timer) clearTimeout(timer);
    };
  }, [ms]);
  return ready;
}

export function DeferredWidgets() {
  const bannerReady = useAfterLoad(4000);
  return (
    <>
      {bannerReady && <CookieBanner />}
      <WhatsAppButton />
      <ChatWidget />
      <Analytics />
    </>
  );
}

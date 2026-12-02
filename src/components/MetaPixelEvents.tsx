'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

// Meta 像素的事件（MetaPixel.tsx 載入基本程式碼後才會有 window.fbq）。
//
// 1. 換頁補送 PageView：App Router 換頁不會重新載入整頁，基本程式碼只送了第一頁。
// 2. 點報名表 → Lead：報名在 Google 表單／活動報名頁上，像素看不到「送出」，
//    所以用「點了報名連結」當作 Lead。全站用一個監聽器處理，不用每顆按鈕各自加 onClick，
//    之後新增的報名按鈕只要連到下面這些網址就會自動被記錄。
// 3. 點 IG 私訊 → Contact。

type Fbq = (...args: unknown[]) => void;

function track(...args: unknown[]) {
  const fbq = (window as unknown as { fbq?: Fbq }).fbq;
  if (typeof fbq === 'function') fbq(...args);
}

function isEnrollUrl(url: URL) {
  if (url.hostname === 'forms.gle' || url.hostname === 'sd-event.vercel.app') return true;
  return url.hostname === 'docs.google.com' && url.pathname.startsWith('/forms');
}

function isDmUrl(url: URL) {
  return url.hostname === 'ig.me';
}

export default function MetaPixelEvents() {
  const pathname = usePathname();
  const isFirstPage = useRef(true);

  useEffect(() => {
    if (isFirstPage.current) {
      isFirstPage.current = false;
      return;
    }
    track('track', 'PageView');
  }, [pathname]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target instanceof Element ? event.target : null;
      const link = target?.closest<HTMLAnchorElement>('a[href]');
      if (!link) return;

      let url: URL;
      try {
        url = new URL(link.href);
      } catch {
        return;
      }

      // 報名卡（EventCard／TrackEnrollCard）的按鈕文字只有「報名」，用卡片標題才分得出是哪一堂
      const cardTitle = link.closest('article')?.querySelector('h2, h3')?.textContent?.trim();
      const label = (cardTitle || link.textContent || '').trim().slice(0, 80);
      const params = { content_name: label, content_category: window.location.pathname };

      if (isEnrollUrl(url)) track('track', 'Lead', params);
      else if (isDmUrl(url)) track('track', 'Contact', params);
    }

    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}

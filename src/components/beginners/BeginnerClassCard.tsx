'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CalendarDays, Clock, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getVenue } from '@/data/venues';
import {
  THEMES,
  TRACKS,
  formatSessionDate,
  getLabelYear,
  getRegularDates,
  isPast,
} from '@/components/courses/schedule/data';
import { JOIN_BEFORE_CLASS, TERM_CLASSES, type BeginnerClass } from '@/data/beginners';

// 新手班卡片：上面是海報，下面是開課日／時間／地點／價格，最下面一顆購買課卡。
// 配色規則同報名頁：白底，舞種色只在 chip，CTA 用品牌色。

export default function BeginnerClassCard({ item }: { item: BeginnerClass }) {
  const theme = THEMES[item.theme];
  const venue = getVenue(item.venueSlug);
  const track = TRACKS.find((t) => t.id === item.trackId);

  // 頁面是靜態產生的，今天幾號要等掛載後才知道（理由同 EnrollBoard）；掛載前先當作還能加入。
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);

  const dates = track ? getRegularDates(track, item.startDateLabel) : [];
  const deadline = dates[JOIN_BEFORE_CLASS - 1];
  const closed =
    !!now && !!deadline && isPast(deadline.label, getLabelYear(deadline.label), now);
  const next = now ? dates.find((d) => !isPast(d.label, getLabelYear(d.label), now)) : undefined;

  return (
    <article
      id={item.id}
      className="flex scroll-mt-20 flex-col overflow-hidden rounded-lg bg-card ring-1 ring-ink-200"
    >
      <Image
        src={item.poster}
        alt={item.posterAlt}
        width={1080}
        height={1350}
        sizes="(min-width: 768px) 420px, 100vw"
        className="aspect-[4/5] w-full object-cover"
      />

      <div className="flex flex-grow flex-col gap-4 p-5">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={cn(
                'rounded-full px-2.5 py-1 text-xs font-bold text-white',
                theme.accentBg
              )}
            >
              {item.danceStyle}
            </span>
            <span className="rounded-full bg-ink-100 px-2.5 py-1 text-xs font-medium text-ink-600">
              {item.level}・零基礎
            </span>
          </div>
          <h2 className="text-xl font-bold text-heading">
            {item.danceStyle} {item.level} 新手班
          </h2>
        </div>

        <ul className="flex flex-col gap-2 text-sm text-ink-700">
          <li className="flex items-start gap-2">
            <CalendarDays aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
            <span>
              <strong className="font-semibold text-heading">{item.startDateLabel}</strong>{' '}
              開班・一期 {TERM_CLASSES} 堂
              {next && !closed && <>，下一堂 {formatSessionDate(next)}</>}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
            <span>
              {item.weekdayZh} <span className="tabular-nums">{item.time}</span>
            </span>
          </li>
          <li className="flex items-start gap-2">
            <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
            <Link
              href={`/location#${venue.slug}`}
              className="underline-offset-2 hover:underline"
            >
              {venue.district} {venue.shortName}
            </Link>
          </li>
          {/* 課卡價格不在卡片上重複：/beginners 上方的 STEP 2 卡已經寫了 */}
        </ul>

        {deadline && (
          <p className="rounded-lg bg-brand-light px-4 py-3 text-sm leading-relaxed text-ink-800">
            {closed ? (
              <>這一期已截止加入，下一期預計 {item.nextTermLabel}開班。想先開始跳，歡迎來體驗課。</>
            ) : (
              <>
                已經開班也能加入：第 {JOIN_BEFORE_CLASS} 堂（{deadline.label}）之前都可以直接報名。
              </>
            )}
          </p>
        )}

        {closed && (
          <Button asChild size="lg" className="mt-auto h-12 w-full">
            <a href="#trial">看近期體驗課</a>
          </Button>
        )}
        {!closed && track?.enrollUrl && (
          <div className="mt-auto flex flex-col items-center gap-2">
            {/* 課卡單堂就能買，不用一次買整期 —— 新手最常卡在「要先付一大筆嗎」 */}
            <p className="w-full text-sm text-ink-600">單堂就能開始，不用一次買整期。</p>
            <Button asChild size="lg" className="h-12 w-full">
              <a href={track.enrollUrl} target="_blank" rel="noopener noreferrer">
                購買 {item.danceStyle} 課卡
                <ArrowRight className="size-4" />
              </a>
            </Button>
            {/* 同一頁切到「體驗課」：用原生 <a href="#trial">，BeginnerSwitcher 聽 hashchange 切換並捲過去 */}
            <a
              href="#trial"
              className="text-link text-sm"
            >
              還不確定？先上一次體驗課
            </a>
          </div>
        )}
      </div>
    </article>
  );
}

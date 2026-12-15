'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import IGIcon from '@/components/icons/IGIcon';
import MonthOverview from './MonthOverview';
import {
  CALENDAR_LEGEND,
  SHOW_MONTH_EVENT,
  THEMES,
  isMonthOver,
  isPast,
  type MonthConfig,
  type ShowMonthDetail,
} from './data';

type Selected = { year: number; month: number; day: number };

/**
 * 某個月預設要展開哪一天：今天之後第一個有常態課（有 trackId）的日子；
 * 整個月都過了就選最後一天有課的日子。now 是 null（還沒掛載）時不選。
 */
function pickDay(config: MonthConfig, now: Date | null): Selected | null {
  if (!now) return null;
  const days = Object.entries(config.highlights)
    .filter(([, hl]) => hl.trackId)
    .map(([day]) => Number(day))
    .sort((a, b) => a - b);
  if (days.length === 0) return null;
  const upcoming = days.find((d) => !isPast(`${config.month}/${d}`, config.year, now));
  return { year: config.year, month: config.month, day: upcoming ?? days[days.length - 1] };
}

/**
 * 月曆輪播：一次看一個月，用上方的月份分頁或手指滑動切換。
 *
 * 兩個月都留在 DOM（不是只 render 當前月份），這樣兩個月的課程資訊都會進
 * SSR 出來的靜態 HTML，搜尋引擎抓得到；切換只是把 scroll 位置移過去。
 * 捲動距離的量測沿用 src/components/home/Testimonials.tsx，
 * 但這裡刻意不做自動輪播 —— 課表要停在使用者正在看的那個月。
 */
export default function MonthCarousel({ months: allMonths }: { months: MonthConfig[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  // 月曆被點選的日子（展開當天課表）。日期判斷要等掛載後才有 now，理由同下面「預設停在今天所在的月」。
  const [now, setNow] = useState<Date | null>(null);
  const [selected, setSelected] = useState<Selected | null>(null);
  useEffect(() => setNow(new Date()), []);

  // 上完的月份自動藏起來：那個月最後一堂課當天的 24:00 一過，月份分頁和月曆就不再出現（業主 2026/12/15）。
  // 預渲染的 HTML 照樣列出全部月份（build 當下的日期會過期，理由同下面「預設停在今天所在的月」），
  // 掛載後才用瀏覽器的日期濾掉。全部都上完的話（下個月還沒排進 MONTHS），留最後一個月，不讓頁面空掉。
  const months = useMemo(() => {
    if (!now) return allMonths;
    const upcoming = allMonths.filter((m) => !isMonthOver(m, now));
    return upcoming.length > 0 ? upcoming : allMonths.slice(-1);
  }, [allMonths, now]);

  // 換到另一個月時，如果目前點選的日子不在這個月，就自動選這個月接下來的第一堂
  useEffect(() => {
    const config = months[activeIndex];
    if (!config || !now) return;
    setSelected((prev) =>
      prev && prev.year === config.year && prev.month === config.month
        ? prev
        : pickDay(config, now)
    );
  }, [activeIndex, months, now]);

  // 一頁的捲動距離直接從 DOM 量（第二頁的左緣減第一頁的左緣），
  // 不假設它等於 clientWidth，之後 track 若加上內距也不會算錯。
  const getStep = () => {
    const scroller = scrollerRef.current;
    const first = scroller?.firstElementChild as HTMLElement | null;
    if (!scroller || !first) return 0;
    const second = first.nextElementSibling as HTMLElement | null;
    return second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
  };

  const syncScrollState = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const step = getStep();
    if (step <= 0) return;
    const index = Math.min(
      Math.round(scroller.scrollLeft / step),
      months.length - 1
    );
    setActiveIndex((prev) => (prev === index ? prev : index));
  }, [months.length]);

  // 捲動事件用 rAF 節流，避免每一幀都 setState
  const handleScroll = () => {
    if (frameRef.current !== null) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      syncScrollState();
    });
  };

  useEffect(() => {
    window.addEventListener('resize', syncScrollState);
    return () => {
      window.removeEventListener('resize', syncScrollState);
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, [syncScrollState]);

  // 預設停在「今天所在的那個月」。
  // 預渲染的 HTML 一律從第一個月開始（build 當下的日期會過期，不能寫進 HTML，
  // 跟 TrackCard 用 useEffect 重算「已結束」場次是同一個理由），
  // 掛載後才用瀏覽器當下日期跳過去；找不到當月（例如當月的課已上完、被藏起來）就停在第一個月。
  // 月份清單會在掛載後變短（上完的月份被濾掉），所以每次清單變了都要重新對齊，
  // 就算目標是第 0 個也要捲回去，不然會停在舊清單的位置、對到錯的月份。
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const today = new Date();
    const index = Math.max(
      months.findIndex(
        (m) => m.year === today.getFullYear() && m.month === today.getMonth() + 1
      ),
      0
    );
    scroller.scrollTo({ left: index * getStep(), behavior: 'instant' });
    setActiveIndex(index);
  }, [months]);

  const scrollToIndex = (index: number) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollTo({ left: index * getStep(), behavior: 'smooth' });
  };

  // 課表卡的場次圓點被點時：切到那個月，再把月曆捲進畫面（scroll-mt 留出導覽列的高度）
  const sectionRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const onShowMonth = (e: Event) => {
      const { year, month } = (e as CustomEvent<ShowMonthDetail>).detail;
      const index = months.findIndex((m) => m.year === year && m.month === month);
      if (index < 0) return;
      scrollerRef.current?.scrollTo({ left: index * getStep(), behavior: 'smooth' });
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    window.addEventListener(SHOW_MONTH_EVENT, onShowMonth);
    return () => window.removeEventListener(SHOW_MONTH_EVENT, onShowMonth);
  }, [months]);

  const showControls = months.length > 1;
  const activePoster = months[activeIndex]?.poster;

  return (
    <section ref={sectionRef} className="w-full scroll-mt-24">
      {/* 原本這裡有「HUSTLEHUSTLE KHS / 2026–2027 SCHEDULE」的英文抬頭（土黃色、寬字距），
          是 IG 海報的樣式，跟頁首的 SectionHeading 重複、配色也跟全站不一致，已移除。 */}

      {/* 月份分頁：把有哪幾個月直接攤開來，不用點也知道還有下個月可以看
          （之前只有兩顆箭頭，掃過去看不出來那是切換月份用的）。
          月份多到四、五個時這一列會塞不下，那時要改成可橫捲的月份列。 */}
      {showControls && (
        <div className="flex w-fit gap-1 rounded-full bg-ink-100 p-1">
          {months.map((month, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={`${month.year}-${month.month}`}
                type="button"
                onClick={() => scrollToIndex(index)}
                aria-label={`看${month.titleZh}課表`}
                aria-current={active}
                className={`cursor-pointer rounded-full px-5 py-2 text-sm transition ${
                  active
                    ? 'bg-heading font-semibold text-white'
                    : 'font-medium text-ink-500 hover:text-ink-700'
                }`}
              >
                {month.titleZh}
              </button>
            );
          })}
        </div>
      )}

      {/* 顏色圖例＋IG 課表海報，放在月曆「上方」（業主 2026/11/19）：
          手機一進來就要先知道顏色代表什麼，海報連結也不用滑到最底才找得到。
          圖例固定三色、不隨月份變：藍＝Zouk、藕＝Hustle、青＝Event（客座 Workshop 等）。 */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-700">
          {CALENDAR_LEGEND.map((item) => (
            <li key={item.theme} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className={`size-3 rounded-full ${THEMES[item.theme].legendDot}`}
              />
              <span>
                <span className="sr-only">{item.colorName}＝</span>
                {item.label}
              </span>
            </li>
          ))}
        </ul>
        {activePoster && (
          <a
            href={activePoster.src}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-sm font-semibold text-heading ring-1 ring-ink-200 transition hover:ring-brand"
          >
            <IGIcon className="size-4" />
            {months[activeIndex]?.titleZh} IG 課表
          </a>
        )}
      </div>

      {/* 一頁一個月：原生 scroll-snap，手機用手指滑、桌機用月份分頁或觸控板。
          slide 寬度剛好等於捲動容器寬度，所以畫在元素框「外面」的外框會被 overflow 裁掉 ——
          月曆卡片因此用 ring-inset（見 MonthOverview），把外框畫進框內。
          這裡不留左右內距，否則內距那一段會透出隔壁月份的內容。 */}
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="mt-3 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {months.map((month) => (
          <div
            key={`${month.year}-${month.month}`}
            // relative：MonthOverview 手機上把月份標題設成 sr-only（absolute 定位），
            // 沒有定位容器的話，隔壁月份的標題會跑出輪播、把整頁撐出橫向捲軸。
            className="relative w-full shrink-0 snap-start"
          >
            <MonthOverview
              config={month}
              now={now}
              selectedDay={
                selected && selected.year === month.year && selected.month === month.month
                  ? selected.day
                  : null
              }
              onSelectDay={(day) => setSelected({ year: month.year, month: month.month, day })}
            />
          </div>
        ))}
      </div>

    </section>
  );
}

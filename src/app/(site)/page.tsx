import type { Metadata } from 'next';
import Hero from '@/components/home/Hero';
import DanceStyles from '@/components/home/DanceStyles';
import WhoWeAre from '@/components/home/WhoWeAre';
import Testimonials from '@/components/home/Testimonials';
import FAQ from '@/components/home/FAQ';
import FirstClass from '@/components/home/FirstClass';
import BottomCta from '@/components/home/BottomCta';
import MobileEnrollBar from '@/components/home/MobileEnrollBar';
import BeginnerPath from '@/components/BeginnerPath';
import JsonLd from '@/components/JsonLd';
import { getPublishedTestimonials } from '@/data/testimonials';
import { getPublishedFaqs } from '@/data/faq';
import { HERO_MEDIA } from '@/data/site';
import { SITE_NAME_SERP } from '@/constants/site';
import { faqPageJsonLd, websiteJsonLd } from '@/lib/jsonLd';

const HOME_DESCRIPTION =
  '高雄教 Hustle 與 Brazilian Zouk 的社交舞・雙人舞教室。週四晚上在左營區、週五晚上在三民區開課，單堂 $450、4 堂 $1700、8 堂 $3200，零基礎歡迎、不需舞伴即可報名。';

// <title> 在中文約 30 全形字就會被 Google 截斷，所以只留搜尋量最高的幾個詞：
// 高雄社交舞 / 高雄雙人舞 / 舞蹈教室 / Hustle / Zouk / 品牌名。
// 「社交舞」與「雙人舞」Google 不會當成同義詞，兩個都要出現在 title 才搜得到。
// og:title 用同一句，避免分享卡片與搜尋結果顯示不同標題。
const HOME_TITLE = '高雄社交舞・雙人舞教室｜Hustle・Zouk｜HustleHustle KHS';

export const metadata: Metadata = {
  // 用 absolute 避開 layout 的 "%s | HustleHustle KHS" template，否則品牌名會出現兩次
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    // 頁面層級的 openGraph 會整個蓋掉 layout 的，siteName 要在這裡重給
    siteName: SITE_NAME_SERP,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: '/',
  },
};

export default function Home() {
  const testimonialsData = getPublishedTestimonials().map((t) => ({
    id: t.id,
    name: t.name,
    title: t.title,
    image: t.imageUrl,
    danceStyle: t.danceStyle,
    quote: t.quote,
    content: t.content,
  }));

  const faqs = getPublishedFaqs();
  const faqsData = faqs.map((f) => ({
    id: f.id,
    question: f.question,
    answer: f.answer,
    defaultOpen: f.defaultOpen,
  }));

  return (
    <>
      <JsonLd data={websiteJsonLd()} />
      <JsonLd data={faqPageJsonLd(faqs)} />
      {/* 順序照第一次來的人往下滑時心裡的問題排：
          這是什麼 → 這兩種舞是什麼 → 第一堂課會怎樣 → 上過的人怎麼說 → 誰在教 → 細節問題 → 報名 */}
      <Hero media={HERO_MEDIA} />
      {/* 體驗課 vs 新手班：第一次來的人最容易搞混的地方，緊接在首圖後面講清楚 */}
      <BeginnerPath />
      <DanceStyles />
      <FirstClass />
      <Testimonials testimonials={testimonialsData} />
      <WhoWeAre />
      <FAQ faqs={faqsData} />
      <BottomCta />
      <MobileEnrollBar />
    </>
  );
}

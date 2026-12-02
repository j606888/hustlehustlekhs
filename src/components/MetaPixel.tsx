import Script from 'next/script';
import MetaPixelEvents from '@/components/MetaPixelEvents';

// Meta 像素（事件管理工具 → 資料集「Hustlehustlekhs 官網」）。
// 用途：讓 IG／FB 廣告知道誰看過官網、誰點了報名表，之後廣告才能用「潛在顧客」目標最佳化，
// 也能把「看過官網的人」做成再行銷受眾。
// 只在 Vercel 的 Production 部署載入（VERCEL_ENV 由 Vercel 自動提供），
// 本機開發與 Preview 部署不會把自己的瀏覽混進廣告數據。
// 要換資料集時，在 Vercel 設 NEXT_PUBLIC_META_PIXEL_ID 覆蓋預設值即可。
// 不傳任何個資（姓名、電話、Email）：報名表在 Google 表單上，像素只知道「點了報名」，不知道有沒有送出。
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || '2265289274015347';
const ENABLED = process.env.VERCEL_ENV === 'production';

export default function MetaPixel() {
  if (!ENABLED || !/^\d+$/.test(PIXEL_ID)) return null;

  return (
    <>
      <Script id="meta-pixel" strategy="afterInteractive">
        {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${PIXEL_ID}');
fbq('track','PageView');`}
      </Script>
      <MetaPixelEvents />
    </>
  );
}

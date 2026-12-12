import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import SectionHeading from '@/components/SectionHeading';

// 首頁的舞種介紹。除了給第一次來的人看，也是首頁唯一一段自然帶到
// 「高雄／社交舞／雙人舞／舞蹈教室」的內文 —— Google 的 AI 摘要會從這種
// 「X 是什麼」的段落抓句子。
//
// 兩張舞風卡是照片連結：照片上寫舞種名，整張卡點下去到風格介紹頁的對應段落
// （示範影片在那一頁）。上課時間與「適合誰」留在首頁卡片上，不點也看得到。
// 照片放在 public/images/styles/，換照片時檔名不變就好。
const DANCES = [
  {
    id: 'hustle',
    name: 'Hustle',
    prefix: undefined,
    when: '新手班 週四 20:30',
    fit: '當音響放起流行歌與 Disco，腳步就自然跟著旋律輕快踩踏。適合想在下班後輕鬆流汗、享受明快節奏與歡樂互動的你。',
    // 原檔 素材/網站照片精選/DSC09802.JPG，輸出成 2000px 寬
    photo: '/images/styles/hustle-laugh.jpg',
    photoAlt: '學員在課堂上跳 Hustle',
    // 照片是橫的、卡片是正方形：兩個人在畫面中間偏左，往左偏一點臉才都在框裡
    photoPosition: '45% center',
    photoZoom: 1,
    // 這張是白衣、藍布幕的亮照片，旁邊的 Zouk 是暖色暗照片。多壓一層暗色＋下半部漸層，
    // 兩張卡的明暗才一致，白字也讀得到。
    // 業主覺得 55/30/20 太暗，調淡成只在下半部壓暗（給白字），上半部的臉維持原本亮度。
    overlay: 'bg-gradient-to-t from-black/35 via-black/10 to-black/0',
  },
  {
    id: 'zouk',
    name: 'Zouk',
    prefix: 'Brazilian',
    when: '新手班 週五 19:30',
    fit: '在 R&B 的慢節奏中放慢呼吸，感受雙人牽引的浪漫流動。不需要言語對話，適合想卸下整天疲憊、重新感受肢體連結的你。',
    // 換照片時請用新檔名：同檔名換圖，瀏覽器和圖片快取可能還在給舊圖（之前就卡過一次灰底）
    // 原檔 素材/網站照片精選/DSC09528.JPG，輸出成 2000px 寬
    photo: '/images/styles/zouk-embrace.jpg',
    photoAlt: '學員在課堂上跳 Brazilian Zouk',
    photoPosition: '55% center',
    // 照片高度已經填滿正方形，沒辦法單純往上移；改成以底部為基準放大，把臉往上推。
    // 放太大男生的臉會被切掉，所以只放大 1.15，另外把字放在卡片下半部。
    photoZoom: 1.15,
    overlay: undefined,
  },
];

const DanceStyles = () => {
  return (
    <section className="py-8 md:py-16">
      <div className="max-w-5xl px-5 mx-auto">
        <SectionHeading
          eyebrow="高雄社交舞・雙人舞"
          title="社交舞是什麼樣的舞蹈？"
          className="mb-6"
        />
        {/* 超過兩行的中文段落在手機上靠左排：置中會讓每行左右都參差不齊、很難讀。桌機行數少才置中。 */}
        <div className="mx-auto mb-8 flex max-w-2xl flex-col gap-2 text-base leading-relaxed text-ink-700 md:text-center">
          <p>社交舞是兩個人一組、透過引導與回應即興的舞蹈，換一首歌、換一個舞伴，跳出來都不一樣。</p>
          <p>
            我們主要教 Hustle 與 Brazilian Zouk 這兩種舞蹈，都從零基礎開始，不需要舞伴，一個人也能來跳舞。
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {DANCES.map((dance) => (
            <Link
              key={dance.id}
              href={`/courses?tab=introduction#${dance.id}`}
              className="group flex flex-col gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-ink-100">
                {/* 外層負責「把臉往上推」的固定放大，內層 Image 負責滑鼠移上去的放大效果，
                    兩個 transform 分開才不會互相覆蓋。 */}
                <div
                  className="absolute inset-0"
                  style={{
                    transform: `scale(${dance.photoZoom})`,
                    transformOrigin: `${dance.photoPosition.split(' ')[0]} 100%`,
                  }}
                >
                  <Image
                    src={dance.photo}
                    alt={dance.photoAlt}
                    fill
                    sizes="(min-width: 768px) 576px, 120vw"
                    style={{ objectPosition: dance.photoPosition }}
                    className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                  />
                </div>
                {/* 只壓一層很淡的暗色（業主要照片透出來），白字靠文字陰影撐住可讀性 */}
                <div className="absolute inset-0 bg-black/15 transition-colors group-hover:bg-black/5" />
                {/* 個別照片太亮時的額外遮罩（見 DANCES 的 overlay），讓兩張卡明暗一致 */}
                {dance.overlay && <div className={`absolute inset-0 ${dance.overlay}`} />}
                {/* 字放在卡片下半部（不是正中間），才不會蓋到照片裡的臉 */}
                <div
                  className="absolute inset-0 flex flex-col items-center justify-end pb-[24%] text-center leading-none text-white"
                  style={{ textShadow: '0 2px 16px rgba(0, 0, 0, 0.45)' }}
                >
                  {dance.prefix && (
                    <span className="mb-2 text-base font-medium tracking-[0.3em] md:text-lg">
                      {dance.prefix.toUpperCase()}
                    </span>
                  )}
                  {/* 跟導覽列 wordmark 同一套字（Montserrat 全大寫加字距） */}
                  <span className="text-5xl font-semibold tracking-[0.12em] md:text-6xl">
                    {dance.name.toUpperCase()}
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-1 px-1">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-lg font-bold text-ink-900">
                    {dance.prefix ? `${dance.prefix} ${dance.name}` : dance.name}
                  </h3>
                  <span className="text-sm font-semibold text-ink-700">{dance.when}</span>
                </div>
                <p className="text-sm leading-relaxed text-ink-700">
                  {dance.fit}
                </p>
                <span className="mt-1 self-start text-link text-sm">
                  看舞風介紹
                  <ArrowRight aria-hidden className="size-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
        {/* 第一次來的人常卡在「該選哪一個」，直接給一個選法 */}
        <p className="mt-8 rounded-lg bg-section px-5 py-4 text-center text-base text-ink-700 text-balance">
          <strong className="font-semibold text-ink-900">不知道選哪個？</strong>
          兩種都從零開始教，選你比較有感覺的音樂就好；兩種都想試，兩堂體驗課都來也可以。
        </p>
      </div>
    </section>
  );
};

export default DanceStyles;

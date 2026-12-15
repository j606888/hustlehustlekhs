import { LINKS } from '@/constants/links';
import { TRACKS } from '@/components/courses/schedule/data';

const trialPrice = TRACKS[0]?.trial.priceNote ?? '';

// 常見問題的單一資料來源。顯示在首頁最下方，同時產生 FAQPage 結構化資料。
//
// answer 是 Markdown：可以用 [文字](/連結) 做站內連結、空一行分段。
// published: false 的問題不會顯示。
// defaultOpen: true 的問題在首頁一打開就是展開的 —— 留給第一次來的人最在意的幾題
// （沒經驗、沒舞伴、下班來、多少錢），不用一題一題點開才看得到。

export interface Faq {
  id: string; // React key 用的穩定字串
  question: string;
  answer: string; // Markdown
  sortOrder: number;
  published: boolean;
  defaultOpen?: boolean;
}

export const FAQS: Faq[] = [
  {
    id: 'no-experience',
    question: '沒有舞蹈經驗可以嗎？',
    answer: '可以！我們的課程從零開始教，不需要任何舞蹈基礎。大部分學員第一次來，也都是完全沒跳過舞。',
    sortOrder: 1,
    published: true,
    defaultOpen: true,
  },
  {
    id: 'no-partner',
    question: '沒有舞伴可以嗎？',
    answer:
      '可以的！上課時老師會帶大家輪流換舞伴，每個人都會跟不同的人練習，不用自己找舞伴，一個人來也不尷尬。',
    sortOrder: 2,
    published: true,
    defaultOpen: true,
  },
  {
    id: 'office-workers',
    question: '上班族只是下班想動一動適合嗎？',
    answer:
      '非常適合！課程都在平日晚上：Hustle 新手班週四 20:30、Zouk 新手班週五 19:30，體驗課都是 19:30 開始，下班直接來就好。很多學員也是從「想動一動」開始，結果一跳就停不下來。',
    sortOrder: 3,
    published: true,
    defaultOpen: true,
  },
  {
    // 價格要跟 schedule/data.ts 的 priceSummary、PRICE_PLANS 一致，改價時兩邊一起改。
    id: 'course-fee',
    question: '課程費用怎麼算？',
    answer: `常態課是課卡制：**單堂 $450、4 堂 $1700、8 堂 $3200**，課卡沒有使用期限。體驗課是**${trialPrice}**，早鳥價到活動前一天 23:59 為止。完整方案請看[課程費用](${LINKS.PRICING})。`,
    sortOrder: 4,
    published: true,
    defaultOpen: true,
  },
  {
    // 說法要跟 src/components/BeginnerPath.tsx 一致（業主確認：先體驗課、再新手班）
    id: 'trial-vs-beginner',
    question: '體驗課和新手班差在哪？',
    answer: `**體驗課**是只來一次的入門課，課後接 Party，適合想先感受看看的人。**零基礎新手班**一期 6 堂，從基本步一步步往上教，第 3 堂之前都可以加入，上完一期基本上都能完整即興跳完一首歌。想先瞭解的話建議先[報名體驗課](${LINKS.TRIAL_SIGNUP})，或是參加單堂[新手班](${LINKS.BEGINNERS}#level1)課程，喜歡再買多堂優惠的課卡。`,
    sortOrder: 4.5,
    published: true,
    defaultOpen: true,
  },
  {
    id: 'vs-ballroom',
    question: '社交舞和國標差在哪？',
    answer:
      '國標多以固定套路和比賽為主；我們教的 Hustle 跟 Zouk 是即興的雙人社交舞，不用背舞碼，學會基本動作就能在舞會上跟不同舞伴自由跳舞。',
    sortOrder: 5,
    published: true,
  },
  {
    id: 'experienced',
    question: '跳過其他社交舞，可以直接上進階班嗎？',
    answer:
      '我們建議沒上過 Zouk / Hustle 的人都先從新手班開始，把基礎打好之後再升上進階班，學習起來會更輕鬆。',
    sortOrder: 6,
    published: true,
  },
  {
    id: 'practice-party',
    question: '除了上課，有地方練習或跳舞嗎？',
    answer:
      '有！週四有 Hustle 課後練習（21:30–22:00），週五有 Zouk 課後練習（22:00–23:00）。體驗課當天上完課會接著辦 Party，實際場次以 Instagram 公告為準。',
    sortOrder: 7,
    published: true,
  },
  {
    // 兩個舞風各自連到風格介紹頁的對應區塊（Introduction.tsx 的 DANCE_STYLES id）。
    id: 'dance-styles',
    question: '我們有教什麼舞風？',
    answer:
      '我們有教 [Hustle](/courses?tab=introduction#hustle) 跟 [Brazilian Zouk](/courses?tab=introduction#zouk)，想了解更多可以看[課表選課](/courses?tab=introduction)裡的風格介紹。',
    sortOrder: 8,
    published: true,
  },
  {
    id: 'how-to-join',
    question: '要怎麼報名？',
    answer:
      `到[課程報名](${LINKS.ENROLL})頁面，第一次來建議從[體驗課](${LINKS.TRIAL_SIGNUP})開始：填表單、完成繳費，再私訊我們的 IG，收到回覆就報名成功。因為場地大小有限，每堂課都有名額限制，建議先報名預約。體驗課、常態課卡與客座 Workshop 的報名連結都在那一頁；不確定該選哪一種，也可以直接 [Instagram 私訊我們](${LINKS.INSTAGRAM_DM})。`,
    sortOrder: 9,
    published: true,
  },
];

export function getPublishedFaqs(): Faq[] {
  return FAQS.filter((f) => f.published).sort((a, b) => a.sortOrder - b.sortOrder);
}

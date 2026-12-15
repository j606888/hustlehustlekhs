import { LINKS } from '@/constants/links';

// 體驗課的報名步驟。報名頁與新手入門頁共用，說法要跟 Google 表單、faq.ts 的 how-to-join 一致：
// 只填表單不算報名成功，要繳費＋私訊並收到回覆。
export default function TrialSignupSteps() {
  return (
    <div className="flex flex-col gap-1 rounded-lg bg-ink-50 px-4 py-3 text-sm leading-relaxed text-ink-700">
      <p>
        <strong className="font-semibold text-heading">報名步驟：</strong>
        填表單 → 繳費 →{' '}
        <a
          href={LINKS.INSTAGRAM_DM}
          target="_blank"
          rel="noopener noreferrer"
          className="text-link"
        >
          私訊 IG
        </a>
        ，收到我們回覆就報名成功。
      </p>
      <p>早鳥價到活動前一天 23:59 為止。</p>
    </div>
  );
}

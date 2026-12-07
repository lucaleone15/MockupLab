import { useEffect } from 'react';
import { useLang, useT, type I18nKey } from '@/i18n';
import { SiteHeader } from '@/shell/SiteHeader';
import { cx } from '@/ui/primitives';
import { RELEASES, type Tag } from './changelog';
import { Credit } from './Credit';
import { OpenStudio } from './Home';

/*
 * What's new (/nouveautes, /en/whats-new): every release that changed something
 * people can see, newest first (src/home/changelog.ts). Prerendered like the
 * about page.
 */

const TAG_STYLE: Record<Tag, string> = {
  new: 'border-brand/45 text-brand',
  improved: 'border-white/18 text-white/70',
  fixed: 'border-amber-300/35 text-amber-200/85',
};

export function News() {
  const { t } = useT();
  const lang = useLang((s) => s.lang);
  const title = t('news.meta.title');
  useEffect(() => {
    const before = document.title;
    document.title = title;
    return () => {
      document.title = before;
    };
  }, [title]);
  // UTC: the day is the same on the server, in the browser and in every time zone
  const day = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'fr-CH', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  return (
    <div data-testid="news" data-theme="dark" className="scroll-thin h-full overflow-y-auto overflow-x-hidden bg-black text-white">
      <SiteHeader />

      <main className="studio-grain studio-night relative">
        <section className="mx-auto max-w-[980px] px-6 pb-14 pt-32 sm:pt-40">
          <p className="text-[14px] font-semibold uppercase tracking-[0.12em] text-white/50">{t('news.eyebrow')}</p>
          <h1 className="font-display mt-5 max-w-[820px] text-balance text-[clamp(38px,6.5vw,76px)] font-extrabold leading-[1.0]">{t('news.title')}</h1>
          <p className="mt-6 max-w-[680px] text-pretty text-[19px] leading-[1.55] text-white/70">{t('news.lead')}</p>
        </section>

        <section className="mx-auto max-w-[980px] px-6 pb-8">
          <ol className="border-t border-white/12">
            {RELEASES.map((r, i) => (
              <li key={r.date} data-testid="release" className="grid gap-4 border-b border-white/12 py-10 md:grid-cols-[200px_1fr] md:gap-10">
                <div className="md:sticky md:top-24 md:self-start">
                  <time dateTime={r.date} className="font-display text-[15px] font-bold tabular-nums text-white/85">
                    {day.format(new Date(r.date))}
                  </time>
                  {i === 0 && (
                    <p className="mt-2 inline-flex rounded-full bg-brand-solid px-2.5 py-0.5 text-[12px] font-semibold text-white">{t('news.latest')}</p>
                  )}
                </div>
                <div>
                  <h2 className="font-display text-[clamp(22px,2.6vw,30px)] font-extrabold leading-[1.12]">{r.title[lang]}</h2>
                  <ul className="mt-6 flex flex-col gap-3.5">
                    {r.items.map((item) => (
                      <li key={item.en} className="grid grid-cols-[92px_1fr] items-baseline gap-3 max-sm:grid-cols-1 max-sm:gap-1.5">
                        <span className={cx('justify-self-start rounded-full border px-2.5 py-0.5 text-[12px] font-semibold', TAG_STYLE[item.tag])}>
                          {t(`news.tag.${item.tag}` as I18nKey)}
                        </span>
                        <span className="text-pretty text-[16.5px] leading-[1.55] text-white/72">{item[lang]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto flex max-w-[980px] flex-col items-center px-6 pb-16 pt-20 text-center">
          <h2 className="font-display text-balance text-[clamp(30px,5vw,52px)] font-extrabold leading-[1.04]">{t('news.cta.title')}</h2>
          <p className="mt-4 max-w-[560px] text-pretty text-[18px] leading-[1.55] text-white/70">{t('news.cta.body')}</p>
          <div className="mt-8">
            <OpenStudio size="md" />
          </div>
          <Credit />
        </section>
      </main>
    </div>
  );
}

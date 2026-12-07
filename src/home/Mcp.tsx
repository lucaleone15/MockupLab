import { useEffect, useState } from 'react';
import { Check, CodeXml, Copy, ImageIcon, LayoutGrid, Package, ShieldCheck, Sparkles } from 'lucide-react';
import { useLang, useT, type I18nKey } from '@/i18n';
import { SiteHeader } from '@/shell/SiteHeader';
import { Credit, GITHUB } from './Credit';
import { OpenStudio } from './Home';

/*
 * The MCP page (/mcp, /en/mcp): what the MockupLab MCP server is, how to install
 * it in Claude Code, Claude Desktop and other clients, and what to ask.
 * Prerendered like the about page.
 */

const BASE = import.meta.env.BASE_URL;
const NPM = 'https://www.npmjs.com/package/mockuplab-mcp';
const DOCS = `${GITHUB}/tree/main/mcp#readme`;

const CLAUDE_CODE = 'claude mcp add mockuplab -- npx -y mockuplab-mcp';
const DESKTOP = `{
  "mcpServers": {
    "mockuplab": {
      "command": "npx",
      "args": ["-y", "mockuplab-mcp"]
    }
  }
}`;
const OTHER = 'npx -y mockuplab-mcp';

const INSTALL: { key: string; code: string }[] = [
  { key: 'code', code: CLAUDE_CODE },
  { key: 'desktop', code: DESKTOP },
  { key: 'other', code: OTHER },
];
const ASKS = ['1', '2', '3', '4'] as const;
const TOOLS: [string, string, typeof ImageIcon][] = [
  ['render_mockup', 'render', ImageIcon],
  ['list_devices', 'devices', Package],
  ['list_scenes', 'scenes', LayoutGrid],
];

const h2 = 'font-display text-[clamp(26px,3.6vw,38px)] font-extrabold leading-[1.08]';
const pill = 'inline-flex h-11 items-center gap-2 rounded-full border border-white/15 px-5 text-[15px] font-medium text-white/85 transition-colors hover:border-white/30 hover:text-white';

/** A command or config to paste, with a copy button. */
function Code({ code }: { code: string }) {
  const { t } = useT();
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-4 flex items-start rounded-2xl border border-white/12 bg-white/[0.04]">
      <pre className="scroll-thin min-w-0 flex-1 overflow-x-auto p-4 font-mono text-[14px] leading-[1.6] text-white/85">
        <code>{code}</code>
      </pre>
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard?.writeText(code).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          });
        }}
        aria-label={copied ? t('mcp.copied') : t('mcp.copy')}
        className="m-2.5 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3 text-[12.5px] font-medium text-white/75 transition-colors hover:border-white/30 hover:text-white"
      >
        {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
        <span className="max-sm:hidden">{copied ? t('mcp.copied') : t('mcp.copy')}</span>
      </button>
    </div>
  );
}

export function Mcp() {
  const { t } = useT();
  const lang = useLang((s) => s.lang);
  const [open, close] = lang === 'fr' ? ['« ', ' »'] : ['“', '”'];
  const title = t('mcp.meta.title');
  useEffect(() => {
    const before = document.title;
    document.title = title;
    return () => {
      document.title = before;
    };
  }, [title]);
  return (
    <div data-testid="mcp" data-theme="dark" className="scroll-thin h-full overflow-y-auto overflow-x-hidden bg-black text-white">
      <SiteHeader />

      <main className="studio-grain studio-night relative">
        <section className="mx-auto max-w-[980px] px-6 pb-16 pt-32 sm:pt-40">
          <p className="flex items-center gap-2 text-[14px] font-semibold uppercase tracking-[0.12em] text-white/50">
            <Sparkles size={16} aria-hidden />
            {t('mcp.eyebrow')}
          </p>
          <h1 className="font-display mt-5 max-w-[820px] text-balance text-[clamp(38px,6.5vw,76px)] font-extrabold leading-[1.0]">{t('mcp.title')}</h1>
          <p className="mt-6 max-w-[680px] text-pretty text-[19px] leading-[1.55] text-white/70">{t('mcp.lead')}</p>
          <div className="mt-8 max-w-[680px]">
            <Code code={CLAUDE_CODE} />
          </div>
          <figure className="mt-12">
            <img
              src={`${BASE}showcase/mcp-render.webp`}
              srcSet={`${BASE}showcase/mcp-render-1920.webp 1920w, ${BASE}showcase/mcp-render.webp 2560w`}
              sizes="(min-width: 1030px) 932px, 100vw"
              width={2560}
              height={1440}
              alt=""
              className="aspect-video w-full rounded-[26px] border border-white/10 object-cover"
            />
            <figcaption className="mt-3 text-[14px] text-white/45">{t('mcp.caption')}</figcaption>
          </figure>
        </section>

        <section className="mx-auto grid max-w-[980px] gap-6 px-6 py-16 md:grid-cols-[1fr_1.6fr]">
          <h2 className={h2}>{t('mcp.what.title')}</h2>
          <p className="text-pretty text-[18px] leading-[1.6] text-white/70">{t('mcp.what.body')}</p>
        </section>

        <section className="mx-auto max-w-[980px] px-6 py-16">
          <h2 className={h2}>{t('mcp.install.title')}</h2>
          <p className="mt-4 max-w-[680px] text-pretty text-[17px] leading-[1.6] text-white/62">{t('mcp.install.need')}</p>
          <ol className="mt-10 border-t border-white/12">
            {INSTALL.map(({ key, code }, i) => (
              <li key={key} className="grid gap-3 border-b border-white/12 py-9 md:grid-cols-[88px_1fr] md:gap-10">
                <span aria-hidden className="font-display text-[15px] font-bold tabular-nums text-brand">{String(i + 1).padStart(2, '0')}</span>
                <div className="min-w-0">
                  <h3 className="font-display text-[clamp(22px,2.6vw,28px)] font-extrabold leading-[1.12]">{t(`mcp.install.${key}.title` as I18nKey)}</h3>
                  <p className="mt-2 text-pretty text-[17px] leading-[1.6] text-white/62">{t(`mcp.install.${key}.body` as I18nKey)}</p>
                  <Code code={code} />
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-[980px] px-6 py-16">
          <h2 className={h2}>{t('mcp.ask.title')}</h2>
          <p className="mt-4 max-w-[680px] text-pretty text-[17px] leading-[1.6] text-white/62">{t('mcp.ask.body')}</p>
          <ul className="mt-8 grid gap-3 md:grid-cols-2">
            {ASKS.map((k) => (
              <li key={k} className="rounded-2xl border border-white/12 bg-white/[0.03] p-5 text-pretty text-[16.5px] leading-[1.55] text-white/80">
                {open}
                {t(`mcp.ask.${k}` as I18nKey)}
                {close}
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto grid max-w-[980px] gap-12 px-6 py-16 md:grid-cols-2">
          <div>
            <h2 className={h2}>{t('mcp.tools.title')}</h2>
            <ul className="mt-8 flex flex-col gap-5">
              {TOOLS.map(([name, key, Icon]) => (
                <li key={name} className="grid grid-cols-[22px_1fr] gap-3">
                  <Icon size={18} aria-hidden className="mt-1 text-brand" />
                  <p className="text-pretty text-[16.5px] leading-[1.55] text-white/65">
                    <code className="font-mono text-[15px] text-white">{name}</code> — {t(`mcp.tools.${key}` as I18nKey)}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className={h2}>{t('mcp.private.title')}</h2>
            <p className="mt-8 flex gap-3 text-pretty text-[16.5px] leading-[1.55] text-white/65">
              <ShieldCheck size={18} aria-hidden className="mt-1 shrink-0 text-brand" />
              {t('mcp.private.body')}
            </p>
          </div>
        </section>

        <section className="mx-auto flex max-w-[980px] flex-col items-center px-6 pb-16 pt-20 text-center">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a href={DOCS} target="_blank" rel="noreferrer" className={pill}>
              <CodeXml size={17} aria-hidden />
              {t('mcp.source')}
            </a>
            <a href={NPM} target="_blank" rel="noreferrer" className={pill}>
              <Package size={17} aria-hidden />
              npm
            </a>
            <OpenStudio size="md" />
          </div>
          <Credit />
        </section>
      </main>
    </div>
  );
}

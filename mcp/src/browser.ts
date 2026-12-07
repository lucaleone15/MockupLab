import { chromium, type Browser, type Page } from 'playwright';

/*
 * One headless browser per server, opened on the first call and kept warm. It loads the MockupLab studio with
 * ?automation, which installs window.mockuplab (a small versioned API). Images go from this process into that
 * local browser only: nothing is uploaded anywhere.
 */

export const SITE = process.env.MOCKUPLAB_URL ?? 'https://mockuplab.luca-leone.ch/studio';
/** The API major this server speaks. */
const MAJOR = 1;

let browser: Browser | null = null;
let page: Promise<Page> | null = null;

const args = process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu'] : ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

async function launch(): Promise<Browser> {
  const errors: string[] = [];
  // the user's Chrome first (nothing to download), then Playwright's Chromium
  for (const channel of ['chrome', 'msedge', undefined]) {
    try {
      return await chromium.launch({ channel, headless: true, args });
    } catch (e) {
      errors.push(`${channel ?? 'chromium'}: ${(e instanceof Error ? e.message : String(e)).split('\n')[0]}`);
    }
  }
  throw new Error(
    'MockupLab needs Chrome, Edge or Chromium to render, and none could be started.\n' +
      'Install Google Chrome, or run:  npx playwright install chromium\n\n' +
      errors.join('\n'),
  );
}

async function open(): Promise<Page> {
  browser ??= await launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, serviceWorkers: 'block', colorScheme: 'dark' });
  const p = await context.newPage();
  const url = new URL(SITE);
  url.searchParams.set('automation', '1');
  await p.goto(url.toString(), { waitUntil: 'domcontentloaded', timeout: 60_000 });
  try {
    await p.waitForFunction(() => !!(window as any).mockuplab, undefined, { timeout: 60_000 });
  } catch {
    throw new Error(`MockupLab did not start at ${url} (no automation API after 60 s). Check the address, or your connection.`);
  }
  const version: string = await p.evaluate(() => (window as any).mockuplab.version);
  if (Number(version.split('.')[0]) !== MAJOR)
    throw new Error(`MockupLab's automation API is v${version}; this server speaks v${MAJOR}. Update it: npx -y mockuplab-mcp@latest`);
  return p;
}

/** The studio page, ready (opened once; opened again if it crashed or closed). */
export async function studio(): Promise<Page> {
  if (page) {
    const p = await page.catch(() => null);
    if (p && !p.isClosed()) return p;
  }
  page = open();
  page.catch(() => (page = null));
  return page;
}

export async function call<T>(fn: string, arg?: unknown): Promise<T> {
  const p = await studio();
  try {
    return (await p.evaluate(({ fn, arg }) => (window as any).mockuplab[fn](arg), { fn, arg })) as T;
  } catch (e) {
    // the page's own message, without Playwright's prefix and the page's stack
    const msg = (e instanceof Error ? e.message : String(e)).replace(/^page\.evaluate: (Error: )?/, '').split('\n    at ')[0];
    throw new Error(msg);
  }
}

/** A smaller copy for the chat (the full picture is saved to disk): JPEG, longest side `max`. */
export async function preview(data: string, mime: string, max = 1280): Promise<string> {
  const p = await studio();
  return p.evaluate(
    async ({ data, mime, max }) => {
      const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
      const bmp = await createImageBitmap(new Blob([bytes], { type: mime }));
      const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas');
      c.width = Math.round(bmp.width * k);
      c.height = Math.round(bmp.height * k);
      const g = c.getContext('2d')!;
      // a transparent picture shows on white in the chat, not on black
      g.fillStyle = '#fff';
      g.fillRect(0, 0, c.width, c.height);
      g.imageSmoothingQuality = 'high';
      g.drawImage(bmp, 0, 0, c.width, c.height);
      const url = c.toDataURL('image/jpeg', 0.86);
      return url.slice(url.indexOf(',') + 1);
    },
    { data, mime, max },
  );
}

export async function close() {
  const b = browser;
  browser = null;
  page = null;
  await b?.close().catch(() => undefined);
}

#!/usr/bin/env node
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { extname, isAbsolute, join, resolve } from 'node:path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { SITE, call, close, preview } from './browser.js';

/*
 * mockuplab-mcp: renders MockupLab mock-ups (https://mockuplab.luca-leone.ch) from an MCP client.
 * Tools: render_mockup, list_devices, list_scenes.
 */

const VERSION = '1.0.0';

const MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.bmp': 'image/bmp',
};

const expand = (p: string) => (p.startsWith('~/') ? join(homedir(), p.slice(2)) : p);

/** A local path, an http(s) address or a data URL, as a data URL. */
async function dataUrl(src: string): Promise<string> {
  if (src.startsWith('data:image/')) return src;
  if (/^https?:\/\//.test(src)) {
    const res = await fetch(src);
    if (!res.ok) throw new Error(`${src}: HTTP ${res.status}`);
    const type = res.headers.get('content-type')?.split(';')[0] ?? 'image/png';
    if (!type.startsWith('image/')) throw new Error(`${src} is not an image (${type})`);
    return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}`;
  }
  const path = resolve(expand(src));
  const type = MIME[extname(path).toLowerCase()];
  if (!type) throw new Error(`${src}: use a PNG, JPEG, WebP, GIF, AVIF or SVG image`);
  const buf = await readFile(path).catch(() => {
    throw new Error(`${src}: file not found (give an absolute path)`);
  });
  return `data:${type};base64,${buf.toString('base64')}`;
}

function outputDir() {
  if (process.env.MOCKUPLAB_OUTPUT_DIR) return expand(process.env.MOCKUPLAB_OUTPUT_DIR);
  const downloads = join(homedir(), 'Downloads');
  return existsSync(downloads) ? downloads : process.cwd();
}

async function outputPath(asked: string | undefined, filename: string, ext: string) {
  if (!asked) return join(outputDir(), filename.replace(/(\.\w+)$/, `-${Date.now().toString(36)}$1`));
  let path = resolve(expand(asked));
  if (asked.endsWith('/') || (existsSync(path) && !extname(path))) path = join(path, filename);
  else if (!extname(path)) path += `.${ext}`;
  if (!isAbsolute(path)) path = resolve(path);
  return path;
}

const text = (t: string) => ({ type: 'text' as const, text: t });
const failure = (e: unknown) => ({ isError: true, content: [text(e instanceof Error ? e.message : String(e))] });

const server = new McpServer({ name: 'mockuplab', version: VERSION });

server.registerTool(
  'list_devices',
  {
    title: 'List MockupLab devices',
    description:
      'Lists every device and object MockupLab can render (phones, tablets, laptops, monitors, TV, watch, browser window, ' +
      'social card, business card, flyer, poster, magazine, book, packaging, mug, bottle, tote, t-shirt…), with their image ' +
      'slots (id, aspect ratio, suggested pixel size), finishes (colours) and parameters. Call it to pick `model`, slot ids and `finish` for render_mockup.',
    inputSchema: { category: z.string().optional().describe('Only this category (e.g. "phone", "laptop", "print"…)') },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  async ({ category }) => {
    try {
      type M = { id: string; category: string };
      let models = await call<M[]>('models');
      if (category) models = models.filter((m) => m.category === category);
      return { content: [text(JSON.stringify(models, null, 1))] };
    } catch (e) {
      return failure(e);
    }
  },
);

server.registerTool(
  'list_scenes',
  {
    title: 'List MockupLab scenes and options',
    description: 'Lists the scene presets (studio, podium, flat lay, neon…), layouts, light presets, camera angles, ratios, resolutions and formats render_mockup accepts.',
    inputSchema: {},
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  async () => {
    try {
      return { content: [text(JSON.stringify(await call('scenes'), null, 1))] };
    } catch (e) {
      return failure(e);
    }
  },
);

const images = z
  .union([z.array(z.string()), z.record(z.string())])
  .optional()
  .describe(
    'The images to put on the device: absolute file paths (or http(s) URLs). An array fills the slots in order (most devices have one, "screen" or "front"); ' +
      'an object maps slot ids to images, e.g. {"front": "/a.png", "back": "/b.png"}. A slot without an image shows a built-in sample.',
  );

server.registerTool(
  'render_mockup',
  {
    title: 'Render a 3D mock-up',
    description:
      'Renders a photorealistic 3D mock-up of one or more devices or print objects with the given images (a screenshot on a phone, a design on a poster, a site in a laptop…), ' +
      'saves it to disk and returns a preview. Rendering happens in a local headless browser: the images are never uploaded. ' +
      'Use list_devices for model ids and slots, list_scenes for scenes and options. Takes 5–30 s.',
    inputSchema: {
      devices: z
        .array(
          z.object({
            model: z.string().describe('Model id from list_devices, e.g. "phone-pro", "laptop-14", "poster"'),
            images,
            finish: z.string().optional().describe('Finish (colour) id from list_devices'),
            params: z.record(z.union([z.string(), z.number(), z.boolean()])).optional().describe('Model parameters, e.g. {"orientation": "landscape"}'),
          }),
        )
        .min(1)
        .max(6)
        .describe('The devices in the scene (1 to 6), left to right'),
      scene: z.string().optional().describe('Scene preset id from list_scenes (e.g. "studio-dark", "podium-terrazzo", "flatlay-marble", "neon")'),
      background: z.string().optional().describe('"#rrggbb" for a solid colour, or "transparent" (PNG/WebP); overrides the scene background'),
      layout: z.enum(['auto', 'row', 'fan', 'cascade']).optional().describe('How several devices are arranged'),
      light: z.string().optional().describe('Light preset id from list_scenes'),
      camera: z.string().optional().describe('Camera angle: front, threeQuarter (default), isometric, top, high, low'),
      zoom: z.number().min(0.3).max(4).optional().describe('1 = default framing, above zooms in'),
      ratio: z.string().optional().describe('16:9, 3:2, 4:3 (default), 1:1, 4:5, 9:16 or a4'),
      resolution: z.enum(['1080', '2k', '4k']).optional().describe('Short side 1080 (default), 1440 or 2160 px'),
      format: z.enum(['png', 'jpeg', 'webp']).optional().describe('Default png'),
      output: z.string().optional().describe('Where to save: a file path or a folder. Default: ~/Downloads (or MOCKUPLAB_OUTPUT_DIR)'),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  async (args) => {
    try {
      const devices = await Promise.all(
        args.devices.map(async (d) => ({
          ...d,
          images: d.images
            ? Array.isArray(d.images)
              ? await Promise.all(d.images.map(dataUrl))
              : Object.fromEntries(await Promise.all(Object.entries(d.images).map(async ([k, v]) => [k, await dataUrl(v)] as const)))
            : undefined,
        })),
      );
      const { output, ...spec } = args;
      const res = await call<{ data: string; mime: string; width: number; height: number; filename: string }>('render', { ...spec, devices });
      const ext = res.filename.split('.').pop() ?? 'png';
      const path = await outputPath(output, res.filename, ext);
      await mkdir(resolve(path, '..'), { recursive: true });
      await writeFile(path, Buffer.from(res.data, 'base64'));
      const small = await preview(res.data, res.mime);
      return {
        content: [
          { type: 'image' as const, data: small, mimeType: 'image/jpeg' },
          text(`Saved ${res.width} × ${res.height} ${ext.toUpperCase()} to ${path}\n(the image above is a smaller preview). Made with MockupLab — ${new URL(SITE).origin}`),
        ],
      };
    } catch (e) {
      return failure(e);
    }
  },
);

const shutdown = async () => {
  await close();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
process.stdin.on('close', shutdown);

await server.connect(new StdioServerTransport());

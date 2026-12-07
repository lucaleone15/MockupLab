import { fileToAsset } from '@/lib/importImage';
import { LAYOUTS } from '@/lib/arrange';
import { loadSamples } from '@/lib/samples';
import { renderImage } from '@/export/exportImage';
import { FORMATS, RATIOS, RESOLUTIONS, outputSize } from '@/export/settings';
import { MODELS, getModel, hasModel } from '@/models/registry';
import { CAMERA_PRESETS } from '@/scene/camera';
import { settle, waitForRenderer } from '@/scene/exporter';
import { SCENE_PRESETS, applyScenePreset } from '@/scene/scenePresets';
import { LIGHT_PRESETS } from '@/scene/lighting/presets';
import { loadImage, useAssets } from '@/store/assets';
import { useProject, type Background, type CameraPresetId, type ExportSettings, type LightPresetId } from '@/store/project';
import type { ParamValue } from '@/models/types';
import { useUi } from '@/store/ui';
import type { Layout } from '@/lib/arrange';

/*
 * The automation API: a small, stable, versioned way for a script (the MockupLab MCP server, a test) to render
 * a mock-up from a headless browser. Installed only when the address carries ?automation (main.tsx), so a
 * normal visit never loads it.
 *
 *   window.mockuplab = { version, models(), scenes(), render(spec) }
 *
 * Nothing leaves the browser: images come in as data URLs and the picture goes back as base64.
 * `version` changes only when a spec or a result changes shape (a client checks the major).
 */

export const API_VERSION = '1.0.0';

export interface DeviceSpec {
  /** A model id from models() (e.g. 'phone-pro'). */
  model: string;
  /** Images by surface slot ('screen', 'front'…), as data URLs; a plain array fills the slots in order.
   * A slot without an image shows the built-in sample. */
  images?: Record<string, string> | string[];
  /** A finish id from models() (e.g. a colour). */
  finish?: string;
  /** Model parameters (e.g. { orientation: 'landscape' }). */
  params?: Record<string, ParamValue>;
}

export interface RenderSpec {
  devices: DeviceSpec[];
  layout?: Layout;
  /** A scene preset id from scenes() (background, set, light and floor in one). */
  scene?: string;
  /** '#rrggbb' (solid), 'transparent', or a Background object; applied after the scene. */
  background?: string | Background;
  light?: LightPresetId;
  camera?: Exclude<CameraPresetId, 'custom'>;
  /** 1 = the default framing; above zooms in. */
  zoom?: number;
  ratio?: ExportSettings['ratio'];
  resolution?: ExportSettings['resolution'];
  format?: ExportSettings['format'];
}

export interface RenderResult {
  /** The encoded image, base64 (no data: prefix). */
  data: string;
  mime: string;
  width: number;
  height: number;
  filename: string;
}

const en = (s: { en: string }) => s.en;

function models() {
  return MODELS.map((m) => ({
    id: m.id,
    name: en(m.name),
    category: m.category,
    surfaces: m.surfaces.map((s) => ({ id: s.id, name: en(s.label), aspect: +s.aspect.toFixed(4), size: s.nativeSize })),
    finishes: m.finishes.map((f) => ({ id: f.id, name: en(f.name) })),
    params: (m.params ?? [])
      .filter((p) => p.kind === 'choice' || p.kind === 'toggle' || p.kind === 'slider')
      .map((p) =>
        p.kind === 'choice'
          ? { id: p.id, kind: p.kind, default: p.default, options: p.options.map((o) => o.value) }
          : p.kind === 'slider'
            ? { id: p.id, kind: p.kind, default: p.default, min: p.min, max: p.max }
            : { id: p.id, kind: p.kind, default: p.default },
      ),
  }));
}

function scenes() {
  return {
    scenes: SCENE_PRESETS.map((p) => ({ id: p.id, name: en(p.name) })),
    layouts: LAYOUTS,
    lights: Object.keys(LIGHT_PRESETS),
    cameras: Object.keys(CAMERA_PRESETS),
    ratios: RATIOS.map((r) => r.id),
    resolutions: RESOLUTIONS.map((r) => r.id),
    formats: FORMATS.map((f) => f.id),
  };
}

const fail = (msg: string): never => {
  throw new Error(msg);
};

function check(spec: RenderSpec) {
  if (!Array.isArray(spec?.devices) || spec.devices.length === 0) fail('devices: give at least one device');
  if (spec.devices.length > 6) fail('devices: at most 6');
  for (const d of spec.devices) {
    if (!hasModel(d.model)) fail(`unknown model "${d.model}" (see list_devices)`);
    const m = getModel(d.model);
    if (d.finish && !m.finishes.some((f) => f.id === d.finish))
      fail(`unknown finish "${d.finish}" for ${d.model}: ${m.finishes.map((f) => f.id).join(', ')}`);
    if (d.images && !Array.isArray(d.images))
      for (const slot of Object.keys(d.images))
        if (!m.surfaces.some((s) => s.id === slot)) fail(`unknown slot "${slot}" for ${d.model}: ${m.surfaces.map((s) => s.id).join(', ')}`);
  }
  const s = scenes();
  if (spec.scene && !s.scenes.some((p) => p.id === spec.scene)) fail(`unknown scene "${spec.scene}": ${s.scenes.map((p) => p.id).join(', ')}`);
  if (spec.layout && !LAYOUTS.includes(spec.layout)) fail(`unknown layout "${spec.layout}": ${LAYOUTS.join(', ')}`);
  if (spec.light && !s.lights.includes(spec.light)) fail(`unknown light "${spec.light}": ${s.lights.join(', ')}`);
  if (spec.camera && !s.cameras.includes(spec.camera)) fail(`unknown camera "${spec.camera}": ${s.cameras.join(', ')}`);
  if (spec.ratio && !(s.ratios as string[]).includes(spec.ratio)) fail(`unknown ratio "${spec.ratio}": ${s.ratios.join(', ')}`);
  if (spec.resolution && !s.resolutions.includes(spec.resolution)) fail(`unknown resolution "${spec.resolution}": ${s.resolutions.join(', ')}`);
  if (spec.format && !s.formats.includes(spec.format)) fail(`unknown format "${spec.format}": ${s.formats.join(', ')}`);
}

function background(b: string | Background): Background {
  if (typeof b !== 'string') return b;
  if (b === 'transparent') return { kind: 'transparent' };
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(b)) return { kind: 'solid', color: b };
  return fail(`background: '#rrggbb', 'transparent' or a background object, not "${b}"`);
}

async function imageAsset(dataUrl: string, name: string) {
  if (!dataUrl.startsWith('data:image/')) fail(`${name}: images are data URLs (data:image/…)`);
  const blob = await (await fetch(dataUrl)).blob();
  const asset = await fileToAsset(blob, name).catch(() => fail(`${name}: the image could not be read`));
  useAssets.getState().add(asset);
  return asset.id;
}

/** Everything the scene shows is decoded, and the 3D view has drawn it. */
async function ready() {
  await waitForRenderer(20000);
  const { items } = useProject.getState();
  const { assets } = useAssets.getState();
  const urls = items.flatMap((it) => Object.values(it.surfaces).map((b) => (b.assetId ? assets[b.assetId]?.url : undefined)));
  // the same cached promises the models wait on, so they all have their image once these settle
  await Promise.all(urls.filter((u): u is string => !!u).map((u) => loadImage(u).catch(() => undefined)));
  // React applies them, the textures upload, the framing eases in
  await settle(12);
  await new Promise((r) => setTimeout(r, 600));
  await settle(4);
}

let queue: Promise<unknown> = Promise.resolve();

async function renderNow(spec: RenderSpec): Promise<RenderResult> {
  check(spec);
  const s = useProject.getState();
  s.setComposition([], spec.layout ?? 'auto');
  s.setComposition(
    spec.devices.map((d) => d.model),
    spec.layout ?? 'auto',
  );
  const items = useProject.getState().items;
  for (const [i, d] of spec.devices.entries()) {
    const item = items[i];
    if (d.finish) s.updateItem(item.id, { finishId: d.finish });
    for (const [k, v] of Object.entries(d.params ?? {})) s.setParam(item.id, k, v);
    // the samples first (every slot filled), then the given images on top
    await loadSamples(item.id);
    const slots = getModel(d.model).surfaces;
    const given: Record<string, string> = Array.isArray(d.images)
      ? Object.fromEntries(d.images.flatMap((u, j) => (slots[j] ? [[slots[j].id, u]] : [])))
      : (d.images ?? {});
    for (const [slot, url] of Object.entries(given)) s.setSurface(item.id, slot, { assetId: await imageAsset(url, `${d.model}-${slot}`) });
  }
  if (spec.scene) applyScenePreset(SCENE_PRESETS.find((p) => p.id === spec.scene)!);
  if (spec.background) s.setBackground(background(spec.background));
  if (spec.light) s.applyLightPreset(spec.light);
  s.setExport({ ratio: spec.ratio ?? '4:3', resolution: spec.resolution ?? '1080', format: spec.format ?? 'png' });
  useUi.getState().resetView();
  s.setCamera({ preset: spec.camera ?? 'threeQuarter', zoom: spec.zoom ?? 1 });
  useUi.getState().resetView();
  await ready();
  const res = await renderImage();
  const buf = new Uint8Array(await res.blob.arrayBuffer());
  let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return { data: btoa(bin), mime: res.blob.type, width: res.width, height: res.height, filename: res.filename };
}

/** Renders one mock-up (calls are queued: the scene is shared). */
function render(spec: RenderSpec): Promise<RenderResult> {
  const run = queue.then(() => renderNow(spec));
  queue = run.catch(() => undefined);
  return run;
}

export interface MockupLabApi {
  version: string;
  models: typeof models;
  scenes: typeof scenes;
  /** The output size of a ratio and resolution, without rendering. */
  size: (ratio?: ExportSettings['ratio'], resolution?: ExportSettings['resolution']) => { width: number; height: number };
  render: typeof render;
}

export function install() {
  const api: MockupLabApi = {
    version: API_VERSION,
    models,
    scenes,
    size: (ratio, resolution) => outputSize({ ...useProject.getState().export, ...(ratio && { ratio }), ...(resolution && { resolution }) }),
    render,
  };
  Object.assign(window, { mockuplab: api });
  window.dispatchEvent(new Event('mockuplab:ready'));
}

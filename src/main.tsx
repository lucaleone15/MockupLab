import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import { App } from './app/App';
import { useLang } from './i18n';
import { isPage, screenFromLocation } from './shell/route';
import { markProjectReady, projectReady } from './store/ready';

document.documentElement.lang = useLang.getState().lang;

// The landing (and the about page) show at once; the editor first restores imported 3D models and the autosaved project.
const screen = screenFromLocation(location.pathname, location.hash);
const landing = isPage(screen);
const container = document.getElementById('root')!;
/** The built site ships the landing and the about page as HTML (scripts/prerender.mjs, data-prerendered names
 * the screen): React takes the page over when it is the one shown (no repaint), and replaces it otherwise. */
const render = () => {
  const app = (
    <StrictMode>
      <App />
    </StrictMode>
  );
  if (container.getAttribute('data-prerendered') === screen) hydrateRoot(container, app);
  else {
    container.textContent = '';
    createRoot(container).render(app);
  }
  container.removeAttribute('data-prerendered');
  document.querySelector('[data-splash]')?.remove();
};
if (landing) render();
void import('./models/glb/userModels')
  .then((m) => m.loadUserModels())
  .catch(() => undefined)
  .then(() => import('./store/persistence'))
  .then(async (p) => {
    await p.restoreProject().catch(() => undefined);
    return p;
  })
  .then((p) => p.startAutosave())
  .catch(() => undefined)
  .finally(() => {
    markProjectReady();
    if (!landing) render();
    void import('./library/thumbs').then((m) => m.startThumbs());
    void import('./pwa/update').then((m) => m.startUpdates());
  });

// The automation API (window.mockuplab), for the MCP server and scripts: only when the address asks for it.
if (new URLSearchParams(location.search).has('automation'))
  void projectReady.then(() => import('./automation/api')).then((m) => m.install());

if (import.meta.env.DEV) {
  // Hooks for the visual test scripts (scripts/shoot.mjs).
  void Promise.all([
    import('./export/exportImage'),
    import('./lib/importImage'),
    import('./store/project'),
    import('./models/registry'),
    import('./scene/exporter'),
    import('./store/persistence'),
    import('./scene/interaction'),
    import('./lib/samples'),
    import('./lib/brandFonts'),
    import('./lib/brandArt'),
    import('./lib/overlays'),
    import('./store/ui'),
    import('./store/assets'),
    import('./variants/store'),
    import('./library/exports'),
    import('./quick/store'),
    import('./project/store'),
    import('./library/thumbs'),
  ]).then(([ex, im, pr, reg, rf, pe, ia, sa, bf, ba, ov, ui, as, va, lx, qk, pk, th]) => {
    Object.assign(window, {
      __mockuplab: {
        renderImage: ex.renderImage,
        renderFrame: rf.renderFrame,
        bridge: rf.debugBridge,
        persistence: pe,
        picking: ia.picking,
        loadSamples: sa.loadSamples,
        importFontFile: bf.importFontFile,
        importAsset: im.importAsset,
        applyBrandArt: ba.applyBrandArt,
        overlays: ov,
        ui: ui.useUi,
        assetName: (id: string) => as.useAssets.getState().assets[id]?.name,
        assetUrl: (id: string) => as.useAssets.getState().assets[id]?.url,
        library: pe.library,
        exports: lx,
        quick: qk.quick,
        pack: pk.pack,
        thumbs: th,
        importFiles: im.importImages,
        asset: (id: string) => as.useAssets.getState().assets[id],
        storedAsset: async (id: string) => {
          const [{ get }, { assetKey }, { db }] = await Promise.all([import('idb-keyval'), import('./library/store'), import('./library/db')]);
          return !!(await get(assetKey(id), db));
        },
        variants: va.useVariants,
        renderVideo: () => import('./animation/video').then((m) => m.renderVideo()),
        importFromUrl: im.importFromUrl,
        project: pr.useProject,
        models: reg.MODELS.map((m) => ({ id: m.id, aspect: m.surfaces[0]?.aspect ?? 1 })),
        looks: () => import('./variants/looks'),
        animations: () => import('./animation/animations'),
        itemSize: async (id: string) => {
          const [{ sizeOf }, { aspectsOf }] = await Promise.all([import('./models/types'), import('./models/imageAspects')]);
          const it = pr.useProject.getState().items.find((x) => x.id === id)!;
          return sizeOf(reg.getModel(it.modelId), it.params, aspectsOf(it.surfaces));
        },
      },
    });
  });
}

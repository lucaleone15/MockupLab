import { create } from 'zustand';

export type Theme = 'dark' | 'light';
/** What the user picked: follow the system, or force one theme. */
export type ThemePref = 'auto' | 'light' | 'dark';
/** The landing, the about and what's-new pages, and the three modes. */
export type Screen = 'home' | 'about' | 'news' | 'mcp' | 'quick' | 'project' | 'studio';
/** The screens that open the editor. */
export type Mode = Exclude<Screen, 'home' | 'about' | 'news' | 'mcp'>;
export type StudioPage = 'devices' | 'settings' | 'decor' | 'light' | 'camera' | 'text' | 'brand';

interface UiState {
  /** The theme in use (resolved from the preference and the system). */
  theme: Theme;
  themePref: ThemePref;
  setThemePref: (p: ThemePref) => void;
  /** Which screen is shown (mirrors the URL hash, see src/shell/route.ts). */
  screen: Screen;
  setScreen: (s: Screen) => void;
  studioPage: StudioPage;
  setStudioPage: (p: StudioPage) => void;
  exportOpen: boolean;
  setExportOpen: (v: boolean) => void;
  /** Tab of the Export window (the last one used opens again). */
  exportTab: 'image' | 'video';
  setExportTab: (tab: 'image' | 'video') => void;
  /** The Export window stepped aside for a preview and comes back when it ends. */
  reopenExport: boolean;
  setReopenExport: (v: boolean) => void;
  allProjectsOpen: boolean;
  /** Project whose page (its exports) is open, from the home page. */
  projectPageId: string | null;
  setProjectPageId: (id: string | null) => void;
  setAllProjectsOpen: (v: boolean) => void;
  /** Incremented to ask the camera rig to return to the default view. */
  viewResetToken: number;
  resetView: () => void;
  /** Label of the running export, null when idle. */
  exporting: string | null;
  setExporting: (label: string | null) => void;
  /** Stops the running export (videos), when it can be stopped. */
  cancelExport: (() => void) | null;
  setCancelExport: (fn: (() => void) | null) => void;
  /** An animation preview is playing in the viewport. */
  previewing: boolean;
  setPreviewing: (v: boolean) => void;
  dragging: boolean;
  setDragging: (v: boolean) => void;
  /** Selected text / logo layer (null: the selected device has focus). */
  selectedOverlayId: string | null;
  selectOverlay: (id: string | null) => void;
  /** Surface slot that receives imported images (null: the first empty one). */
  activeSlot: string | null;
  setActiveSlot: (slot: string | null) => void;
  helpOpen: boolean;
  setHelpOpen: (v: boolean) => void;
  /** Step of the first-visit guide being shown, null when closed. */
  tourStep: number | null;
  setTourStep: (step: number | null) => void;
  /** Last successful autosave (ms), null before the first one. */
  savedAt: number | null;
  setSavedAt: (t: number) => void;
}

const systemDark = () => typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;

function readPref(): ThemePref {
  try {
    const v = localStorage.getItem('mockuplab:theme');
    return v === 'light' || v === 'dark' ? v : 'auto';
  } catch {
    return 'auto';
  }
}

const resolve = (p: ThemePref): Theme => (p === 'auto' ? (systemDark() ? 'dark' : 'light') : p);

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
}

/** The about and what's-new pages' addresses start on them: the prerendered page hydrates (and renders on the
 * server, which reads the initial state) as itself. The router sets every other screen. */
const firstScreen = (): Screen => {
  if (typeof location === 'undefined') return 'home';
  const path = location.pathname.slice(import.meta.env.BASE_URL.length).replace(/\/$/, '');
  return /^(a-propos|en\/about)$/.test(path) ? 'about' : /^(nouveautes|en\/whats-new)$/.test(path) ? 'news' : /^(en\/)?mcp$/.test(path) ? 'mcp' : 'home';
};

export const useUi = create<UiState>((set) => ({
  theme: resolve(readPref()),
  themePref: readPref(),
  setThemePref: (themePref) => {
    try {
      if (themePref === 'auto') localStorage.removeItem('mockuplab:theme');
      else localStorage.setItem('mockuplab:theme', themePref);
    } catch {
      /* storage unavailable */
    }
    const theme = resolve(themePref);
    applyTheme(theme);
    set({ themePref, theme });
  },
  screen: firstScreen(),
  setScreen: (screen) => set({ screen }),
  studioPage: 'devices',
  setStudioPage: (studioPage) => set({ studioPage }),
  exportOpen: false,
  setExportOpen: (exportOpen) => set({ exportOpen }),
  exportTab: 'image',
  setExportTab: (exportTab) => set({ exportTab }),
  reopenExport: false,
  setReopenExport: (reopenExport) => set({ reopenExport }),
  allProjectsOpen: false,
  projectPageId: null,
  setProjectPageId: (projectPageId) => set({ projectPageId }),
  setAllProjectsOpen: (allProjectsOpen) => set({ allProjectsOpen }),
  viewResetToken: 0,
  resetView: () => set((s) => ({ viewResetToken: s.viewResetToken + 1 })),
  exporting: null,
  setExporting: (exporting) => set({ exporting }),
  cancelExport: null,
  setCancelExport: (cancelExport) => set({ cancelExport }),
  previewing: false,
  // a preview started from the Export window gives it back when it ends
  setPreviewing: (previewing) => set((s) => (!previewing && s.reopenExport ? { previewing, reopenExport: false, exportOpen: true, exportTab: 'video' } : { previewing })),
  dragging: false,
  setDragging: (dragging) => set({ dragging }),
  selectedOverlayId: null,
  selectOverlay: (selectedOverlayId) => set({ selectedOverlayId }),
  activeSlot: null,
  setActiveSlot: (activeSlot) => set({ activeSlot }),
  helpOpen: false,
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  tourStep: null,
  setTourStep: (tourStep) => set({ tourStep }),
  savedAt: null,
  setSavedAt: (savedAt) => set({ savedAt }),
}));

// Auto: follow the system theme live.
if (typeof matchMedia === 'function') {
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    const { themePref } = useUi.getState();
    if (themePref !== 'auto') return;
    const theme = resolve('auto');
    applyTheme(theme);
    useUi.setState({ theme });
  });
}

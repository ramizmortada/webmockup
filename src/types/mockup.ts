export type BrowserTheme = "light" | "dark";
export type ImageFit = "contain" | "cover" | "fill";
export type ShadowLevel = "none" | "soft" | "elevated" | "studio";
export type AspectPreset = "auto" | "16:9" | "4:3" | "1:1";
export type ExportScale = 1 | 2 | 3;
export type ExportFormat = "png" | "webp";
export type DeviceFrame = "browser" | "monitor" | "mobile";

export interface BackdropPreset {
  id: string;
  name: string;
  background: string;
  swatch: string;
  isTransparent?: boolean;
}

export interface ScreenshotItem {
  id: string;
  name: string;
  dataUrl: string;
}

export interface MobileSizePreset {
  id: "compact" | "standard" | "large";
  name: string;
  width: number;
  height: number;
}

export const MOBILE_SIZE_PRESETS: MobileSizePreset[] = [
  { id: "compact", name: "Compact", width: 360, height: 780 },
  { id: "standard", name: "Standard", width: 390, height: 844 },
  { id: "large", name: "Large", width: 430, height: 932 },
];

export interface MockupConfig {
  tabTitle: string;
  url: string;
  faviconUrl: string | null;
  theme: BrowserTheme;
  deviceFrame: DeviceFrame;
  desktopFrame?: "browser" | "monitor";
  showMonitorFrame?: boolean;
  showBrowserFrame?: boolean;
  imageFit: ImageFit;
  showTrafficLights: boolean;
  showNavControls: boolean;
  showTabBar: boolean;
  backdropId: string;
  customBgColor: string;
  showBackground: boolean;
  padding: number;
  borderRadius: number;
  shadow: ShadowLevel;
  aspectRatio: AspectPreset;
  showMobileFrame: boolean;
  mobileWidth: number;
  mobileHeight: number;
  mobileTime: string;
  mobileBattery: number;
  showDynamicIsland: boolean;
  showHomeIndicator: boolean;
  autoStatusBarColor: boolean;
  exportScale: ExportScale;
  exportFormat: ExportFormat;
}

export interface MockupProject {
  id: string;
  slug: string;
  name: string;
  config: MockupConfig;
  screenshots: ScreenshotItem[];
  activeScreenshotId: string | null;
  mobileScreenshots?: ScreenshotItem[];
  activeMobileScreenshotId?: string | null;
  updatedAt: number;
}

export function slugifyProjectName(name: string): string {
  const base = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || "project";
}

export function getUniqueProjectSlug(
  name: string,
  existingProjects: Pick<MockupProject, "id" | "slug">[],
  excludeProjectId?: string
): string {
  const base = slugifyProjectName(name);
  const taken = new Set(
    existingProjects
      .filter((p) => p.id !== excludeProjectId)
      .map((p) => p.slug)
      .filter(Boolean)
  );
  if (!taken.has(base)) return base;
  let suffix = 2;
  while (taken.has(`${base}-${suffix}`)) {
    suffix++;
  }
  return `${base}-${suffix}`;
}

export const BACKDROP_PRESETS: BackdropPreset[] = [
  {
    id: "sage-mist",
    name: "Sage Mist",
    background: "linear-gradient(135deg, #e3ece9 0%, #c8d8d3 100%)",
    swatch: "linear-gradient(135deg, #e3ece9 0%, #c8d8d3 100%)",
  },
  {
    id: "studio-neutral",
    name: "Studio Grey",
    background: "linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)",
    swatch: "linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)",
  },
  {
    id: "alpine-sky",
    name: "Alpine Sky",
    background: "linear-gradient(135deg, #dbeafe 0%, #eff6ff 50%, #e0e7ff 100%)",
    swatch: "linear-gradient(135deg, #dbeafe 0%, #e0e7ff 100%)",
  },
  {
    id: "warm-sand",
    name: "Warm Sand",
    background: "linear-gradient(135deg, #f5efe6 0%, #e8dccb 100%)",
    swatch: "linear-gradient(135deg, #f5efe6 0%, #e8dccb 100%)",
  },
  {
    id: "slate-dusk",
    name: "Slate Dusk",
    background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
    swatch: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
  },
  {
    id: "aurora",
    name: "Emerald Dusk",
    background: "linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)",
    swatch: "linear-gradient(135deg, #0f2027 0%, #2c5364 100%)",
  },
  {
    id: "transparent",
    name: "Transparent",
    background: "transparent",
    swatch:
      "repeating-conic-gradient(#d4d4d8 0% 25%, #ffffff 0% 50%) 50% / 12px 12px",
    isTransparent: true,
  },
  {
    id: "custom",
    name: "Custom",
    background: "#e2e8f0",
    swatch: "#e2e8f0",
  },
];

export const SHADOW_STYLES: Record<ShadowLevel, string> = {
  none: "none",
  soft: "0 10px 30px -10px rgba(15, 23, 42, 0.14), 0 4px 10px -4px rgba(15, 23, 42, 0.06)",
  elevated:
    "0 25px 50px -12px rgba(15, 23, 42, 0.24), 0 12px 24px -8px rgba(15, 23, 42, 0.12)",
  studio:
    "0 35px 70px -15px rgba(15, 23, 42, 0.34), 0 18px 36px -12px rgba(15, 23, 42, 0.18), 0 0 0 1px rgba(15, 23, 42, 0.06)",
};

export const DEFAULT_MOCKUP_CONFIG: MockupConfig = {
  tabTitle: "New Tab",
  url: "https://yourapp.com",
  faviconUrl: null,
  theme: "light",
  deviceFrame: "browser",
  desktopFrame: "browser",
  showMonitorFrame: false,
  showBrowserFrame: true,
  imageFit: "contain",
  showTrafficLights: true,
  showNavControls: true,
  showTabBar: true,
  backdropId: "sage-mist",
  customBgColor: "#e2e8f0",
  showBackground: true,
  padding: 48,
  borderRadius: 12,
  shadow: "elevated",
  aspectRatio: "16:9",
  showMobileFrame: true,
  mobileWidth: 390,
  mobileHeight: 844,
  mobileTime: "9:41",
  mobileBattery: 100,
  showDynamicIsland: true,
  showHomeIndicator: true,
  autoStatusBarColor: false,
  exportScale: 2,
  exportFormat: "png",
};

export const INITIAL_PROJECT: MockupProject = {
  id: "default-project",
  slug: "my-web-app",
  name: "My Web App",
  config: {
    ...DEFAULT_MOCKUP_CONFIG,
    tabTitle: "My Web App",
    url: "https://yourapp.com",
  },
  screenshots: [],
  activeScreenshotId: null,
  mobileScreenshots: [],
  activeMobileScreenshotId: null,
  updatedAt: 0,
};

export function createDefaultProject(
  name = "Untitled Project",
  configOverrides?: Partial<MockupConfig>
): MockupProject {
  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    slug: slugifyProjectName(name),
    name,
    config: {
      ...DEFAULT_MOCKUP_CONFIG,
      tabTitle: name,
      ...configOverrides,
    },
    screenshots: [],
    activeScreenshotId: null,
    mobileScreenshots: [],
    activeMobileScreenshotId: null,
    updatedAt: Date.now(),
  };
}

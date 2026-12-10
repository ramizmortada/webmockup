import {
  getUniqueProjectSlug,
  INITIAL_PROJECT,
  MockupProject,
} from "@/types/mockup";

export const PROJECTS_STORAGE_KEY = "mockup-studio-projects-v1";
const IDB_NAME = "mockup-studio-db";
const IDB_STORE = "state";
const IDB_KEY = "projects";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(IDB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  if (typeof indexedDB === "undefined") return null;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readonly");
    const store = tx.objectStore(IDB_STORE);
    const req = store.get(key);
    req.onsuccess = () => resolve((req.result as T) ?? null);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    const store = tx.objectStore(IDB_STORE);
    const req = store.put(value, key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

function migrateProjectToDualMode(project: MockupProject): MockupProject {
  const inferredMonitor =
    project.config.deviceFrame === "monitor" ||
    (project.config.deviceFrame as string) === "laptop" ||
    project.config.desktopFrame === "monitor";

  const withFrameFlags: MockupProject = {
    ...project,
    config: {
      ...project.config,
      showMonitorFrame: project.config.showMonitorFrame ?? inferredMonitor,
      showBrowserFrame: project.config.showBrowserFrame ?? true,
    },
  };

  // Already in dual-mode format
  if (withFrameFlags.mobileScreenshots !== undefined) {
    return withFrameFlags;
  }

  const desktopFrame = inferredMonitor ? "monitor" : "browser";

  return {
    ...withFrameFlags,
    config: {
      ...withFrameFlags.config,
      deviceFrame: "mobile",
      desktopFrame: withFrameFlags.config.desktopFrame ?? desktopFrame,
    },
    screenshots: [],
    activeScreenshotId: null,
    mobileScreenshots: project.screenshots ?? [],
    activeMobileScreenshotId: project.activeScreenshotId ?? null,
  };
}

function ensureProjectSlugs(projects: MockupProject[]): MockupProject[] {
  const result: MockupProject[] = [];
  for (const project of projects) {
    const hasSlug = typeof project.slug === "string" && project.slug.trim().length > 0;
    const slug = hasSlug
      ? getUniqueProjectSlug(project.slug, result, project.id)
      : getUniqueProjectSlug(project.name || "project", result, project.id);
    result.push(slug === project.slug ? project : { ...project, slug });
  }
  return result;
}

export function loadProjects(): MockupProject[] {
  if (typeof window === "undefined") return [INITIAL_PROJECT];
  try {
    const raw = localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { projects?: MockupProject[] };
      if (Array.isArray(parsed.projects)) {
        return ensureProjectSlugs(parsed.projects.map(migrateProjectToDualMode));
      }
    }
  } catch {
    // Ignore corrupted storage
  }
  return [INITIAL_PROJECT];
}

export function saveProjects(projects: MockupProject[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify({ projects }));
  } catch {
    // If screenshots exceed 5MB localStorage quota, still persist project settings
    try {
      const settingsOnly = projects.map((p) => ({
        ...p,
        screenshots: [],
        activeScreenshotId: null,
      }));
      localStorage.setItem(
        PROJECTS_STORAGE_KEY,
        JSON.stringify({ projects: settingsOnly })
      );
    } catch {
      // Ignore storage quota errors
    }
  }
}

export async function loadProjectsAsync(): Promise<MockupProject[]> {
  try {
    const fromIdb = await idbGet<MockupProject[]>(IDB_KEY);
    if (Array.isArray(fromIdb)) {
      return ensureProjectSlugs(fromIdb.map(migrateProjectToDualMode));
    }
  } catch {
    // Fall back to localStorage if IndexedDB is unavailable
  }
  return loadProjects();
}

export async function saveProjectsAsync(
  projects: MockupProject[]
): Promise<void> {
  saveProjects(projects);
  try {
    await idbSet(IDB_KEY, projects);
  } catch {
    // Ignore IndexedDB errors
  }
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Failed to read file"));
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

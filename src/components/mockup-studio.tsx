"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import JSZip from "jszip";
import { toBlob, toCanvas, toPng } from "html-to-image";
import {
  ArrowLeft,
  Download,
  FolderPlus,
  ImagePlus,
  Monitor,
  Smartphone,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChromeBrowserFrame } from "@/components/chrome-browser-frame";
import { ExportDialog } from "@/components/export-dialog";
import { InspectorSidebar } from "@/components/inspector-sidebar";
import {
  getMobileScreenDimensions,
  MOBILE_BEZEL,
  MOBILE_BUTTON_OVERHANG,
  MobileFrame,
} from "@/components/mobile-frame";
import { MonitorFrame } from "@/components/monitor-frame";
import { NewProjectDialog } from "@/components/new-project-dialog";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  fileToDataUrl,
  loadProjectsAsync,
  saveProjectsAsync,
} from "@/lib/projects-storage";
import {
  BACKDROP_PRESETS,
  DEFAULT_MOCKUP_CONFIG,
  getUniqueProjectSlug,
  INITIAL_PROJECT,
  MockupConfig,
  MockupProject,
  ScreenshotItem,
} from "@/types/mockup";


function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "mockup"
  );
}

interface MockupStudioProps {
  projectSlug: string;
}

export function MockupStudio({ projectSlug }: MockupStudioProps) {
  const router = useRouter();
  const [projects, setProjects] = useState<MockupProject[]>([INITIAL_PROJECT]);
  const [hydrated, setHydrated] = useState(false);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [draggedShotId, setDraggedShotId] = useState<string | null>(null);
  const [dragOverShotId, setDragOverShotId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [bulkProgress, setBulkProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);
  const [bulkImageUrl, setBulkImageUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showNewProject, setShowNewProject] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);

  const exportRef = useRef<HTMLDivElement>(null);
  const bulkExportRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const [stageSize, setStageSize] = useState({ width: 960, height: 600 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      setStageSize({
        width: el.clientWidth,
        height: el.clientHeight,
      });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let active = true;
    void loadProjectsAsync().then((loaded) => {
      if (!active) return;
      setProjects(loaded);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void saveProjectsAsync(projects);
  }, [projects, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const matched = projects.find(
      (p) => p.slug === projectSlug || p.id === projectSlug
    );
    const target = matched ?? projects[0];
    if (target) {
      setActiveProjectId(target.id);
    }
  }, [hydrated, projectSlug, projects]);

  const matchedProject =
    projects.find((p) => p.id === activeProjectId) ??
    projects.find((p) => p.slug === projectSlug || p.id === projectSlug);
  const activeProject = matchedProject ?? projects[0];

  useEffect(() => {
    if (!hydrated || !activeProject?.slug) return;
    const expectedPath = `/${activeProject.slug}`;
    if (window.location.pathname !== expectedPath) {
      window.history.replaceState(null, "", expectedPath);
    }
  }, [hydrated, activeProject?.slug]);
  const activeIsMobile = activeProject.config.deviceFrame === "mobile";
  const desktopScreenshots = activeProject.screenshots;
  const mobileScreenshots = activeProject.mobileScreenshots ?? [];
  const modeScreenshots = activeIsMobile
    ? mobileScreenshots
    : desktopScreenshots;
  const modeActiveScreenshotId = activeIsMobile
    ? (activeProject.activeMobileScreenshotId ?? null)
    : activeProject.activeScreenshotId;
  const activeScreenshot =
    modeScreenshots.find((s) => s.id === modeActiveScreenshotId) ??
    modeScreenshots[0] ??
    null;

  const updateActiveProject = useCallback(
    (updater: (project: MockupProject) => MockupProject) => {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === activeProject.id
            ? { ...updater(p), updatedAt: Date.now() }
            : p
        )
      );
    },
    [activeProject.id]
  );

  const updateConfig = useCallback(
    (patch: Partial<MockupConfig>) => {
      updateActiveProject((p) => {
        const nextDesktopFrame =
          patch.deviceFrame === "browser" || patch.deviceFrame === "monitor"
            ? patch.deviceFrame
            : p.config.desktopFrame;
        return {
          ...p,
          config: {
            ...p.config,
            ...patch,
            ...(nextDesktopFrame ? { desktopFrame: nextDesktopFrame } : {}),
          },
        };
      });
    },
    [updateActiveProject]
  );

  const addScreenshotFiles = useCallback(
    async (files: FileList | File[]) => {
      const imageFiles = Array.from(files).filter((f) =>
        f.type.startsWith("image/")
      );
      if (imageFiles.length === 0) {
        setErrorMsg("Please select image files (PNG, JPG, WebP, or SVG).");
        return;
      }
      setErrorMsg(null);
      try {
        const items: ScreenshotItem[] = await Promise.all(
          imageFiles.map(async (file) => ({
            id: makeId(),
            name: file.name.replace(/\.[^.]+$/, "") || "screenshot",
            dataUrl: await fileToDataUrl(file),
          }))
        );
        updateActiveProject((p) => {
          if (p.config.deviceFrame === "mobile") {
            return {
              ...p,
              mobileScreenshots: [...(p.mobileScreenshots ?? []), ...items],
              activeMobileScreenshotId: items[0].id,
            };
          }
          return {
            ...p,
            screenshots: [...p.screenshots, ...items],
            activeScreenshotId: items[0].id,
          };
        });
      } catch {
        setErrorMsg("Could not read one or more image files.");
      }
    },
    [updateActiveProject]
  );

  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items;
      if (!items) return;
      const files: File[] = [];
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) files.push(file);
        }
      }
      if (files.length > 0) {
        event.preventDefault();
        void addScreenshotFiles(files);
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [addScreenshotFiles]);

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setIsDragging(false);
      if (event.dataTransfer.files?.length) {
        void addScreenshotFiles(event.dataTransfer.files);
      }
    },
    [addScreenshotFiles]
  );

  const handleCreateProject = (created: MockupProject) => {
    const uniqueCreated: MockupProject = {
      ...created,
      slug: getUniqueProjectSlug(created.name, projects, created.id),
    };
    const next = [uniqueCreated, ...projects];
    setProjects(next);
    void saveProjectsAsync(next);
    setShowNewProject(false);
    setActiveProjectId(uniqueCreated.id);
    router.push(`/${uniqueCreated.slug}`);
  };

  const handleDeleteProject = () => {
    if (projects.length <= 1) return;
    const remaining = projects.filter((p) => p.id !== activeProject.id);
    setProjects(remaining);
    void saveProjectsAsync(remaining);
    setActiveProjectId(remaining[0].id);
    router.push(`/${remaining[0].slug}`);
  };

  const handleDownloadImage = async () => {
    if (!exportRef.current) return;
    setExporting(true);
    setErrorMsg(null);
    const format = activeProject.config.exportFormat ?? "png";
    const options = {
      pixelRatio: activeProject.config.exportScale,
      cacheBust: true,
      skipFonts: true,
    };
    try {
      let dataUrl: string;
      if (format === "webp") {
        const canvas = await toCanvas(exportRef.current, options);
        dataUrl = canvas.toDataURL("image/webp", 0.92);
      } else {
        dataUrl = await toPng(exportRef.current, options);
      }
      const link = document.createElement("a");
      const namePart = activeScreenshot
        ? slugify(activeScreenshot.name)
        : slugify(activeProject.config.tabTitle);
      link.download = `${namePart}-${activeProject.config.exportScale}x.${format}`;
      link.href = dataUrl;
      link.click();
      setShowExportDialog(false);
    } catch {
      setErrorMsg(
        `Could not export ${format.toUpperCase()}. Try a smaller scale or different image.`
      );
    } finally {
      setExporting(false);
    }
  };

  const handleCopyPng = async () => {
    if (!exportRef.current) return;
    setExporting(true);
    setErrorMsg(null);
    try {
      const blob = await toBlob(exportRef.current, {
        pixelRatio: activeProject.config.exportScale,
        cacheBust: true,
        skipFonts: true,
      });
      if (!blob) throw new Error("Empty blob");
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMsg(
        "Clipboard copy is blocked in this browser context. Use Export PNG instead."
      );
    } finally {
      setExporting(false);
    }
  };

  const handleBulkExportZip = async () => {
    if (modeScreenshots.length === 0) return;
    setExporting(true);
    setErrorMsg(null);
    const total = modeScreenshots.length;
    const format = activeProject.config.exportFormat ?? "png";
    setBulkProgress({ current: 0, total });

    try {
      const zip = new JSZip();
      for (let i = 0; i < total; i++) {
        const shot = modeScreenshots[i];
        setBulkProgress({ current: i + 1, total });
        setBulkImageUrl(shot.dataUrl);

        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r))
        );

        if (!bulkExportRef.current) continue;
        const options = {
          pixelRatio: activeProject.config.exportScale,
          cacheBust: true,
          skipFonts: true,
        };
        let blob: Blob | null = null;
        if (format === "webp") {
          const canvas = await toCanvas(bulkExportRef.current, options);
          blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, "image/webp", 0.92)
          );
        } else {
          blob = await toBlob(bulkExportRef.current, options);
        }
        if (blob) {
          const indexPrefix = String(i + 1).padStart(2, "0");
          zip.file(`${indexPrefix}-${slugify(shot.name)}.${format}`, blob);
        }
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${slugify(activeProject.name)}-mockups-${activeProject.config.exportScale}x.zip`;
      link.click();
      URL.revokeObjectURL(url);
      setShowExportDialog(false);
    } catch {
      setErrorMsg("Bulk export failed. Try reducing export scale.");
    } finally {
      setBulkImageUrl(null);
      setBulkProgress(null);
      setExporting(false);
    }
  };

  if (hydrated && !matchedProject) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center bg-muted/30">
        <div className="space-y-1">
          <h1 className="text-lg font-semibold">Project not found</h1>
          <p className="text-sm text-muted-foreground">
            This project may have been deleted or the URL is invalid.
          </p>
        </div>
        <Link href="/">
          <Button size="sm">
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Back to dashboard
          </Button>
        </Link>
      </div>
    );
  }

  const { config } = activeProject;
  const showBg = config.showBackground ?? true;
  const isMobile = config.deviceFrame === "mobile";
  const showMobileFrame = config.showMobileFrame ?? true;
  const showMonitor =
    config.showMonitorFrame ??
    (config.deviceFrame === "monitor" ||
      (config.deviceFrame as string) === "laptop");
  const showBrowser = config.showBrowserFrame ?? true;
  const frameConfig = showMonitor
    ? { ...config, borderRadius: 4, showBrowserFrame: showBrowser }
    : { ...config, showBrowserFrame: showBrowser };
  const activePreset = BACKDROP_PRESETS.find(
    (p) => p.id === config.backdropId
  );
  const backdropBackground = !showBg
    ? "transparent"
    : config.backdropId === "custom"
      ? config.customBgColor
      : (activePreset?.background ?? "transparent");
  const effectivePadding = showBg ? config.padding : 0;
  const isTransparentExport = !showBg || Boolean(activePreset?.isTransparent);

  const mobileDimensions = getMobileScreenDimensions(config);
  const canonicalFrameWidth = isMobile
    ? mobileDimensions.width +
      (showMobileFrame ? (MOBILE_BEZEL + MOBILE_BUTTON_OVERHANG) * 2 : 0)
    : 1200;
  const canonicalTotalWidth = canonicalFrameWidth + effectivePadding * 2;
  const canonicalViewportHeight = isMobile
    ? mobileDimensions.height + (showMobileFrame ? MOBILE_BEZEL * 2 : 0)
    : config.aspectRatio === "4:3"
      ? canonicalFrameWidth * 0.75
      : config.aspectRatio === "1:1"
        ? canonicalFrameWidth
        : canonicalFrameWidth * (9 / 16);
  const canonicalTotalHeight = isMobile
    ? canonicalViewportHeight + effectivePadding * 2
    : canonicalViewportHeight +
      (showBrowser ? (config.showTabBar ? 38 : 0) + 40 : 0) +
      (showMonitor ? 82 : 0) +
      effectivePadding * 2;

  const availW = Math.max(200, stageSize.width - 48);
  const availH = Math.max(200, stageSize.height - 48);
  const previewScale = Math.min(
    1,
    availW / canonicalTotalWidth,
    availH / canonicalTotalHeight
  );

  return (
    <div className="h-screen w-full flex flex-col overflow-hidden bg-background">
      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) {
            void addScreenshotFiles(e.target.files);
          }
          e.target.value = "";
        }}
      />
      <input
        ref={faviconInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (file && file.type.startsWith("image/")) {
            updateConfig({ faviconUrl: await fileToDataUrl(file) });
          }
          e.target.value = "";
        }}
      />

      {/* Top Studio Header */}
      <header className="h-13 shrink-0 border-b px-4 flex items-center justify-between gap-3 bg-background">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link href="/">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
              Projects
            </Button>
          </Link>

          {/* Project Switcher */}
          <div className="flex items-center gap-1.5 pl-2 border-l">
            <Select
              value={activeProject.id}
              onValueChange={(id) => {
                if (id && id !== activeProject.id) {
                  const target = projects.find((p) => p.id === id);
                  if (target) {
                    setActiveProjectId(target.id);
                    router.push(`/${target.slug}`);
                  }
                }
              }}
            >
              <SelectTrigger className="h-8 w-[160px] sm:w-[210px] text-xs font-medium">
                <SelectValue>
                  {activeProject.name} (
                  {desktopScreenshots.length + mobileScreenshots.length})
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {projects.map((proj) => (
                  <SelectItem key={proj.id} value={proj.id} className="text-xs">
                    {proj.name} (
                    {proj.screenshots.length +
                      (proj.mobileScreenshots?.length ?? 0)}
                    )
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 px-2.5 text-xs"
              onClick={() => setShowNewProject(true)}
            >
              <FolderPlus className="w-3.5 h-3.5 sm:mr-1.5" />
              <span className="hidden sm:inline">New project</span>
            </Button>

            {projects.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                onClick={handleDeleteProject}
                aria-label="Delete project"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        </div>

        {/* Desktop / Mobile Mode Switcher */}
        <Tabs
          value={isMobile ? "mobile" : "desktop"}
          onValueChange={(val) => {
            if (val === "mobile") {
              updateConfig({ deviceFrame: "mobile" });
            } else {
              updateConfig({
                deviceFrame: showMonitor ? "monitor" : "browser",
              });
            }
          }}
        >
          <TabsList className="h-8">
            <TabsTrigger value="desktop" className="text-xs px-2.5 gap-1.5">
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop</span>
              <span className="text-[10px] text-muted-foreground tabular-nums">
                ({desktopScreenshots.length})
              </span>
            </TabsTrigger>
            <TabsTrigger value="mobile" className="text-xs px-2.5 gap-1.5">
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
              <span className="text-[10px] text-muted-foreground tabular-nums">
                ({mobileScreenshots.length})
              </span>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setErrorMsg(null);
              setShowExportDialog(true);
            }}
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Export
          </Button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Left Stage + Filmstrip */}
        <div className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden">
          <main
            ref={stageRef}
            className="relative flex-1 min-h-0 overflow-hidden flex items-center justify-center p-6 bg-muted/40"
            style={{
              backgroundImage:
                "radial-gradient(circle, rgba(15,23,42,0.08) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
            onDragOver={(e) => {
              if (draggedShotId || !e.dataTransfer.types.includes("Files")) return;
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                setIsDragging(false);
              }
            }}
            onDrop={handleDrop}
          >
            {isDragging && (
              <div className="absolute inset-4 z-20 rounded-xl border-2 border-dashed border-foreground/40 bg-background/80 backdrop-blur-xs flex flex-col items-center justify-center gap-2 pointer-events-none">
                <Upload className="w-8 h-8 text-foreground" />
                <p className="text-sm font-medium">
                  Release to add screenshots to {activeProject.name}
                </p>
              </div>
            )}

            <div
              className="relative shrink-0"
              style={{
                width: `${canonicalTotalWidth * previewScale}px`,
                height: `${canonicalTotalHeight * previewScale}px`,
              }}
            >
              <div
                style={{
                  width: `${canonicalTotalWidth}px`,
                  transform: `scale(${previewScale})`,
                  transformOrigin: "top left",
                  ...(isTransparentExport
                    ? {
                        background:
                          "repeating-conic-gradient(#e4e4e7 0% 25%, #ffffff 0% 50%) 50% / 16px 16px",
                      }
                    : {}),
                }}
              >
                <div
                  ref={exportRef}
                  className="w-full flex items-center justify-center transition-[padding] duration-150"
                  style={{
                    background: backdropBackground,
                    padding: `${effectivePadding}px`,
                  }}
                >
                  {isMobile ? (
                    <MobileFrame
                      config={config}
                      imageUrl={activeScreenshot?.dataUrl ?? null}
                      onUploadClick={() => fileInputRef.current?.click()}
                    />
                  ) : showMonitor ? (
                    <MonitorFrame shadow={config.shadow} showShadow={showBg}>
                      <ChromeBrowserFrame
                        config={frameConfig}
                        imageUrl={activeScreenshot?.dataUrl ?? null}
                        onUploadClick={() => fileInputRef.current?.click()}
                      />
                    </MonitorFrame>
                  ) : (
                    <ChromeBrowserFrame
                      config={frameConfig}
                      imageUrl={activeScreenshot?.dataUrl ?? null}
                      onUploadClick={() => fileInputRef.current?.click()}
                    />
                  )}
                </div>
              </div>
            </div>
          </main>

          {/* Multi-Screenshot Filmstrip */}
          {modeScreenshots.length > 0 && (
            <ScrollArea className="h-24 shrink-0 border-t bg-background">
              <div className="h-24 px-4 flex items-center gap-3">
              {modeScreenshots.map((shot, idx) => {
                const isSelected = shot.id === activeScreenshot?.id;
                const isDragged = shot.id === draggedShotId;
                const isDragOver =
                  shot.id === dragOverShotId && draggedShotId !== shot.id;
                const draggedIdx = draggedShotId
                  ? modeScreenshots.findIndex((s) => s.id === draggedShotId)
                  : -1;
                const insertAfter = isDragOver && draggedIdx < idx;
                const insertBefore = isDragOver && draggedIdx > idx;
                return (
                  <div
                    key={shot.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", shot.id);
                      setDraggedShotId(shot.id);
                    }}
                    onDragOver={(e) => {
                      if (!draggedShotId || draggedShotId === shot.id) return;
                      e.preventDefault();
                      e.dataTransfer.dropEffect = "move";
                      if (dragOverShotId !== shot.id) {
                        setDragOverShotId(shot.id);
                      }
                    }}
                    onDragLeave={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                        setDragOverShotId((prev) =>
                          prev === shot.id ? null : prev
                        );
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      const sourceId =
                        draggedShotId ?? e.dataTransfer.getData("text/plain");
                      if (sourceId && sourceId !== shot.id) {
                        updateActiveProject((p) => {
                          const isMobileMode = p.config.deviceFrame === "mobile";
                          const list = [
                            ...(isMobileMode
                              ? (p.mobileScreenshots ?? [])
                              : p.screenshots),
                          ];
                          const fromIdx = list.findIndex(
                            (s) => s.id === sourceId
                          );
                          const toIdx = list.findIndex((s) => s.id === shot.id);
                          if (fromIdx === -1 || toIdx === -1) return p;
                          const [moved] = list.splice(fromIdx, 1);
                          list.splice(toIdx, 0, moved);
                          return isMobileMode
                            ? { ...p, mobileScreenshots: list }
                            : { ...p, screenshots: list };
                        });
                      }
                      setDraggedShotId(null);
                      setDragOverShotId(null);
                    }}
                    onDragEnd={() => {
                      setDraggedShotId(null);
                      setDragOverShotId(null);
                    }}
                    className={`group relative h-16 w-28 shrink-0 rounded-md border overflow-hidden transition-all ${
                      isDragged ? "opacity-40 scale-95" : ""
                    } ${
                      insertBefore
                        ? "border-l-2 border-l-foreground"
                        : insertAfter
                          ? "border-r-2 border-r-foreground"
                          : ""
                    } ${
                      isDragOver
                        ? "ring-2 ring-foreground/60 ring-offset-2 ring-offset-background"
                        : isSelected
                          ? "ring-2 ring-foreground ring-offset-2 ring-offset-background border-foreground"
                          : "border-border hover:border-foreground/50 opacity-80 hover:opacity-100"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveProject((p) =>
                          p.config.deviceFrame === "mobile"
                            ? { ...p, activeMobileScreenshotId: shot.id }
                            : { ...p, activeScreenshotId: shot.id }
                        )
                      }
                      className="w-full h-full block cursor-grab active:cursor-grabbing"
                      aria-label={`Select screenshot ${shot.name}`}
                      title="Click to select, drag to reorder"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={shot.dataUrl}
                        alt={shot.name}
                        draggable={false}
                        className="w-full h-full object-cover pointer-events-none"
                      />
                    </button>
                    <span className="absolute bottom-1 left-1 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-medium text-white leading-none pointer-events-none">
                      {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateActiveProject((p) => {
                          if (p.config.deviceFrame === "mobile") {
                            const remaining = (
                              p.mobileScreenshots ?? []
                            ).filter((s) => s.id !== shot.id);
                            return {
                              ...p,
                              mobileScreenshots: remaining,
                              activeMobileScreenshotId:
                                p.activeMobileScreenshotId === shot.id
                                  ? (remaining[0]?.id ?? null)
                                  : p.activeMobileScreenshotId,
                            };
                          }
                          const remaining = p.screenshots.filter(
                            (s) => s.id !== shot.id
                          );
                          return {
                            ...p,
                            screenshots: remaining,
                            activeScreenshotId:
                              p.activeScreenshotId === shot.id
                                ? (remaining[0]?.id ?? null)
                                : p.activeScreenshotId,
                          };
                        });
                      }}
                      className="absolute top-1 right-1 w-4 h-4 rounded-full bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      aria-label={`Remove ${shot.name}`}
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-16 w-24 shrink-0 rounded-md border border-dashed border-border hover:border-foreground/40 hover:bg-muted/50 flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                <ImagePlus className="w-4 h-4" />
                <span className="text-[11px] font-medium">Add more</span>
              </button>
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          )}
        </div>

        {/* Right Inspector Sidebar */}
        <InspectorSidebar
          project={activeProject}
          canDeleteProject={projects.length > 1}
          onProjectNameChange={(name) =>
            setProjects((prev) =>
              prev.map((p) => {
                if (p.id !== activeProject.id) return p;
                const nextSlug = name.trim()
                  ? getUniqueProjectSlug(name, prev, p.id)
                  : p.slug;
                return {
                  ...p,
                  name,
                  slug: nextSlug,
                  updatedAt: Date.now(),
                };
              })
            )
          }
          onChange={updateConfig}
          onUploadClick={() => fileInputRef.current?.click()}
          onFaviconUploadClick={() => faviconInputRef.current?.click()}
          onClearScreenshots={() =>
            updateActiveProject((p) =>
              p.config.deviceFrame === "mobile"
                ? {
                    ...p,
                    mobileScreenshots: [],
                    activeMobileScreenshotId: null,
                  }
                : {
                    ...p,
                    screenshots: [],
                    activeScreenshotId: null,
                  }
            )
          }
          onDeleteProject={handleDeleteProject}
          onReset={() => updateConfig(DEFAULT_MOCKUP_CONFIG)}
        />
      </div>

      <ExportDialog
        open={showExportDialog}
        onClose={() => {
          if (!exporting) setShowExportDialog(false);
        }}
        config={config}
        screenshotCount={modeScreenshots.length}
        exporting={exporting}
        copied={copied}
        bulkProgress={bulkProgress}
        errorMsg={errorMsg}
        onChangeConfig={updateConfig}
        onExportSingle={handleDownloadImage}
        onExportBulkZip={handleBulkExportZip}
        onCopyPng={handleCopyPng}
      />

      <NewProjectDialog
        open={showNewProject}
        onClose={() => setShowNewProject(false)}
        onCreate={handleCreateProject}
      />

      {/* Offscreen Bulk Export Renderer */}
      {bulkImageUrl && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            left: "-99999px",
            top: 0,
            width: isMobile ? `${canonicalTotalWidth}px` : "1120px",
            pointerEvents: "none",
          }}
        >
          <div
            ref={bulkExportRef}
            className="w-full flex items-center justify-center"
            style={{
              background: backdropBackground,
              padding: `${effectivePadding}px`,
            }}
          >
            {isMobile ? (
              <MobileFrame config={config} imageUrl={bulkImageUrl} />
            ) : showMonitor ? (
              <MonitorFrame shadow={config.shadow} showShadow={showBg}>
                <ChromeBrowserFrame
                  config={frameConfig}
                  imageUrl={bulkImageUrl}
                />
              </MonitorFrame>
            ) : (
              <ChromeBrowserFrame config={frameConfig} imageUrl={bulkImageUrl} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

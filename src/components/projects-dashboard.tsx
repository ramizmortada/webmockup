"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  FolderPlus,
  Globe,
  Images,
  Monitor,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { NewProjectDialog } from "@/components/new-project-dialog";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  loadProjectsAsync,
  saveProjectsAsync,
} from "@/lib/projects-storage";
import {
  getUniqueProjectSlug,
  INITIAL_PROJECT,
  MockupProject,
} from "@/types/mockup";

export function ProjectsDashboard() {
  const router = useRouter();
  const [projects, setProjects] = useState<MockupProject[]>([INITIAL_PROJECT]);
  const [hydrated, setHydrated] = useState(false);
  const [showNewProject, setShowNewProject] = useState(false);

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

  const handleCreateProject = (project: MockupProject) => {
    const uniqueProject: MockupProject = {
      ...project,
      slug: getUniqueProjectSlug(project.name, projects, project.id),
    };
    const next = [uniqueProject, ...projects];
    setProjects(next);
    void saveProjectsAsync(next);
    setShowNewProject(false);
    router.push(`/${uniqueProject.slug}`);
  };

  const handleDeleteProject = (id: string) => {
    const next = projects.filter((p) => p.id !== id);
    setProjects(next);
    void saveProjectsAsync(next);
  };

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      {/* Header */}
      <header className="h-14 border-b bg-background px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-foreground text-background flex items-center justify-center">
            <Monitor className="w-4 h-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight">
            WebMockup
          </span>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button
            type="button"
            size="sm"
            onClick={() => setShowNewProject(true)}
          >
            <FolderPlus className="w-4 h-4 mr-1.5" />
            New project
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
            <p className="text-sm text-muted-foreground">
              Each project keeps its own tab title, URL, favicon, framing style,
              and screenshots.
            </p>
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-background p-12 text-center space-y-3">
            <p className="text-sm font-medium">No projects yet</p>
            <p className="text-xs text-muted-foreground">
              Create a project to start framing your screenshots.
            </p>
            <Button
              type="button"
              size="sm"
              onClick={() => setShowNewProject(true)}
            >
              <FolderPlus className="w-4 h-4 mr-1.5" />
              Create project
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((project) => {
              const mobileShots = project.mobileScreenshots ?? [];
              const desktopShots = project.screenshots;
              const isMobileProject = project.config.deviceFrame === "mobile";
              const primaryShots = isMobileProject ? mobileShots : desktopShots;
              const primaryActiveId = isMobileProject
                ? project.activeMobileScreenshotId
                : project.activeScreenshotId;
              const fallbackShots = isMobileProject ? desktopShots : mobileShots;
              const coverShot =
                primaryShots.find((s) => s.id === primaryActiveId) ??
                primaryShots[0] ??
                fallbackShots[0];
              const totalScreenshots = desktopShots.length + mobileShots.length;
              const isDark = project.config.theme === "dark";

              return (
                <div
                  key={project.id}
                  className="group relative rounded-xl border bg-background overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
                >
                  <Link
                    href={`/${project.slug}`}
                    className="block flex-1 focus:outline-none"
                  >
                    {/* Mini Browser Preview */}
                    <div
                      className="h-44 p-4 flex items-center justify-center overflow-hidden border-b"
                      style={{
                        background:
                          project.config.backdropId === "sage-mist"
                            ? "linear-gradient(135deg, #e3ece9 0%, #c8d8d3 100%)"
                            : "#f3f4f6",
                      }}
                    >
                      <div
                        className="w-full h-full rounded-lg overflow-hidden border shadow-sm flex flex-col"
                        style={{
                          backgroundColor: isDark ? "#18191b" : "#ffffff",
                          borderColor: isDark
                            ? "rgba(255,255,255,0.12)"
                            : "rgba(15,23,42,0.08)",
                        }}
                      >
                        {/* Mini Chrome Top */}
                        <div
                          className="h-5 px-2 flex items-center gap-1.5 shrink-0"
                          style={{
                            backgroundColor: isDark ? "#202124" : "#d6e0dd",
                          }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#ff5f57]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#febc2e]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#28c840]" />
                          <div
                            className="ml-1 h-4 px-2 rounded-t-md flex items-center gap-1.5 max-w-[130px]"
                            style={{
                              backgroundColor: isDark ? "#35363a" : "#ffffff",
                            }}
                          >
                            {project.config.faviconUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={project.config.faviconUrl}
                                alt=""
                                className="w-2.5 h-2.5 rounded-[2px] object-contain shrink-0"
                              />
                            ) : (
                              <Globe className="w-2.5 h-2.5 text-muted-foreground shrink-0" />
                            )}
                            <span
                              className="text-[9px] truncate"
                              style={{
                                color: isDark ? "#e8eaed" : "#202124",
                              }}
                            >
                              {project.config.tabTitle || "New Tab"}
                            </span>
                          </div>
                        </div>

                        {/* Mini Viewport */}
                        <div className="flex-1 min-h-0 flex items-center justify-center overflow-hidden">
                          {coverShot ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={coverShot.dataUrl}
                              alt={project.name}
                              className="w-full h-full object-cover object-top"
                            />
                          ) : (
                            <span className="text-[11px] text-muted-foreground">
                              No screenshots yet
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-4 pb-2 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-sm font-semibold tracking-tight truncate">
                          {project.name}
                        </h2>
                        <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:translate-x-0.5 group-hover:text-foreground transition-all shrink-0" />
                      </div>
                      <p className="text-xs text-muted-foreground font-mono truncate">
                        {project.config.url}
                      </p>
                    </div>
                  </Link>

                  {/* Card Footer */}
                  <div className="px-4 pb-3 pt-1 flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <Images className="w-3.5 h-3.5" />
                      <span>
                        {totalScreenshots}{" "}
                        {totalScreenshots === 1
                          ? "screenshot"
                          : "screenshots"}
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive"
                      onClick={() => handleDeleteProject(project.id)}
                      aria-label={`Delete ${project.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <NewProjectDialog
        open={showNewProject}
        onClose={() => setShowNewProject(false)}
        onCreate={handleCreateProject}
      />
    </div>
  );
}

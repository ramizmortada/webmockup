"use client";

import React from "react";
import {
  BACKDROP_PRESETS,
  AspectPreset,
  ImageFit,
  MOBILE_SIZE_PRESETS,
  MockupConfig,
  MockupProject,
  ShadowLevel,
} from "@/types/mockup";
import {
  getMobileScreenDimensions,
  MOBILE_MAX_HEIGHT,
  MOBILE_MAX_WIDTH,
  MOBILE_MIN_HEIGHT,
  MOBILE_MIN_WIDTH,
} from "@/components/mobile-frame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Globe, ImagePlus, RotateCcw, Trash2 } from "lucide-react";

interface InspectorSidebarProps {
  project: MockupProject;
  canDeleteProject: boolean;
  onProjectNameChange: (name: string) => void;
  onChange: (patch: Partial<MockupConfig>) => void;
  onUploadClick: () => void;
  onFaviconUploadClick: () => void;
  onClearScreenshots: () => void;
  onDeleteProject: () => void;
  onReset: () => void;
}

export function InspectorSidebar({
  project,
  canDeleteProject,
  onProjectNameChange,
  onChange,
  onUploadClick,
  onFaviconUploadClick,
  onClearScreenshots,
  onDeleteProject,
  onReset,
}: InspectorSidebarProps) {
  const { config } = project;
  const isMobile = config.deviceFrame === "mobile";
  const screenshots = isMobile
    ? (project.mobileScreenshots ?? [])
    : project.screenshots;
  const showMobileFrame = config.showMobileFrame ?? true;
  const showMonitorFrame =
    config.showMonitorFrame ??
    (config.deviceFrame === "monitor" ||
      (config.deviceFrame as string) === "laptop");
  const showBrowserFrame = config.showBrowserFrame ?? true;
  const mobileDimensions = getMobileScreenDimensions(config);
  const activeMobilePreset =
    MOBILE_SIZE_PRESETS.find(
      (preset) =>
        preset.width === mobileDimensions.width &&
        preset.height === mobileDimensions.height
    )?.id ?? "";

  return (
    <aside className="w-full lg:w-[340px] shrink-0 border-t lg:border-t-0 lg:border-l bg-background flex flex-col h-full overflow-hidden">
      <div className="px-4 py-3 border-b flex items-center justify-between">
        <span className="text-sm font-semibold tracking-tight">Inspector</span>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs text-muted-foreground"
                onClick={onReset}
              />
            }
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1" />
            Reset style
          </TooltipTrigger>
          <TooltipContent>Restore default frame &amp; canvas style</TooltipContent>
        </Tooltip>
      </div>

      <Tabs defaultValue="project" className="flex-1 flex flex-col min-h-0">
        <div className="px-4 pt-3">
          <TabsList className="w-full grid grid-cols-3">
            <TabsTrigger value="project" className="text-xs">
              Project
            </TabsTrigger>
            <TabsTrigger value="device" className="text-xs">
              {isMobile ? "Mobile" : "Browser"}
            </TabsTrigger>
            <TabsTrigger value="canvas" className="text-xs">
              Canvas
            </TabsTrigger>
          </TabsList>
        </div>

        <ScrollArea className="flex-1 min-h-0">
          <div className="px-4 py-4">
          <TabsContent value="project" className="mt-0 space-y-5">
            {/* Screenshots Section */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium">
                  Screenshots ({screenshots.length})
                </Label>
                {screenshots.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearScreenshots}
                    className="text-xs text-muted-foreground hover:text-destructive inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Clear all
                  </button>
                )}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full justify-center"
                onClick={onUploadClick}
              >
                <ImagePlus className="w-3.5 h-3.5 mr-1.5" />
                Upload images
              </Button>

              {screenshots.length > 0 &&
                (isMobile || config.aspectRatio !== "auto") && (
                <div className="space-y-1.5 pt-1">
                  <Label className="text-xs text-muted-foreground">
                    Image fit
                  </Label>
                  <Tabs
                    value={config.imageFit}
                    onValueChange={(val) =>
                      onChange({ imageFit: val as ImageFit })
                    }
                  >
                    <TabsList className="w-full grid grid-cols-3">
                      <TabsTrigger value="contain" className="text-xs">
                        Contain
                      </TabsTrigger>
                      <TabsTrigger value="cover" className="text-xs">
                        Cover
                      </TabsTrigger>
                      <TabsTrigger value="fill" className="text-xs">
                        Fill
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
              )}
            </div>

            <Separator />

            {/* Project Name */}
            <div className="space-y-1.5">
              <Label htmlFor="project-name" className="text-xs font-medium">
                Project name
              </Label>
              <Input
                id="project-name"
                value={project.name}
                onChange={(e) => onProjectNameChange(e.target.value)}
                placeholder={isMobile ? "My Mobile App" : "My Web App"}
                className="h-8 text-xs"
              />
            </div>

            {canDeleteProject && (
              <>
                <Separator />
                <div className="pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30"
                    onClick={onDeleteProject}
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                    Delete project
                  </Button>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="device" className="mt-0 space-y-5">
            {!isMobile && (
              <>
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="device-browser-frame"
                    className="text-xs font-medium"
                  >
                    Browser frame
                  </Label>
                  <Switch
                    id="device-browser-frame"
                    checked={showBrowserFrame}
                    onCheckedChange={(checked) =>
                      onChange({ showBrowserFrame: checked })
                    }
                  />
                </div>

                {showBrowserFrame && (
                  <>
                    <Separator />

                    {/* Browser Identity: Tab Title, URL, Favicon */}
                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="tab-title" className="text-xs font-medium">
                          Tab title
                        </Label>
                        <Input
                          id="tab-title"
                          value={config.tabTitle}
                          onChange={(e) => onChange({ tabTitle: e.target.value })}
                          placeholder="New Tab"
                          className="h-8 text-xs"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="address-url" className="text-xs font-medium">
                          Address bar URL
                        </Label>
                        <Input
                          id="address-url"
                          value={config.url}
                          onChange={(e) => onChange({ url: e.target.value })}
                          placeholder="https://yourapp.com"
                          className="h-8 text-xs font-mono"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-0.5">
                        <div className="flex items-center gap-2">
                          <Label className="text-xs font-medium">Favicon</Label>
                          {config.faviconUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={config.faviconUrl}
                              alt="Current favicon"
                              className="w-4 h-4 rounded-[3px] object-contain border"
                            />
                          ) : (
                            <span className="w-4 h-4 rounded-[3px] bg-muted flex items-center justify-center border">
                              <Globe className="w-2.5 h-2.5 text-muted-foreground" />
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          {config.faviconUrl && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-xs text-muted-foreground"
                              onClick={() => onChange({ faviconUrl: null })}
                            >
                              Remove
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 px-2.5 text-xs"
                            onClick={onFaviconUploadClick}
                          >
                            {config.faviconUrl ? "Change" : "Upload icon"}
                          </Button>
                        </div>
                      </div>
                    </div>

                    <Separator />
                  </>
                )}
              </>
            )}

            {isMobile ? (
              /* Mobile Status Bar & Frame Controls */
              <div className="space-y-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="mobile-time" className="text-xs font-medium">
                    Status bar time
                  </Label>
                  <Input
                    id="mobile-time"
                    value={config.mobileTime ?? "9:41"}
                    onChange={(e) => onChange({ mobileTime: e.target.value })}
                    placeholder="9:41"
                    maxLength={8}
                    className="h-8 text-xs tabular-nums"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium">Battery level</Label>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {config.mobileBattery ?? 100}%
                    </span>
                  </div>
                  <Slider
                    min={5}
                    max={100}
                    step={5}
                    value={[config.mobileBattery ?? 100]}
                    onValueChange={(val) =>
                      onChange({
                        mobileBattery: Array.isArray(val) ? val[0] : val,
                      })
                    }
                  />
                </div>

                <div className="flex items-center justify-between pt-0.5">
                  <Label htmlFor="mobile-frame-toggle" className="text-xs font-normal">
                    Mobile hardware frame
                  </Label>
                  <Switch
                    id="mobile-frame-toggle"
                    checked={showMobileFrame}
                    onCheckedChange={(checked) =>
                      onChange({ showMobileFrame: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="mockup-dark-mode" className="text-xs font-normal">
                    Dark status bar &amp; screen
                  </Label>
                  <Switch
                    id="mockup-dark-mode"
                    checked={config.theme === "dark"}
                    onCheckedChange={(checked) =>
                      onChange({ theme: checked ? "dark" : "light" })
                    }
                  />
                </div>

                {showMobileFrame && (
                  <div className="flex items-center justify-between">
                    <Label htmlFor="mobile-dynamic-island" className="text-xs font-normal">
                      Dynamic Island
                    </Label>
                    <Switch
                      id="mobile-dynamic-island"
                      checked={config.showDynamicIsland ?? true}
                      onCheckedChange={(checked) =>
                        onChange({ showDynamicIsland: checked })
                      }
                    />
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <Label htmlFor="mobile-auto-status-bg" className="text-xs font-normal">
                    Auto-match notification bar color
                  </Label>
                  <Switch
                    id="mobile-auto-status-bg"
                    checked={config.autoStatusBarColor ?? false}
                    onCheckedChange={(checked) =>
                      onChange({ autoStatusBarColor: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="mobile-home-indicator" className="text-xs font-normal">
                    Home indicator
                  </Label>
                  <Switch
                    id="mobile-home-indicator"
                    checked={config.showHomeIndicator ?? true}
                    onCheckedChange={(checked) =>
                      onChange({ showHomeIndicator: checked })
                    }
                  />
                </div>
              </div>
            ) : showBrowserFrame ? (
              /* Chrome Appearance */
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="mockup-dark-mode" className="text-xs font-normal">
                    Dark browser frame
                  </Label>
                  <Switch
                    id="mockup-dark-mode"
                    checked={config.theme === "dark"}
                    onCheckedChange={(checked) =>
                      onChange({ theme: checked ? "dark" : "light" })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="show-tabs" className="text-xs font-normal">
                    Show tab strip
                  </Label>
                  <Switch
                    id="show-tabs"
                    checked={config.showTabBar}
                    onCheckedChange={(checked) =>
                      onChange({ showTabBar: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="show-lights" className="text-xs font-normal">
                    macOS window controls
                  </Label>
                  <Switch
                    id="show-lights"
                    checked={config.showTrafficLights}
                    onCheckedChange={(checked) =>
                      onChange({ showTrafficLights: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="show-nav" className="text-xs font-normal">
                    Back, forward &amp; reload
                  </Label>
                  <Switch
                    id="show-nav"
                    checked={config.showNavControls}
                    onCheckedChange={(checked) =>
                      onChange({ showNavControls: checked })
                    }
                  />
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                Browser frame is turned off. Enable it above to customize the
                tab title, URL, favicon, and Chrome controls.
              </p>
            )}
          </TabsContent>

          <TabsContent value="canvas" className="mt-0 space-y-5">
            {/* Device Frame */}
            <div className="space-y-3">
              {!isMobile ? (
                <>
                  <Label className="text-xs font-medium">Desktop frames</Label>
                  <div className="flex items-center justify-between">
                    <Label
                      htmlFor="canvas-monitor-frame"
                      className="text-xs font-normal"
                    >
                      Monitor frame
                    </Label>
                    <Switch
                      id="canvas-monitor-frame"
                      checked={showMonitorFrame}
                      onCheckedChange={(checked) =>
                        onChange({ showMonitorFrame: checked })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label
                      htmlFor="canvas-browser-frame"
                      className="text-xs font-normal"
                    >
                      Browser frame
                    </Label>
                    <Switch
                      id="canvas-browser-frame"
                      checked={showBrowserFrame}
                      onCheckedChange={(checked) =>
                        onChange({ showBrowserFrame: checked })
                      }
                    />
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="canvas-mobile-frame"
                    className="text-xs font-medium"
                  >
                    Mobile hardware frame
                  </Label>
                  <Switch
                    id="canvas-mobile-frame"
                    checked={showMobileFrame}
                    onCheckedChange={(checked) =>
                      onChange({ showMobileFrame: checked })
                    }
                  />
                </div>
              )}
            </div>

            <Separator />

            {/* Background Toggle & Swatches */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="show-background" className="text-xs font-medium">
                  Outer background
                </Label>
                <Switch
                  id="show-background"
                  checked={config.showBackground ?? true}
                  onCheckedChange={(checked) =>
                    onChange({ showBackground: checked })
                  }
                />
              </div>

              {(config.showBackground ?? true) && (
                <>
                  <div className="grid grid-cols-4 gap-2">
                {BACKDROP_PRESETS.map((preset) => {
                  const active = config.backdropId === preset.id;
                  const swatchBg =
                    preset.id === "custom"
                      ? config.customBgColor
                      : preset.swatch;
                  return (
                    <Tooltip key={preset.id}>
                      <TooltipTrigger
                        render={
                          <button
                            type="button"
                            onClick={() => onChange({ backdropId: preset.id })}
                            className={`h-9 rounded-md border transition-all cursor-pointer ${
                              active
                                ? "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                                : "border-border hover:scale-[1.03]"
                            }`}
                            style={{ background: swatchBg }}
                            aria-label={preset.name}
                          />
                        }
                      />
                      <TooltipContent>{preset.name}</TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>

                  {config.backdropId === "custom" && (
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="color"
                        value={config.customBgColor}
                        onChange={(e) =>
                          onChange({ customBgColor: e.target.value })
                        }
                        className="w-8 h-8 rounded border border-border cursor-pointer bg-transparent p-0.5"
                        aria-label="Custom background color"
                      />
                      <Input
                        value={config.customBgColor}
                        onChange={(e) =>
                          onChange({ customBgColor: e.target.value })
                        }
                        className="h-8 text-xs font-mono"
                      />
                    </div>
                  )}
                </>
              )}
            </div>

            <Separator />

            {/* Frame Geometry */}
            <div className="space-y-4">
              {(config.showBackground ?? true) && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium">
                      Canvas padding
                    </Label>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {config.padding}px
                    </span>
                  </div>
                  <Slider
                    min={0}
                    max={96}
                    step={4}
                    value={[config.padding]}
                    onValueChange={(val) =>
                      onChange({
                        padding: Array.isArray(val) ? val[0] : val,
                      })
                    }
                  />
                </div>
              )}

              {(!isMobile || !showMobileFrame) && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium">Corner radius</Label>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {config.borderRadius}px
                    </span>
                  </div>
                  <Slider
                    min={0}
                    max={24}
                    step={2}
                    value={[config.borderRadius]}
                    onValueChange={(val) =>
                      onChange({
                        borderRadius: Array.isArray(val) ? val[0] : val,
                      })
                    }
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Window shadow</Label>
                <Tabs
                  value={config.shadow}
                  onValueChange={(val) =>
                    onChange({ shadow: val as ShadowLevel })
                  }
                >
                  <TabsList className="w-full grid grid-cols-4">
                    <TabsTrigger value="none" className="text-xs">
                      None
                    </TabsTrigger>
                    <TabsTrigger value="soft" className="text-xs">
                      Soft
                    </TabsTrigger>
                    <TabsTrigger value="elevated" className="text-xs">
                      High
                    </TabsTrigger>
                    <TabsTrigger value="studio" className="text-xs">
                      Deep
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              {isMobile ? (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-medium">Mobile size</Label>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {mobileDimensions.width} × {mobileDimensions.height}
                      </span>
                    </div>
                    <Tabs
                      value={activeMobilePreset}
                      onValueChange={(val) => {
                        const preset = MOBILE_SIZE_PRESETS.find(
                          (p) => p.id === val
                        );
                        if (preset) {
                          onChange({
                            mobileWidth: preset.width,
                            mobileHeight: preset.height,
                          });
                        }
                      }}
                    >
                      <TabsList className="w-full grid grid-cols-3">
                        {MOBILE_SIZE_PRESETS.map((preset) => (
                          <TabsTrigger
                            key={preset.id}
                            value={preset.id}
                            className="text-xs"
                          >
                            {preset.name}
                          </TabsTrigger>
                        ))}
                      </TabsList>
                    </Tabs>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-normal text-muted-foreground">
                        Width
                      </Label>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {mobileDimensions.width}px
                      </span>
                    </div>
                    <Slider
                      min={MOBILE_MIN_WIDTH}
                      max={MOBILE_MAX_WIDTH}
                      step={2}
                      value={[mobileDimensions.width]}
                      onValueChange={(val) =>
                        onChange({
                          mobileWidth: Array.isArray(val) ? val[0] : val,
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-normal text-muted-foreground">
                        Height
                      </Label>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {mobileDimensions.height}px
                      </span>
                    </div>
                    <Slider
                      min={MOBILE_MIN_HEIGHT}
                      max={MOBILE_MAX_HEIGHT}
                      step={4}
                      value={[mobileDimensions.height]}
                      onValueChange={(val) =>
                        onChange({
                          mobileHeight: Array.isArray(val) ? val[0] : val,
                        })
                      }
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Aspect ratio</Label>
                  <Tabs
                    value={config.aspectRatio}
                    onValueChange={(val) =>
                      onChange({ aspectRatio: val as AspectPreset })
                    }
                  >
                    <TabsList className="w-full grid grid-cols-4">
                      <TabsTrigger value="16:9" className="text-xs">
                        16:9
                      </TabsTrigger>
                      <TabsTrigger value="4:3" className="text-xs">
                        4:3
                      </TabsTrigger>
                      <TabsTrigger value="1:1" className="text-xs">
                        1:1
                      </TabsTrigger>
                      <TabsTrigger value="auto" className="text-xs">
                        Auto
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
              )}
            </div>
          </TabsContent>
          </div>
        </ScrollArea>
      </Tabs>
    </aside>
  );
}

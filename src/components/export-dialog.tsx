"use client";

import React, { useState } from "react";
import {
  Check,
  Copy,
  Download,
  Loader2,
  Package,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExportFormat, ExportScale, MockupConfig } from "@/types/mockup";

interface ExportDialogProps {
  open: boolean;
  onClose: () => void;
  config: MockupConfig;
  screenshotCount: number;
  exporting: boolean;
  copied: boolean;
  bulkProgress: { current: number; total: number } | null;
  errorMsg: string | null;
  onChangeConfig: (patch: Partial<MockupConfig>) => void;
  onExportSingle: () => void;
  onExportBulkZip: () => void;
  onCopyPng: () => void;
}

export function ExportDialog({
  open,
  onClose,
  config,
  screenshotCount,
  exporting,
  copied,
  bulkProgress,
  errorMsg,
  onChangeConfig,
  onExportSingle,
  onExportBulkZip,
  onCopyPng,
}: ExportDialogProps) {
  const [scope, setScope] = useState<"single" | "all">("single");

  if (!open) return null;

  const format = config.exportFormat ?? "png";
  const showBulkOption = screenshotCount > 1;
  const effectiveScope = showBulkOption ? scope : "single";

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border bg-background p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold tracking-tight">
              Export mockup
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Choose format, resolution, and framing options.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground cursor-pointer"
            aria-label="Close export dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Format</Label>
              <Tabs
                value={format}
                onValueChange={(val) =>
                  onChangeConfig({ exportFormat: val as ExportFormat })
                }
              >
                <TabsList className="w-full grid grid-cols-2">
                  <TabsTrigger value="png" className="text-xs">
                    PNG
                  </TabsTrigger>
                  <TabsTrigger value="webp" className="text-xs">
                    WEBP
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Resolution</Label>
              <Tabs
                value={String(config.exportScale)}
                onValueChange={(val) =>
                  onChangeConfig({ exportScale: Number(val) as ExportScale })
                }
              >
                <TabsList className="w-full grid grid-cols-3">
                  <TabsTrigger value="1" className="text-xs">
                    1x
                  </TabsTrigger>
                  <TabsTrigger value="2" className="text-xs">
                    2x
                  </TabsTrigger>
                  <TabsTrigger value="3" className="text-xs">
                    3x
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border px-3 py-2.5">
            <div>
              <Label
                htmlFor="export-show-bg"
                className="text-xs font-medium cursor-pointer"
              >
                Include outer background
              </Label>
              <p className="text-[11px] text-muted-foreground">
                Turn off to export only the browser frame and image
              </p>
            </div>
            <Switch
              id="export-show-bg"
              checked={config.showBackground ?? true}
              onCheckedChange={(checked) =>
                onChangeConfig({ showBackground: checked })
              }
            />
          </div>

          {showBulkOption && (
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Export scope</Label>
              <Tabs
                value={effectiveScope}
                onValueChange={(val) => setScope(val as "single" | "all")}
              >
                <TabsList className="w-full grid grid-cols-2">
                  <TabsTrigger value="single" className="text-xs">
                    Current (.{format})
                  </TabsTrigger>
                  <TabsTrigger value="all" className="text-xs">
                    All {screenshotCount} (.zip)
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          )}

          {errorMsg && (
            <p className="text-xs text-destructive">{errorMsg}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={exporting}
            onClick={onCopyPng}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                Copied PNG
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 mr-1.5" />
                Copy PNG
              </>
            )}
          </Button>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClose}
              disabled={exporting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={exporting}
              onClick={
                effectiveScope === "all" ? onExportBulkZip : onExportSingle
              }
            >
              {bulkProgress ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                  Exporting {bulkProgress.current}/{bulkProgress.total}
                </>
              ) : effectiveScope === "all" ? (
                <>
                  <Package className="w-3.5 h-3.5 mr-1.5" />
                  Download ZIP ({screenshotCount})
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                  Download {config.exportScale}x {format.toUpperCase()}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

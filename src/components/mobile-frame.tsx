"use client";

import React, { useEffect, useState } from "react";
import { ImagePlus } from "lucide-react";
import { MockupConfig, SHADOW_STYLES } from "@/types/mockup";

interface MobileFrameProps {
  config: MockupConfig;
  imageUrl: string | null;
  onUploadClick?: () => void;
}

const MOBILE_FONT_FAMILY =
  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export const MOBILE_SCREEN_WIDTH = 390;
export const MOBILE_SCREEN_HEIGHT = 844;
export const MOBILE_MIN_WIDTH = 320;
export const MOBILE_MAX_WIDTH = 540;
export const MOBILE_MIN_HEIGHT = 560;
export const MOBILE_MAX_HEIGHT = 1100;
export const MOBILE_BEZEL = 10;
export const MOBILE_BUTTON_OVERHANG = 3;

export function getMobileScreenDimensions(
  config: Pick<MockupConfig, "mobileWidth" | "mobileHeight">
) {
  const width = Math.max(
    MOBILE_MIN_WIDTH,
    Math.min(MOBILE_MAX_WIDTH, config.mobileWidth ?? MOBILE_SCREEN_WIDTH)
  );
  const height = Math.max(
    MOBILE_MIN_HEIGHT,
    Math.min(MOBILE_MAX_HEIGHT, config.mobileHeight ?? MOBILE_SCREEN_HEIGHT)
  );
  return { width, height };
}

interface ExtractedTopColor {
  imageUrl: string;
  background: string;
  isDarkBg: boolean;
}

const topColorCache = new Map<string, ExtractedTopColor>();

function extractProminentTopColor(
  imageUrl: string,
  onResult: (result: ExtractedTopColor) => void
): () => void {
  let cancelled = false;
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    if (cancelled) return;
    try {
      const sampleW = 64;
      const sampleH = 12;
      const canvas = document.createElement("canvas");
      canvas.width = sampleW;
      canvas.height = sampleH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const sourceH = Math.max(1, Math.round(img.naturalHeight * 0.08));
      ctx.drawImage(img, 0, 0, img.naturalWidth, sourceH, 0, 0, sampleW, sampleH);
      const { data } = ctx.getImageData(0, 0, sampleW, sampleH);

      const buckets = new Map<
        number,
        { count: number; r: number; g: number; b: number }
      >();

      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
        const existing = buckets.get(key);
        if (existing) {
          existing.count += 1;
          existing.r += r;
          existing.g += g;
          existing.b += b;
        } else {
          buckets.set(key, { count: 1, r, g, b });
        }
      }

      if (buckets.size === 0) return;

      let best: { count: number; r: number; g: number; b: number } | null = null;
      for (const bucket of buckets.values()) {
        if (!best || bucket.count > best.count) {
          best = bucket;
        }
      }
      if (!best) return;

      const avgR = Math.round(best.r / best.count);
      const avgG = Math.round(best.g / best.count);
      const avgB = Math.round(best.b / best.count);
      const luminance = (0.299 * avgR + 0.587 * avgG + 0.114 * avgB) / 255;

      const result: ExtractedTopColor = {
        imageUrl,
        background: `rgb(${avgR}, ${avgG}, ${avgB})`,
        isDarkBg: luminance < 0.55,
      };
      topColorCache.set(imageUrl, result);
      onResult(result);
    } catch {
      // Ignore canvas taint or decode errors
    }
  };
  img.src = imageUrl;

  return () => {
    cancelled = true;
  };
}

export function MobileFrame({
  config,
  imageUrl,
  onUploadClick,
}: MobileFrameProps) {
  const isDark = config.theme === "dark";
  const showBg = config.showBackground ?? true;
  const showHardwareFrame = config.showMobileFrame ?? true;
  const showDynamicIsland = config.showDynamicIsland ?? true;
  const showHomeIndicator = config.showHomeIndicator ?? true;
  const autoStatusBarColor = config.autoStatusBarColor ?? false;
  const timeText = config.mobileTime?.trim() || "9:41";
  const batteryLevel = Math.max(5, Math.min(100, config.mobileBattery ?? 100));
  const { width: screenWidth, height: screenHeight } =
    getMobileScreenDimensions(config);

  const [extractedColor, setExtractedColor] =
    useState<ExtractedTopColor | null>(null);

  useEffect(() => {
    if (!autoStatusBarColor || !imageUrl) return;
    if (topColorCache.has(imageUrl)) return;
    return extractProminentTopColor(imageUrl, setExtractedColor);
  }, [autoStatusBarColor, imageUrl]);

  const resolvedTopColor =
    autoStatusBarColor && imageUrl
      ? (topColorCache.get(imageUrl) ??
        (extractedColor?.imageUrl === imageUrl ? extractedColor : null))
      : null;

  const statusIsDark = resolvedTopColor ? resolvedTopColor.isDarkBg : isDark;
  const screenBg = isDark ? "#000000" : "#ffffff";
  const statusFg = statusIsDark ? "#ffffff" : "#0f172a";
  const statusBorderColor = statusIsDark
    ? "rgba(255,255,255,0.45)"
    : "rgba(15,23,42,0.4)";
  const homeIndicatorColor = isDark
    ? "rgba(255, 255, 255, 0.32)"
    : "rgba(15, 23, 42, 0.28)";
  const batteryFillColor = batteryLevel <= 20 ? "#ef4444" : statusFg;

  const fitClass =
    config.imageFit === "cover"
      ? "object-cover object-top"
      : config.imageFit === "fill"
        ? "object-fill"
        : "object-contain";

  const screenContent = (
    <div
      className="relative flex flex-col overflow-hidden select-none"
      style={{
        width: `${screenWidth}px`,
        height: `${screenHeight}px`,
        borderRadius: showHardwareFrame ? "34px" : `${config.borderRadius}px`,
        backgroundColor: screenBg,
        fontFamily: MOBILE_FONT_FAMILY,
        border: showHardwareFrame
          ? "none"
          : isDark
            ? "1px solid rgba(255,255,255,0.14)"
            : "1px solid rgba(15,23,42,0.08)",
        boxShadow:
          !showHardwareFrame && showBg ? SHADOW_STYLES[config.shadow] : "none",
      }}
    >
      {/* iOS / Mobile Status Bar */}
      <div
        className="relative h-[50px] px-6 flex items-center justify-between shrink-0 z-10 transition-colors"
        style={{
          color: statusFg,
          backgroundColor: resolvedTopColor?.background,
        }}
      >
        {/* Time */}
        <span className="text-[15px] font-semibold tracking-[-0.02em] tabular-nums leading-none w-[54px]">
          {timeText}
        </span>

        {/* Dynamic Island (part of hardware frame) */}
        {showHardwareFrame && showDynamicIsland && (
          <div
            className="w-[118px] h-[32px] rounded-full bg-black flex items-center justify-end pr-3 shrink-0"
            style={{
              boxShadow: isDark
                ? "inset 0 0 0 1px rgba(255,255,255,0.08)"
                : "none",
            }}
          >
            {/* Front camera lens */}
            <span
              className="w-[10px] h-[10px] rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 35% 35%, #2b3a55 0%, #0b0e17 65%, #000000 100%)",
                boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)",
              }}
            />
          </div>
        )}

        {/* Signal, Wi-Fi, Battery */}
        <div className="flex items-center justify-end gap-[6px] w-[72px]">
          {/* Cellular Signal Bars */}
          <svg
            width="17"
            height="12"
            viewBox="0 0 17 12"
            fill="none"
            aria-hidden="true"
          >
            <rect x="0.5" y="7.5" width="2.8" height="4" rx="0.9" fill="currentColor" />
            <rect x="4.7" y="5.5" width="2.8" height="6" rx="0.9" fill="currentColor" />
            <rect x="8.9" y="3" width="2.8" height="8.5" rx="0.9" fill="currentColor" />
            <rect x="13.1" y="0.5" width="2.8" height="11" rx="0.9" fill="currentColor" />
          </svg>

          {/* Wi-Fi */}
          <svg
            width="16"
            height="12"
            viewBox="0 0 16 12"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M8 9.6a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3Z"
              fill="currentColor"
            />
            <path
              d="M5.1 7.9a4.1 4.1 0 0 1 5.8 0"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M2.6 5.4a7.6 7.6 0 0 1 10.8 0"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M0.8 3a10.6 10.6 0 0 1 14.4 0"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>

          {/* Battery */}
          <div className="flex items-center gap-[1.5px]">
            <div
              className="w-[23px] h-[11.5px] rounded-[3.5px] p-[1.5px] flex items-center"
              style={{
                border: `1.25px solid ${statusBorderColor}`,
              }}
            >
              <div
                className="h-full rounded-[1.5px] transition-all"
                style={{
                  width: `${batteryLevel}%`,
                  backgroundColor: batteryFillColor,
                }}
              />
            </div>
            <div
              className="w-[1.5px] h-[4px] rounded-r-[1px]"
              style={{
                backgroundColor: statusBorderColor,
              }}
            />
          </div>
        </div>
      </div>

      {/* Screen Content */}
      <div className="relative flex-1 min-h-0 w-full overflow-hidden flex items-center justify-center">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt="Mobile mockup content"
            className={`w-full h-full ${fitClass}`}
            draggable={false}
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-center px-6 py-10 max-w-[290px]">
            <button
              type="button"
              onClick={onUploadClick}
              className="group flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border/80 px-6 py-7 transition-colors hover:border-foreground/30 hover:bg-muted/40 cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground group-hover:text-foreground transition-colors">
                <ImagePlus className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p
                  className="text-sm font-medium"
                  style={{ color: isDark ? "#e8eaed" : "#1f2937" }}
                >
                  Drop mobile screen
                </p>
                <p
                  className="text-xs"
                  style={{ color: isDark ? "#9aa0a6" : "#6b7280" }}
                >
                  Select an image or paste with Ctrl+V
                </p>
              </div>
            </button>
          </div>
        )}
      </div>

      {/* Home Indicator */}
      {showHomeIndicator && (
        <div className="pointer-events-none absolute bottom-[8px] left-1/2 -translate-x-1/2 z-10">
          <div
            className="w-[134px] h-[5px] rounded-full"
            style={{ backgroundColor: homeIndicatorColor }}
          />
        </div>
      )}
    </div>
  );

  if (!showHardwareFrame) {
    return screenContent;
  }

  return (
    <div
      className="select-none"
      style={{
        paddingLeft: `${MOBILE_BUTTON_OVERHANG}px`,
        paddingRight: `${MOBILE_BUTTON_OVERHANG}px`,
      }}
    >
      <div
        className="relative"
        style={{
          padding: `${MOBILE_BEZEL}px`,
          borderRadius: "44px",
          background:
            "linear-gradient(145deg, #272930 0%, #141519 45%, #1e2026 100%)",
          boxShadow: `${
            showBg && config.shadow !== "none"
              ? `${SHADOW_STYLES[config.shadow]}, `
              : ""
          }inset 0 0 0 1.5px rgba(255,255,255,0.16), inset 0 0 0 2.5px #0a0b0d, 0 0 0 1px rgba(15,23,42,0.35)`,
        }}
      >
        {/* Left Side Buttons (Action + Volume Up/Down) */}
        <span
          className="absolute -left-[3px] top-[118px] w-[3px] h-[26px] rounded-l-[2px]"
          style={{ background: "#2f323a" }}
        />
        <span
          className="absolute -left-[3px] top-[164px] w-[3px] h-[48px] rounded-l-[2px]"
          style={{ background: "#2f323a" }}
        />
        <span
          className="absolute -left-[3px] top-[224px] w-[3px] h-[48px] rounded-l-[2px]"
          style={{ background: "#2f323a" }}
        />

        {/* Right Side Button (Power) */}
        <span
          className="absolute -right-[3px] top-[184px] w-[3px] h-[68px] rounded-r-[2px]"
          style={{ background: "#2f323a" }}
        />

        {screenContent}
      </div>
    </div>
  );
}

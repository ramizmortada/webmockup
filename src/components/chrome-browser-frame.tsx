"use client";

import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  Globe,
  ImagePlus,
  Plus,
  RotateCw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { MockupConfig, SHADOW_STYLES } from "@/types/mockup";

interface ChromeBrowserFrameProps {
  config: MockupConfig;
  imageUrl: string | null;
  onUploadClick?: () => void;
}

const CHROME_FONT_FAMILY =
  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export function ChromeBrowserFrame({
  config,
  imageUrl,
  onUploadClick,
}: ChromeBrowserFrameProps) {
  const isDark = config.theme === "dark";
  const isAutoAspect = config.aspectRatio === "auto";

  const tabBarBg = isDark ? "#202124" : "#d6e0dd";
  const toolbarBg = isDark ? "#35363a" : "#ffffff";
  const addressBg = isDark ? "#202124" : "#edf2f7";
  const addressIconBg = isDark ? "#35363a" : "#ffffff";
  const toolbarBorder = isDark ? "rgba(255,255,255,0.08)" : "#e5e7eb";
  const frameBorder = isDark
    ? "1px solid rgba(255,255,255,0.12)"
    : "1px solid rgba(15,23,42,0.08)";
  const navIconColor = isDark ? "#9aa0a6" : "#4b5563";
  const mutedIconColor = isDark ? "#9aa0a6" : "#5f6368";
  const textColor = isDark ? "#e8eaed" : "#1f2937";
  const tabTextColor = isDark ? "#e8eaed" : "#202124";
  const viewportBg = isDark ? "#18191b" : "#ffffff";

  const fitClass =
    config.imageFit === "cover"
      ? "object-cover object-top"
      : config.imageFit === "fill"
        ? "object-fill"
        : "object-contain";

  const viewportAspectClass =
    config.aspectRatio === "16:9"
      ? "aspect-video"
      : config.aspectRatio === "4:3"
        ? "aspect-[4/3]"
        : config.aspectRatio === "1:1"
          ? "aspect-square"
          : imageUrl
            ? ""
            : "aspect-video";

  const showBg = config.showBackground ?? true;
  const showBrowser = config.showBrowserFrame ?? true;

  return (
    <div
      className="w-full flex flex-col overflow-hidden select-none transition-shadow duration-200"
      style={{
        borderRadius: `${config.borderRadius}px`,
        boxShadow: showBg ? SHADOW_STYLES[config.shadow] : "none",
        border: frameBorder,
        backgroundColor: viewportBg,
        fontFamily: CHROME_FONT_FAMILY,
      }}
    >
      {/* Top Tab Strip */}
      {showBrowser && config.showTabBar && (
        <div
          className="flex items-end h-[38px] px-3 pt-2 gap-2 shrink-0"
          style={{ backgroundColor: tabBarBg }}
        >
          {/* macOS Traffic Lights */}
          {config.showTrafficLights && (
            <div className="flex items-center gap-[7px] pb-[9px] pr-1.5 shrink-0">
              <span
                className="w-[11px] h-[11px] rounded-full inline-block"
                style={{
                  backgroundColor: "#ff5f57",
                  boxShadow: "inset 0 0 0 0.5px rgba(0,0,0,0.14)",
                }}
              />
              <span
                className="w-[11px] h-[11px] rounded-full inline-block"
                style={{
                  backgroundColor: "#febc2e",
                  boxShadow: "inset 0 0 0 0.5px rgba(0,0,0,0.14)",
                }}
              />
              <span
                className="w-[11px] h-[11px] rounded-full inline-block"
                style={{
                  backgroundColor: "#28c840",
                  boxShadow: "inset 0 0 0 0.5px rgba(0,0,0,0.14)",
                }}
              />
            </div>
          )}

          {/* Active Chrome Tab with flared bottom corners */}
          <div className="relative flex items-center h-[30px] min-w-[150px] max-w-[240px] w-[210px] shrink-0">
            {/* Left concave flare */}
            <svg
              width="8"
              height="8"
              viewBox="0 0 8 8"
              className="absolute -left-[8px] bottom-0 pointer-events-none"
              aria-hidden="true"
            >
              <path d="M8 0v8H0c4.418 0 8-3.582 8-8z" fill={toolbarBg} />
            </svg>

            <div
              className="w-full h-full rounded-t-[10px] px-2.5 flex items-center justify-between gap-2"
              style={{ backgroundColor: toolbarBg }}
            >
              <div className="flex items-center gap-2 min-w-0">
                {config.faviconUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={config.faviconUrl}
                    alt=""
                    className="w-3.5 h-3.5 rounded-[3px] shrink-0 object-contain"
                  />
                ) : (
                  <span
                    className="w-3.5 h-3.5 rounded-[3px] shrink-0 flex items-center justify-center"
                    style={{
                      backgroundColor: isDark
                        ? "rgba(255,255,255,0.08)"
                        : "rgba(15,23,42,0.06)",
                    }}
                  >
                    <Globe
                      className="w-2.5 h-2.5"
                      style={{ color: mutedIconColor }}
                      strokeWidth={2}
                    />
                  </span>
                )}
                <span
                  className="text-[12px] font-normal truncate leading-none tracking-[-0.01em]"
                  style={{ color: tabTextColor }}
                >
                  {config.tabTitle || "New Tab"}
                </span>
              </div>
              <X
                className="w-3 h-3 shrink-0 opacity-65"
                style={{ color: mutedIconColor }}
                strokeWidth={2}
              />
            </div>

            {/* Right concave flare */}
            <svg
              width="8"
              height="8"
              viewBox="0 0 8 8"
              className="absolute -right-[8px] bottom-0 pointer-events-none"
              aria-hidden="true"
            >
              <path d="M0 0v8h8C3.582 8 0 4.418 0 0z" fill={toolbarBg} />
            </svg>
          </div>

          {/* New Tab '+' Button */}
          <div className="pb-[7px] pl-1 flex items-center">
            <Plus
              className="w-3.5 h-3.5 opacity-75"
              style={{ color: mutedIconColor }}
              strokeWidth={2}
            />
          </div>
        </div>
      )}

      {/* Navigation & Address Bar Toolbar */}
      {showBrowser && (
      <div
        className="flex items-center h-[40px] px-3 gap-2.5 shrink-0"
        style={{
          backgroundColor: toolbarBg,
          borderBottom: `1px solid ${toolbarBorder}`,
        }}
      >
        {!config.showTabBar && config.showTrafficLights && (
          <div className="flex items-center gap-[7px] pr-1.5 shrink-0">
            <span
              className="w-[11px] h-[11px] rounded-full inline-block"
              style={{
                backgroundColor: "#ff5f57",
                boxShadow: "inset 0 0 0 0.5px rgba(0,0,0,0.14)",
              }}
            />
            <span
              className="w-[11px] h-[11px] rounded-full inline-block"
              style={{
                backgroundColor: "#febc2e",
                boxShadow: "inset 0 0 0 0.5px rgba(0,0,0,0.14)",
              }}
            />
            <span
              className="w-[11px] h-[11px] rounded-full inline-block"
              style={{
                backgroundColor: "#28c840",
                boxShadow: "inset 0 0 0 0.5px rgba(0,0,0,0.14)",
              }}
            />
          </div>
        )}

        {config.showNavControls && (
          <div
            className="flex items-center gap-2.5 shrink-0"
            style={{ color: navIconColor }}
          >
            <ArrowLeft className="w-[14px] h-[14px]" strokeWidth={1.9} />
            <ArrowRight
              className="w-[14px] h-[14px] opacity-40"
              strokeWidth={1.9}
            />
            <RotateCw className="w-[13.5px] h-[13.5px]" strokeWidth={1.9} />
          </div>
        )}

        {/* Pill Address Bar */}
        <div
          className="flex-1 h-[28px] rounded-full flex items-center px-1.5 gap-2 min-w-0"
          style={{ backgroundColor: addressBg }}
        >
          <div
            className="w-[20px] h-[20px] rounded-full flex items-center justify-center shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
            style={{ backgroundColor: addressIconBg }}
          >
            <SlidersHorizontal
              className="w-[10.5px] h-[10.5px]"
              style={{ color: mutedIconColor }}
              strokeWidth={2}
            />
          </div>
          <span
            className="text-[13px] font-normal truncate tracking-[-0.005em] pr-2"
            style={{ color: textColor }}
          >
            {config.url}
          </span>
        </div>
      </div>
      )}

      {/* Browser Viewport */}
      <div
        className={`relative w-full overflow-hidden flex items-center justify-center ${viewportAspectClass}`}
        style={{ backgroundColor: viewportBg }}
      >
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt="Browser mockup content"
            className={
              isAutoAspect ? "w-full h-auto block" : `w-full h-full ${fitClass}`
            }
            draggable={false}
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-center px-6 py-10 max-w-sm">
            <button
              type="button"
              onClick={onUploadClick}
              className="group flex flex-col items-center gap-3 rounded-xl border border-dashed border-border/80 px-8 py-7 transition-colors hover:border-foreground/30 hover:bg-muted/40 cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground group-hover:text-foreground transition-colors">
                <ImagePlus className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p
                  className="text-sm font-medium"
                  style={{ color: isDark ? "#e8eaed" : "#1f2937" }}
                >
                  Drop screenshots here
                </p>
                <p
                  className="text-xs"
                  style={{ color: isDark ? "#9aa0a6" : "#6b7280" }}
                >
                  Select one or multiple images, or paste with Ctrl+V
                </p>
              </div>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

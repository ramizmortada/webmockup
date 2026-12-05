"use client";

import React from "react";
import { ShadowLevel } from "@/types/mockup";

interface MonitorFrameProps {
  children: React.ReactNode;
  shadow: ShadowLevel;
  showShadow: boolean;
}

export function MonitorFrame({
  children,
  shadow,
  showShadow,
}: MonitorFrameProps) {
  return (
    <div
      className="w-full flex flex-col items-center select-none"
      style={{
        filter:
          showShadow && shadow !== "none"
            ? "drop-shadow(0 24px 40px rgba(15, 23, 42, 0.22))"
            : undefined,
      }}
    >
      {/* Monitor Display with equal bezel on all 4 sides */}
      <div
        className="w-full rounded-[16px] p-[16px] relative"
        style={{
          background: "#0f1115",
          boxShadow:
            "inset 0 0 0 1.5px #4b5058, 0 0 0 1px rgba(15,23,42,0.2)",
        }}
      >
        {/* Subtle centered webcam dot in top bezel */}
        <span
          className="w-[5px] h-[5px] rounded-full absolute top-[5.5px] left-1/2 -translate-x-1/2"
          style={{
            background:
              "radial-gradient(circle at 35% 35%, #3b4252 0%, #151821 70%)",
            boxShadow: "0 0 0 1px rgba(255,255,255,0.08)",
          }}
        />

        {/* Screen Content */}
        <div className="w-full overflow-hidden rounded-[6px]">{children}</div>
      </div>

      {/* Monitor Stand Neck */}
      <div
        className="w-[11%] h-[42px]"
        style={{
          background:
            "linear-gradient(180deg, #9ca3af 0%, #d1d5db 35%, #e5e7eb 100%)",
          boxShadow:
            "inset 1px 0 0 rgba(255,255,255,0.45), inset -1px 0 0 rgba(0,0,0,0.12)",
        }}
      />

      {/* Monitor Stand Base */}
      <div
        className="w-[26%] h-[8px] rounded-t-[4px] rounded-b-[2px]"
        style={{
          background:
            "linear-gradient(180deg, #e5e7eb 0%, #cbd5e1 60%, #94a3b8 100%)",
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.8), 0 2px 4px rgba(15,23,42,0.2)",
        }}
      />
    </div>
  );
}

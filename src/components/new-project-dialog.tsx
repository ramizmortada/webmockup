"use client";

import React, { useRef, useState } from "react";
import { Globe, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fileToDataUrl } from "@/lib/projects-storage";
import { createDefaultProject, MockupProject } from "@/types/mockup";

interface NewProjectDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (project: MockupProject) => void;
}

export function NewProjectDialog({
  open,
  onClose,
  onCreate,
}: NewProjectDialogProps) {
  const [name, setName] = useState("");
  const [tabTitle, setTabTitle] = useState("");
  const [url, setUrl] = useState("https://");
  const [faviconUrl, setFaviconUrl] = useState<string | null>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = name.trim() || "Untitled Project";
    const finalTabTitle = tabTitle.trim() || finalName;
    const finalUrl = url.trim() || "https://yourapp.com";
    const project = createDefaultProject(finalName, {
      tabTitle: finalTabTitle,
      url: finalUrl,
      faviconUrl,
    });
    onCreate(project);
    setName("");
    setTabTitle("");
    setUrl("https://");
    setFaviconUrl(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
      <input
        ref={faviconInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (file && file.type.startsWith("image/")) {
            setFaviconUrl(await fileToDataUrl(file));
          }
          e.target.value = "";
        }}
      />

      <div className="w-full max-w-md rounded-xl border bg-background p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold tracking-tight">
            Create new project
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1.5">
            <Label htmlFor="new-proj-name" className="text-xs font-medium">
              Project name
            </Label>
            <Input
              id="new-proj-name"
              value={name}
              onChange={(e) => {
                const val = e.target.value;
                setName(val);
                if (!tabTitle || tabTitle === name) {
                  setTabTitle(val);
                }
              }}
              placeholder="Acme Dashboard"
              className="h-9 text-xs"
              autoFocus
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="new-proj-tab" className="text-xs font-medium">
              Browser tab title
            </Label>
            <Input
              id="new-proj-tab"
              value={tabTitle}
              onChange={(e) => setTabTitle(e.target.value)}
              placeholder="Acme — Overview"
              className="h-9 text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="new-proj-url" className="text-xs font-medium">
              Address bar URL
            </Label>
            <Input
              id="new-proj-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://app.acme.dev"
              className="h-9 text-xs font-mono"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2">
              <Label className="text-xs font-medium">Favicon</Label>
              {faviconUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={faviconUrl}
                  alt="New project favicon"
                  className="w-5 h-5 rounded-[3px] object-contain border"
                />
              ) : (
                <span className="w-5 h-5 rounded-[3px] bg-muted flex items-center justify-center border">
                  <Globe className="w-3 h-3 text-muted-foreground" />
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {faviconUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 text-xs text-muted-foreground"
                  onClick={() => setFaviconUrl(null)}
                >
                  Remove
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 text-xs"
                onClick={() => faviconInputRef.current?.click()}
              >
                {faviconUrl ? "Change icon" : "Upload icon"}
              </Button>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Create project
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

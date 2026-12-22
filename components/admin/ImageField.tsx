"use client";

import { useRef, useState } from "react";
import { ImagePlus, Link2, Trash2 } from "lucide-react";
import { checkImageFile, IMAGE_TYPES, readImageFile } from "@/lib/imageFile";
import type { SiteImage } from "@/lib/images";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Photo } from "@/components/ui/Photo";
import { useToast } from "@/components/ui/Toast";

/** A value the image field can preview: an uploaded data URL or an http(s) URL. */
export const IMAGE_VALUE_RE = /^(https?:\/\/\S+|data:image\/(png|jpe?g|webp);base64,)/;

interface ImageFieldProps {
  label: string;
  value: string;
  /** Shown when no image is set. */
  fallback: SiteImage;
  fallbackNote: string;
  alt: string;
  error?: string;
  onChange: (v: string) => void;
}

/**
 * Upload or paste an image. The picked file is resized in the browser and sent with the form;
 * the backend uploads it to Cloudinary and stores the Cloudinary URL.
 */
export function ImageField({ label, value, fallback, fallbackNote, alt, error, onChange }: ImageFieldProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const [reading, setReading] = useState(false);
  const isUpload = value.startsWith("data:");
  const preview = IMAGE_VALUE_RE.test(value) ? value : "";

  async function onFile(file: File | undefined) {
    if (!file) return;
    const problem = checkImageFile(file);
    if (problem) return toast.error("Can't use this image", problem);
    setReading(true);
    try {
      onChange(await readImageFile(file));
    } catch (e) {
      toast.error("Couldn't load image", e instanceof Error ? e.message : undefined);
    } finally {
      setReading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <fieldset className="space-y-3">
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="relative overflow-hidden rounded-xl border border-border">
        <Photo key={preview || fallback.src} image={preview ? { src: preview, alt } : fallback} sizes="(min-width: 768px) 42rem, 100vw" className="aspect-5/2" />
        {!preview && <span className="absolute bottom-2 left-2 rounded-md bg-bg/80 px-2 py-1 text-xs text-muted backdrop-blur">{fallbackNote}</span>}
        {isUpload && <span className="absolute bottom-2 left-2 rounded-md bg-bg/80 px-2 py-1 text-xs text-muted backdrop-blur">New image, uploads when you save</span>}
      </div>
      <div className="flex flex-wrap gap-2">
        <input ref={fileRef} type="file" accept={IMAGE_TYPES.join(",")} className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => onFile(e.target.files?.[0])} />
        <Button variant="secondary" size="sm" loading={reading} icon={<ImagePlus className="size-4" />} onClick={() => fileRef.current?.click()}>
          {preview ? "Replace image" : "Upload image"}
        </Button>
        {value && (
          <Button variant="ghost" size="sm" icon={<Trash2 className="size-4" />} onClick={() => onChange("")}>
            Remove image
          </Button>
        )}
      </div>
      <Input
        label="Or paste an image URL"
        leading={<Link2 className="size-4" aria-hidden />}
        placeholder="https://…"
        value={isUpload ? "" : value}
        disabled={isUpload}
        hint={isUpload ? "Using the uploaded image. Remove it to use a URL instead." : "PNG, JPG or WebP, up to 5 MB. A wide image (about 5:2) looks best. Pasted links are copied to our image storage too."}
        error={error}
        onChange={(e) => onChange(e.target.value)}
      />
    </fieldset>
  );
}

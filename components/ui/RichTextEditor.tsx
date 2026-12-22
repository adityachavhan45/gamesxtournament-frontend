"use client";

import dynamic from "next/dynamic";
import { useId, useMemo } from "react";
import "react-quill-new/dist/quill.snow.css";
import { checkImageFile, readImageFile } from "@/lib/imageFile";
import { cn } from "@/lib/format";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";

/** Quill needs `document`, so it only loads in the browser. */
const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => <Skeleton className="h-[19.5rem] w-full rounded-xl" />,
});

/** Same toolbar as the classic React Quill "snow" setup. */
const TOOLBAR = [
  [{ header: [1, 2, 3, false] }],
  ["bold", "italic", "underline", "strike"],
  [{ align: [] }],
  [{ list: "ordered" }, { list: "bullet" }],
  ["blockquote", "link", "image"],
  ["clean"],
];

const FORMATS = ["header", "bold", "italic", "underline", "strike", "align", "list", "blockquote", "link", "image"];

/** True when the editor holds no text and no images (Quill leaves "<p><br></p>" behind). */
export function isEmptyRichText(html: string | undefined) {
  if (!html) return true;
  if (/<img\s/i.test(html)) return false;
  return html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim() === "";
}

/** Minimal shape of the Quill instance the toolbar image handler needs. */
interface QuillLike {
  getSelection(focus?: boolean): { index: number; length: number } | null;
  getLength(): number;
  insertEmbed(index: number, type: string, value: string, source?: string): void;
  setSelection(index: number, length?: number, source?: string): void;
}

interface RichTextEditorProps {
  label?: string;
  hint?: string;
  error?: string;
  placeholder?: string;
  value: string;
  onChange: (html: string) => void;
  onBlur?: () => void;
}

export function RichTextEditor({ label, hint, error, placeholder, value, onChange, onBlur }: RichTextEditorProps) {
  const id = useId();
  const toast = useToast();

  const modules = useMemo(
    () => ({
      toolbar: {
        container: TOOLBAR,
        handlers: {
          /** Same checks as the game image: PNG/JPG/WebP under 5 MB, scaled down before inserting. */
          image(this: { quill: QuillLike }) {
            const quill = this.quill;
            const input = document.createElement("input");
            input.type = "file";
            input.accept = "image/png,image/jpeg,image/webp";
            input.onchange = async () => {
              const file = input.files?.[0];
              if (!file) return;
              const problem = checkImageFile(file);
              if (problem) return toast.error("Can't use this image", problem);
              try {
                const src = await readImageFile(file, 1000);
                const at = quill.getSelection(true)?.index ?? quill.getLength();
                quill.insertEmbed(at, "image", src, "user");
                quill.setSelection(at + 1, 0, "silent");
              } catch (e) {
                toast.error("Couldn't add image", e instanceof Error ? e.message : undefined);
              }
            };
            input.click();
          },
        },
      },
      clipboard: { matchVisual: false },
    }),
    // toast is stable; Quill must not get a new modules object on re-render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <span id={`${id}-label`} className="text-sm font-medium text-fg">
          {label}
        </span>
      )}
      <div
        role="group"
        aria-labelledby={label ? `${id}-label` : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={cn("rte rounded-xl border bg-surface-2 transition", error ? "border-danger" : "border-border")}
      >
        <ReactQuill
          theme="snow"
          value={value}
          onChange={(html: string, _delta: unknown, source: string) => {
            // Quill reports its own normalisation of the initial value as "api"; only user edits count.
            if (source === "user") onChange(html);
          }}
          onBlur={onBlur}
          modules={modules}
          formats={FORMATS}
          placeholder={placeholder}
        />
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

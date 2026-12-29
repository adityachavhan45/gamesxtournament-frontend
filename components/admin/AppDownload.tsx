"use client";

import { useRef, useState } from "react";
import { Download, FileUp, Smartphone, Trash2, Upload } from "lucide-react";
import { adminApi } from "@/lib/api";
import type { AppRelease, AppReleaseState } from "@/lib/api/admin";
import { useApi } from "@/hooks/useApi";
import { formatIST } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Textarea } from "@/components/ui/Field";
import { SkeletonList } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { AdminPageHeader } from "./AdminShell";
import { ConfirmDialog } from "./ConfirmDialog";

const VERSION_RE = /^\d{1,3}\.\d{1,3}\.\d{1,3}$/;
const MAX_BYTES = 300 * 1024 * 1024;

export const formatMB = (bytes: number) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

/** 1.0.9 → 1.0.10: a starting suggestion for the next version. */
function nextVersion(current?: string) {
  if (!current) return "1.0.0";
  const [a, b, c] = current.split(".").map(Number);
  return `${a}.${b}.${c + 1}`;
}

/** PUT the file straight to R2 with upload progress (fetch can't report upload progress). */
function putFile(url: string, file: File, contentType: string, onProgress: (pct: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", contentType);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Cloudflare R2 refused the upload (${xhr.status}). Check the bucket's CORS policy.`)));
    xhr.onerror = () => reject(new Error("Upload failed. Check your internet and the R2 bucket's CORS policy, then try again."));
    xhr.send(file);
  });
}

function UploadForm({ latest, onPublished }: { latest?: AppRelease; onPublished: (s: AppReleaseState) => void }) {
  const toast = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [version, setVersion] = useState(() => nextVersion(latest?.version));
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<{ file?: string; version?: string }>({});
  const [progress, setProgress] = useState<number | null>(null);
  const busy = progress !== null;

  function pick(f: File | undefined) {
    if (!f) return;
    if (!f.name.toLowerCase().endsWith(".apk")) return setErrors((e) => ({ ...e, file: "Choose an .apk file" }));
    if (f.size > MAX_BYTES) return setErrors((e) => ({ ...e, file: "The APK can be at most 300 MB" }));
    setFile(f);
    setErrors((e) => ({ ...e, file: undefined }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = version.trim();
    const next = { file: file ? undefined : "Choose the APK file", version: VERSION_RE.test(v) ? undefined : "Use three numbers with dots, like 1.0.1" };
    setErrors(next);
    if (!file || next.version) return;
    setProgress(0);
    try {
      const { uploadUrl, contentType } = await adminApi.appReleaseUploadUrl({ version: v, size: file.size });
      await putFile(uploadUrl, file, contentType, setProgress);
      const state = await adminApi.publishAppRelease({ version: v, notes: notes.trim() });
      onPublished(state);
      toast.success(`Version ${v} is live on the download page.`);
      setFile(null);
      setNotes("");
      setVersion(nextVersion(v));
      if (fileInput.current) fileInput.current.value = "";
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setProgress(null);
    }
  }

  return (
    <Card>
      <CardHeader title="Upload a new version" />
      <CardBody>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div>
            <input ref={fileInput} type="file" accept=".apk,application/vnd.android.package-archive" className="sr-only" id="apk-file" onChange={(e) => pick(e.target.files?.[0])} disabled={busy} />
            <label
              htmlFor="apk-file"
              className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-surface-2 px-4 py-8 text-center text-sm transition hover:border-primary"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (!busy) pick(e.dataTransfer.files[0]);
              }}
            >
              <FileUp className="size-6 text-primary" aria-hidden />
              {file ? (
                <span>
                  <span className="font-medium">{file.name}</span> <span className="text-muted">({formatMB(file.size)})</span>
                </span>
              ) : (
                <span className="text-muted">Click or drop the APK here (up to 300 MB)</span>
              )}
            </label>
            {errors.file && <p className="mt-1 text-xs text-danger">{errors.file}</p>}
          </div>
          <Input label="Version" value={version} onChange={(e) => setVersion(e.target.value)} error={errors.version} hint="Must be higher than the current version, like 1.0.1. Each version can be uploaded once." required disabled={busy} />
          <Textarea label="What's new (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} rows={3} disabled={busy} />
          {busy && (
            <div aria-live="polite">
              <div className="mb-1 flex justify-between text-xs text-muted">
                <span>{progress < 100 ? "Uploading to Cloudflare…" : "Publishing…"}</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full bg-primary transition-[width]" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
          <Button type="submit" loading={busy} icon={<Upload className="size-4" aria-hidden />}>
            Upload and publish
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}

export function AppDownload() {
  const toast = useToast();
  const { data, initialLoading, error, setData } = useApi(() => adminApi.appReleases(), "admin-app-releases");
  const [deleting, setDeleting] = useState<AppRelease | null>(null);
  const latest = data?.releases[0];

  return (
    <>
      <AdminPageHeader title="App download" description="Upload the Android APK to Cloudflare. The newest version is what players get on the website's download page." />
      {initialLoading ? (
        <SkeletonList count={3} />
      ) : error || !data ? (
        <EmptyState title="Couldn't load the app versions" description={error?.message ?? "Please try again."} />
      ) : !data.configured ? (
        <EmptyState
          icon={<Smartphone className="size-6" aria-hidden />}
          title="Cloudflare R2 isn't set up yet"
          description="Add R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET and R2_PUBLIC_URL to backend/.env, then restart the backend."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          {data.canEdit ? (
            <UploadForm key={latest?.version ?? "none"} latest={latest} onPublished={(s) => setData(() => s)} />
          ) : (
            <Card>
              <CardBody className="text-sm text-muted">Only a super admin can upload or delete app versions.</CardBody>
            </Card>
          )}
          <Card>
            <CardHeader title="Versions" action={<a href="/download" target="_blank" className="text-sm text-primary hover:underline">Open download page</a>} />
            <CardBody>
              {data.releases.length === 0 ? (
                <EmptyState title="No APK yet" description="Upload the first version. Until then the download page says the app is coming soon." />
              ) : (
                <ul className="divide-y divide-border">
                  {data.releases.map((r, i) => (
                    <li key={r.version} className="flex flex-wrap items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-2 font-medium">
                          v{r.version}
                          {i === 0 && <Badge tone="success">Live</Badge>}
                        </p>
                        <p className="text-xs text-muted">
                          {formatMB(r.size)} · {formatIST(r.publishedAt)}
                        </p>
                        {r.notes && <p className="mt-1 text-sm text-muted">{r.notes}</p>}
                      </div>
                      <a href={r.url} className="rounded-md p-2 text-muted hover:text-fg" aria-label={`Download version ${r.version}`}>
                        <Download className="size-4" aria-hidden />
                      </a>
                      {data.canEdit && (
                        <button type="button" onClick={() => setDeleting(r)} className="rounded-md p-2 text-muted hover:text-danger" aria-label={`Delete version ${r.version}`}>
                          <Trash2 className="size-4" aria-hidden />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>
      )}
      <ConfirmDialog
        open={deleting !== null}
        title={`Delete version ${deleting?.version ?? ""}?`}
        description={deleting === latest && data && data.releases.length > 1 ? "This is the live version. The download page will switch to the previous version, and this APK is deleted from Cloudflare." : "The APK is deleted from Cloudflare and can't be downloaded any more."}
        confirmLabel="Delete"
        onConfirm={async () => {
          if (!deleting) return;
          try {
            const next = await adminApi.deleteAppRelease(deleting.version);
            setData(() => next);
            toast.success(`Version ${deleting.version} deleted.`);
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Couldn't delete it.");
          }
        }}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}

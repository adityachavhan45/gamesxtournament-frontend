"use client";

import { Check, Link2, MessageCircle, Send } from "lucide-react";
import { useCopy } from "@/hooks/useCopy";
import { useToast } from "@/components/ui/Toast";

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
      <path d="M18.2 2.3h3.4l-7.4 8.4 8.7 11.5h-6.8l-5.3-7-6.1 7H1.3l7.9-9L.8 2.3h7l4.8 6.4 5.6-6.4Zm-1.2 17.9h1.9L7.1 4.2H5.1l11.9 16Z" />
    </svg>
  );
}

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const { copied, copy } = useCopy();
  const toast = useToast();
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { label: "Share on WhatsApp", href: `https://wa.me/?text=${t}%20${u}`, icon: <MessageCircle className="size-4" aria-hidden /> },
    { label: "Share on X", href: `https://twitter.com/intent/tweet?text=${t}&url=${u}`, icon: <XIcon /> },
    { label: "Share on Telegram", href: `https://t.me/share/url?url=${u}&text=${t}`, icon: <Send className="size-4" aria-hidden /> },
  ];
  const btn = "flex size-9 items-center justify-center rounded-lg border border-border text-muted transition hover:border-primary hover:text-primary";
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted">Share:</span>
      {links.map((l) => (
        <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={l.label} className={btn}>
          {l.icon}
        </a>
      ))}
      <button
        type="button"
        className={btn}
        aria-label={copied === "link" ? "Link copied" : "Copy link"}
        onClick={async () => {
          if (await copy("link", url)) toast.success("Link copied");
        }}
      >
        {copied === "link" ? <Check className="size-4 text-success" /> : <Link2 className="size-4" />}
      </button>
    </div>
  );
}

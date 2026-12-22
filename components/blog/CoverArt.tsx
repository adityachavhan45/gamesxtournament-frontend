import { BookOpen, Newspaper } from "lucide-react";
import { cn } from "@/lib/format";
import { postImage } from "@/lib/images";
import type { Post } from "@/lib/types";
import { Photo } from "@/components/ui/Photo";

/** Post cover: the uploaded image (or the default for its type), with a Blog/News label. */
export function CoverArt({ post, className, sizes = "(min-width: 1024px) 50vw, 100vw", eager, priority }: { post: Pick<Post, "type" | "title" | "image">; className?: string; sizes?: string; eager?: boolean; priority?: boolean }) {
  const Icon = post.type === "news" ? Newspaper : BookOpen;
  return (
    <div className={cn("relative isolate overflow-hidden border-b border-border bg-surface-2", className)}>
      {/* Photo is position:relative, so it sits in an absolutely positioned box to fill the cover. */}
      <div className="absolute inset-0 -z-10">
        <Photo image={postImage(post)} sizes={sizes} eager={eager} priority={priority} className="h-full w-full" />
      </div>
      <span className="absolute inset-0 -z-10 bg-linear-to-t from-bg/70 via-transparent to-transparent" aria-hidden />
      <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-md bg-bg/75 px-2 py-1 text-xs font-medium text-fg backdrop-blur">
        <Icon className="size-3.5" aria-hidden />
        {post.type === "news" ? "News" : "Blog"}
      </span>
    </div>
  );
}

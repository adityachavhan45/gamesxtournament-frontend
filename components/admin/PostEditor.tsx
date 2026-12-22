"use client";

import { useRouter } from "next/navigation";
import { use } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ExternalLink } from "lucide-react";
import { adminApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useNow } from "@/hooks/useNow";
import { useAuth } from "@/lib/auth";
import { POST_DEFAULT_IMAGE } from "@/lib/images";
import { adminPostPath, postPath } from "@/lib/paths";
import { seoFormSchema } from "@/lib/validation";
import type { Post, PostInput, PostType } from "@/lib/types";
import { Button, LinkButton } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Checkbox, Input, Textarea } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/EmptyState";
import { isEmptyRichText, RichTextEditor } from "@/components/ui/RichTextEditor";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { AdminPageHeader } from "./AdminShell";
import { POST_TYPE_META } from "./AdminPosts";
import { ImageField, IMAGE_VALUE_RE } from "./ImageField";
import { EMPTY_SEO, htmlToText, SeoFields } from "./SeoFields";
import { useSlugUrl } from "@/hooks/useSlugUrl";

const IST_OFFSET_MS = 330 * 60_000;
/** ISO time → "YYYY-MM-DDTHH:mm" in IST, for <input type="datetime-local">. */
const toIstInput = (iso: string) => new Date(new Date(iso).getTime() + IST_OFFSET_MS).toISOString().slice(0, 16);
/** "YYYY-MM-DDTHH:mm" (IST) → ISO time. */
const fromIstInput = (v: string) => new Date(`${v}:00+05:30`).toISOString();

const schema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(120, "Keep the title under 120 characters"),
  excerpt: z.string().trim().min(20, "Write at least 20 characters").max(300, "Keep it under 300 characters"),
  category: z.string().trim().min(2, "Category is required").max(40, "Keep it under 40 characters"),
  author: z.string().trim().min(2, "Author is required").max(80, "Too long"),
  image: z
    .string()
    .trim()
    .refine((v) => !v || IMAGE_VALUE_RE.test(v), "Enter a full image URL starting with https://"),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Choose a date and time"),
  published: z.boolean(),
  content: z
    .string()
    .max(4_000_000, "Content is too long. Use fewer or smaller images")
    .refine((v) => !isEmptyRichText(v), "Write the post content"),
  seo: seoFormSchema,
});
type Values = z.infer<typeof schema>;

function toValues(p: Post | undefined, author: string): Values {
  return {
    title: p?.title ?? "",
    excerpt: p?.excerpt ?? "",
    category: p?.category ?? "",
    author: p?.author ?? author,
    image: p?.image ?? "",
    publishedAt: toIstInput(p?.publishedAt ?? new Date().toISOString()),
    published: p?.published ?? false,
    content: p?.content ?? "",
    seo: p?.seo ? { ...EMPTY_SEO, ...p.seo, slug: p.slug } : EMPTY_SEO,
  };
}

function Editor({ type, post }: { type: PostType; post?: Post }) {
  const meta = POST_TYPE_META[type];
  const router = useRouter();
  const toast = useToast();
  const { user } = useAuth();
  // Earlier categories as suggestions, so the same one is reused instead of retyped slightly differently.
  const existing = useApi(() => adminApi.listPosts(type), `admin-posts:${type}`);
  const categories = [...new Set((existing.data ?? []).map((p) => p.category))];

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: toValues(post, user?.name ?? ""), mode: "onTouched" });
  const [image, title, excerpt, content, seo, publishedAt, published] = useWatch({ control, name: ["image", "title", "excerpt", "content", "seo", "publishedAt", "published"] });
  const now = useNow();
  const scheduled = published && /^\d{4}-/.test(publishedAt) && new Date(fromIstInput(publishedAt)).getTime() > now;

  async function onSubmit(v: Values) {
    const input: PostInput = {
      title: v.title,
      excerpt: v.excerpt,
      category: v.category,
      author: v.author,
      image: v.image || undefined,
      publishedAt: fromIstInput(v.publishedAt),
      published: v.published,
      content: v.content,
      seo: v.seo,
    };
    try {
      const saved = post ? await adminApi.updatePost(type, post.id, input) : await adminApi.createPost(type, input);
      const live = saved.published && new Date(saved.publishedAt).getTime() <= now;
      toast.success(post ? "Post updated" : "Post created", live ? `Live at ${postPath(saved)}` : saved.published ? "Scheduled. It goes live at the publish time." : "Saved as a draft.");
      router.push(meta.adminPath);
    } catch (e) {
      toast.error("Couldn't save post", e instanceof Error ? e.message : undefined);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Card>
        <CardHeader title="Post details" />
        <CardBody className="space-y-5">
          <ImageField
            label="Cover image"
            value={image}
            alt={title || "Post cover"}
            fallback={POST_DEFAULT_IMAGE[type]}
            fallbackNote="No cover set, so a default photo is shown on the site"
            error={errors.image?.message}
            onChange={(v) => setValue("image", v, { shouldDirty: true, shouldValidate: !!errors.image })}
          />
          <Input label="Title" required placeholder={type === "news" ? "e.g. BGMI weekend cup registrations open" : "e.g. How to set up a BGMI custom room"} error={errors.title?.message} {...register("title")} />
          <Textarea
            label={
              <span className="flex w-full items-center justify-between gap-2">
                Excerpt <span className="tabular-nums text-muted">{excerpt.length}/300</span>
              </span>
            }
            required
            rows={3}
            hint="A short summary shown on cards and at the top of the post."
            error={errors.excerpt?.message}
            {...register("excerpt")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Category" required placeholder={type === "news" ? "e.g. Announcements" : "e.g. Guides"} suggestions={categories} error={errors.category?.message} {...register("category")} />
            <Input label="Author" required autoComplete="name" error={errors.author?.message} {...register("author")} />
            <Input
              label="Publish date & time (IST)"
              type="datetime-local"
              required
              hint={scheduled ? "This is in the future, so the post stays hidden until then." : "A future time schedules the post."}
              error={errors.publishedAt?.message}
              {...register("publishedAt")}
            />
            <div className="flex items-end pb-2">
              <Checkbox label="Published (show on the site)" {...register("published")} />
            </div>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Content" />
        <CardBody>
          <Controller
            control={control}
            name="content"
            render={({ field }) => (
              <RichTextEditor
                label="Post content"
                hint="Use headings, lists, links and images. Images are uploaded when you save (PNG, JPG or WebP, up to 20)."
                placeholder="Write your post..."
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={errors.content?.message}
              />
            )}
          />
        </CardBody>
      </Card>

      <SeoFields
        value={seo}
        onChange={(patch) => setValue("seo", { ...seo, ...patch }, { shouldDirty: true, shouldValidate: !!errors.seo })}
        errors={{ slug: errors.seo?.slug?.message, metaTitle: errors.seo?.metaTitle?.message, metaDescription: errors.seo?.metaDescription?.message, focusKeyword: errors.seo?.focusKeyword?.message }}
        basePath={`/${type}/`}
        name={title}
        savedSlug={post?.slug}
        fallbackDescription={excerpt}
        contentText={`${title} ${excerpt} ${htmlToText(content)}`}
      />

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
        {post?.published ? (
          <LinkButton href={postPath(post)} target="_blank" rel="noopener" variant="ghost">
            <ExternalLink className="size-4" aria-hidden /> View on site
          </LinkButton>
        ) : (
          <span />
        )}
        <div className="flex justify-end gap-2">
          <LinkButton href={meta.adminPath} variant="ghost">
            Cancel
          </LinkButton>
          <Button type="submit" loading={isSubmitting}>
            {post ? "Save changes" : published ? "Publish post" : "Save draft"}
          </Button>
        </div>
      </div>
    </form>
  );
}

export function NewPost({ type }: { type: PostType }) {
  return (
    <>
      <AdminPageHeader title={`New ${POST_TYPE_META[type].one}`} />
      <Editor type={type} />
    </>
  );
}

export function EditPost({ type, params }: { type: PostType; params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const meta = POST_TYPE_META[type];
  const { data, initialLoading } = useApi(() => adminApi.getPost(type, id), `admin-post:${type}:${id}`);
  useSlugUrl(data ? adminPostPath(data) : undefined);
  if (initialLoading) return <PostEditorSkeleton />;
  if (!data) return <EmptyState title="Post not found" description="It may have been deleted." action={<LinkButton href={meta.adminPath}>Back to {meta.title}</LinkButton>} />;
  return (
    <>
      <AdminPageHeader title={`Edit ${meta.one}`} description={data.title} />
      <Editor key={data.id} type={type} post={data} />
    </>
  );
}

export function PostEditorSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading editor">
      <Skeleton className="h-9 w-56" />
      <Skeleton className="aspect-5/2 w-full rounded-xl" />
      <Skeleton className="h-96 w-full rounded-xl" />
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { BLOG_POSTS, BLOG_CATEGORIES, type BlogCategory, type ContentBlock } from "@/data/blog-posts";
import type { Metadata } from "next";

// ── Static params ─────────────────────────────────────────────────────────────

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

// ── Metadata ─────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const resolvedParams = await params;
  const post = BLOG_POSTS.find((p) => p.slug === resolvedParams.slug);
  if (!post) return {};
  return {
    title: `${post.title} | Leetrack Blog`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
    },
  };
}

// ── Content renderer ─────────────────────────────────────────────────────────

function renderBlock(block: ContentBlock, index: number) {
  switch (block.type) {
    case "h2":
      return (
        <h2 key={index} className="text-xl md:text-2xl font-bold font-sans text-foreground mt-10 mb-4 leading-snug">
          {block.text}
        </h2>
      );
    case "h3":
      return (
        <h3 key={index} className="text-lg font-bold font-sans text-foreground mt-8 mb-3 leading-snug">
          {block.text}
        </h3>
      );
    case "p":
      return (
        <p key={index} className="text-base text-muted font-sans leading-relaxed mb-4">
          {block.text}
        </p>
      );
    case "ul":
      return (
        <ul key={index} className="flex flex-col gap-2 mb-6 ml-1">
          {block.items.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-muted font-sans leading-relaxed">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
              {item}
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol key={index} className="flex flex-col gap-2 mb-6 ml-1">
          {block.items.map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-muted font-sans leading-relaxed">
              <span className="shrink-0 w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-bold font-mono flex items-center justify-center mt-0.5">
                {i + 1}
              </span>
              {item}
            </li>
          ))}
        </ol>
      );
    case "callout":
      return (
        <div key={index} className="my-8 p-5 rounded-2xl bg-primary/5 border border-primary/20 relative">
          <div className="absolute left-0 top-4 bottom-4 w-0.5 bg-primary rounded-full ml-[-1px]" />
          <p className="text-base font-semibold font-sans text-foreground leading-relaxed pl-4">
            {block.text}
          </p>
        </div>
      );
    case "cta":
      return (
        <div key={index} className="my-10 p-6 rounded-2xl bg-surface border border-border-subtle flex flex-col sm:flex-row items-center gap-4 justify-between">
          <p className="text-sm text-muted font-sans leading-relaxed">{block.text}</p>
          <Link
            href={block.link}
            className="shrink-0 inline-flex items-center gap-2 bg-secondary text-white font-bold px-6 py-2.5 rounded-full text-sm tracking-wide hover:scale-105 transition-all shadow-[0_0_12px_rgba(4,150,255,0.2)] group"
          >
            {block.linkText}
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      );
    default:
      return null;
  }
}

// ── Category colors ───────────────────────────────────────────────────────────

const CATEGORY_COLORS: Record<BlogCategory, string> = {
  "Production Tips": "text-primary bg-primary/10",
  "Genre Guides": "text-secondary bg-secondary/10",
  "Finishing Strategies": "text-primary bg-primary/10",
  "Workflow": "text-secondary bg-secondary/10",
};

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const post = BLOG_POSTS.find((p) => p.slug === resolvedParams.slug);
  if (!post) notFound();

  // Related posts: same category, excluding current
  const related = BLOG_POSTS.filter(
    (p) => p.slug !== post.slug && p.category === post.category
  ).slice(0, 2);

  // Any other posts if not enough related
  const morePostsNeeded = 2 - related.length;
  const fallback = morePostsNeeded > 0
    ? BLOG_POSTS.filter((p) => p.slug !== post.slug && p.category !== post.category).slice(0, morePostsNeeded)
    : [];
  const relatedPosts = [...related, ...fallback];

  return (
    <div className="flex flex-col w-full relative overflow-hidden" style={{ backgroundImage: "none" }}>
      {/* Ambient glow */}
      <div className="absolute top-0 right-[-5%] w-[400px] h-[400px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      {/* ── ARTICLE HEADER ── */}
      <section className="w-full pt-20 pb-10 px-6">
        <div className="max-w-3xl mx-auto">
          {/* Back link */}
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-bold font-mono uppercase tracking-widest text-muted hover:text-foreground transition-colors mb-8 group"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            All Posts
          </Link>

          {/* Category + meta */}
          <div className="flex items-center gap-3 mb-5">
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest font-mono ${CATEGORY_COLORS[post.category]}`}>
              {post.category}
            </span>
            <span className="flex items-center gap-1 text-[10px] font-mono text-muted/60">
              <Clock className="w-3 h-3" />
              {post.readTime}
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-sans font-bold text-foreground leading-tight mb-5">
            {post.title}
          </h1>

          <p className="text-base text-muted font-sans leading-relaxed mb-6">
            {post.excerpt}
          </p>

          <div className="flex items-center gap-2 text-[11px] font-mono text-muted/50 pb-8 border-b border-border-subtle">
            <span>{formatDate(post.date)}</span>
            <span>·</span>
            <span>Leetrack Blog</span>
          </div>
        </div>
      </section>

      {/* ── ARTICLE BODY ── */}
      <section className="w-full pb-16 px-6">
        <div className="max-w-3xl mx-auto">
          {post.content.map((block, i) => renderBlock(block, i))}
        </div>
      </section>

      {/* ── RELATED POSTS ── */}
      {relatedPosts.length > 0 && (
        <section className="w-full py-16 bg-surface/30 border-t border-border-subtle px-6">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-widest text-primary font-mono mb-6">
              Keep Reading
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {relatedPosts.map((rp) => (
                <Link
                  key={rp.slug}
                  href={`/blog/${rp.slug}`}
                  className="group p-5 rounded-2xl bg-surface border border-border-subtle hover:border-primary/30 transition-colors flex flex-col gap-3"
                >
                  <span className={`text-[10px] font-bold uppercase tracking-widest font-mono px-2 py-0.5 rounded-full w-fit ${CATEGORY_COLORS[rp.category]}`}>
                    {rp.category}
                  </span>
                  <h3 className="text-sm font-bold font-sans text-foreground group-hover:text-primary transition-colors leading-snug">
                    {rp.title}
                  </h3>
                  <p className="text-xs text-muted font-sans leading-relaxed">{rp.excerpt}</p>
                  <span className="flex items-center gap-1 text-xs font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity mt-auto pt-2">
                    Read <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── ARTICLE CTA ── */}
      <section className="w-full py-20 border-t border-border-subtle px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl font-sans font-bold text-foreground mb-3">
            Want coaching on your specific track?
          </h2>
          <p className="text-muted font-sans text-sm mb-8 max-w-md mx-auto">
            Everything in this post applies to every track — but Leetrack can tell you exactly how it applies to yours, in the language of your DAW.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 bg-secondary text-white font-bold px-8 py-3.5 rounded-full text-sm tracking-wide hover:scale-105 transition-all shadow-[0_0_15px_rgba(4,150,255,0.25)] group"
          >
            Start Your Free Session
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>
    </div>
  );
}

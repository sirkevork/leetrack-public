import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BLOG_POSTS, BLOG_CATEGORIES, type BlogCategory } from "@/data/blog-posts";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog | Leetrack — Production Tips, Genre Guides & Finishing Strategies",
  description:
    "Production tips, genre arrangement guides, finishing strategies, and workflow advice for music producers. Written for producers who want to ship.",
  openGraph: {
    title: "Blog | Leetrack",
    description:
      "Production tips, genre guides, finishing strategies, and workflow advice for music producers.",
  },
};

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

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const activeCategory = params.category as BlogCategory | undefined;
  const filteredPosts = activeCategory
    ? BLOG_POSTS.filter((p) => p.category === activeCategory)
    : BLOG_POSTS;

  return (
    <div className="flex flex-col w-full relative overflow-hidden" style={{ backgroundImage: "none" }}>
      {/* Ambient glow */}
      <div className="absolute top-0 right-[-5%] w-[450px] h-[450px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      {/* ── HERO ── */}
      <section className="w-full pt-24 pb-14 md:pt-32 md:pb-16 px-6 flex flex-col items-center text-center">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-primary mb-6 font-mono">
            Blog
          </p>
          <h1 className="text-4xl md:text-5xl font-sans font-extrabold tracking-tight text-foreground mb-5 leading-[1.1]">
            For Producers Who Want{" "}
            <span className="text-primary">
              to Ship
            </span>
          </h1>
          <p className="text-base text-muted font-sans leading-relaxed max-w-xl mx-auto">
            Production tips, genre guides, finishing strategies, and workflow advice — written by producers, for producers.
          </p>
        </div>
      </section>

      {/* ── CATEGORY FILTERS ── */}
      <section className="w-full px-6 pb-10">
        <div className="max-w-5xl mx-auto flex flex-wrap gap-2 justify-center">
          <Link
            href="/blog"
            className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all border ${
              !activeCategory
                ? "bg-primary text-background border-primary shadow-[0_0_12px_rgba(166,236,224,0.25)]"
                : "text-muted border-border-subtle hover:text-foreground hover:border-primary/30"
            }`}
          >
            All Posts
          </Link>
          {BLOG_CATEGORIES.map((cat) => (
            <Link
              key={cat}
              href={`/blog?category=${encodeURIComponent(cat)}`}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all border ${
                activeCategory === cat
                  ? "bg-primary text-background border-primary shadow-[0_0_12px_rgba(166,236,224,0.25)]"
                  : "text-muted border-border-subtle hover:text-foreground hover:border-primary/30"
              }`}
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* ── POSTS GRID ── */}
      <section className="w-full pb-24 px-6">
        <div className="max-w-5xl mx-auto">
          {filteredPosts.length === 0 ? (
            <div className="text-center py-20 text-muted font-sans">
              No posts in this category yet. Check back soon.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredPosts.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="group p-7 rounded-2xl bg-surface border border-border-subtle hover:border-primary/30 transition-colors duration-300 flex flex-col gap-4 shadow-sm hover:shadow-[0_0_20px_rgba(166,236,224,0.06)]"
                >
                  {/* Category + meta */}
                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest font-mono ${CATEGORY_COLORS[post.category]}`}>
                      {post.category}
                    </span>
                    <span className="text-[10px] font-mono text-muted/60">
                      {post.readTime}
                    </span>
                  </div>

                  {/* Title */}
                  <h2 className="text-lg font-bold font-sans text-foreground group-hover:text-primary transition-colors leading-snug">
                    {post.title}
                  </h2>

                  {/* Excerpt */}
                  <p className="text-sm text-muted font-sans leading-relaxed flex-1">
                    {post.excerpt}
                  </p>

                  {/* Footer */}
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-[10px] font-mono text-muted/50">
                      {formatDate(post.date)}
                    </span>
                    <span className="flex items-center gap-1 text-xs font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                      Read
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── BLOG CTA ── */}
      <section className="w-full py-20 border-t border-border-subtle px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl font-sans font-bold text-foreground mb-3">
            Want personalized coaching for your track?
          </h2>
          <p className="text-muted font-sans text-sm mb-8 max-w-md mx-auto">
            Reading about transitions is one thing. Having an AI listen to your actual track and tell you exactly which transition is wrong is another.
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

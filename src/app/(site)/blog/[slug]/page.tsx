import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/site/blog-list";
import { CoverArt } from "@/components/site/line-art";
import { ReadProgress } from "@/components/site/read-progress";
import { POSTS, longDay } from "@/lib/content";
import { SITE } from "@/lib/site";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => POSTS.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const p = POSTS.find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.summary, alternates: { canonical: `/blog/${p.slug}/` }, openGraph: { type: "article", title: p.title, description: p.summary, publishedTime: p.date, images: [`${SITE.base}/og.png`] } } : {};
}
export default async function Article({ params }: P) {
  const { slug } = await params;
  const i = POSTS.findIndex((x) => x.slug === slug);
  const p = POSTS[i];
  if (!p) notFound();
  const ld = { "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.summary, datePublished: p.date, author: { "@type": "Person", name: "Mahmoud Ragab" } };
  const more = [POSTS[(i + 1) % POSTS.length], POSTS[(i + 2) % POSTS.length]];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <ReadProgress />
      <article className="wrap pt-12 pb-20">
        <div className="mx-auto max-w-[46rem]"><Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"><ArrowLeft size={16} aria-hidden />All articles</Link><h1 className="display mt-7 text-[clamp(38px,6vw,68px)] leading-[1.02]!">{p.title}</h1><p className="mt-5 text-xl leading-relaxed text-muted">{p.summary}</p><p className="mt-6 text-sm text-muted">{longDay(p.date)}, {p.minutes} minute read</p></div>
        <CoverArt seed={p.seed} className="mt-10 h-56 rounded-[20px] sm:h-[380px]" />
        <div className="mx-auto mt-12 grid max-w-[42rem] gap-5 text-[18px] leading-[1.7]">{p.body.map((b, k) => <div key={k} className="grid gap-3">{b.h && <h2 className="heading mt-6 text-[27px]">{b.h}</h2>}{b.p && <p>{b.p}</p>}{b.list && <ul className="grid gap-3">{b.list.map((l) => <li key={l} className="flex gap-4"><span aria-hidden className="mt-[9px] size-3.5 shrink-0 rounded-full border-4 border-[var(--l1)]" />{l}</li>)}</ul>}</div>)}</div>
      </article>
      <section className="border-t bg-surface py-20"><div className="wrap"><h2 className="heading mb-9 text-[32px]">Keep reading</h2><div className="grid gap-10 sm:grid-cols-2">{more.map((m) => <PostCard key={m.slug} p={m} />)}</div></div></section>
    </>
  );
}

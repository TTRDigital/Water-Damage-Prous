import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getCategories, getContentPages, getPages, getPosts, getTextPages, usesNewDesign } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { articleSchema, breadcrumbSchema, faqSchema, postFaqs } from "@/lib/schema";
import { SectionPage, pageImage } from "@/components/pages/SectionPage";
import { ContentPageView, postAsPage } from "@/components/pages/ContentPageView";
import { LegacyShell } from "@/components/legacy/LegacyShell";
import { CommentForm } from "@/components/legacy/CommentForm";
import { PortableBody } from "@/components/ui/PortableBody";
import { JsonLd } from "@/components/ui/JsonLd";
import { renamedPages } from "@/lib/renamed-pages";
import { DEMO_BASE, demoAddition, emptyAddition } from "@/lib/data/addition-demo";

/** The page-addition demo (lib/data/addition-demo.ts): preview deployments and local builds only, never on production. */
const demo = (slug: string) => (process.env.VERCEL_ENV === "production" ? undefined : slug === "addition-preview" ? demoAddition : slug === "addition-preview-empty" ? emptyAddition : undefined);
import { legalPages } from "@/lib/data/legal";
import { LegalPage } from "@/components/pages/LegalPage";

/*
 * Every page at the root, as on the old site: section pages (about, contact, services, service
 * areas), blog posts (/<post>/) and the Alexandria text page. The old site's own posts and the text
 * page use the old site's other template (components/legacy), as they did there; posts made later in
 * Sanity (TTR OS's) use the new-page design (ContentPageView). A new page made in Sanity (type
 * "contentPage") comes last, so it can never take the address of a page the site already has.
 */

// A slug that was not built ahead is rendered on request: in draft preview (lib/preview.ts) that is how an
// unpublished post or new page (e.g. TTR OS's scratch draft) shows. For visitors nothing changes: published content has no
// such slug, so resolve() finds nothing and it is the same 404 as before.
export const dynamicParams = true;

type Resolved =
  | { kind: "page"; page: Awaited<ReturnType<typeof getPages>>[number] }
  | { kind: "post"; post: Awaited<ReturnType<typeof getPosts>>[number] }
  | { kind: "text"; text: Awaited<ReturnType<typeof getTextPages>>[number] }
  | { kind: "content"; content: Awaited<ReturnType<typeof getContentPages>>[number] };

async function resolve(slug: string): Promise<Resolved | null> {
  const [pages, posts, texts] = await Promise.all([getPages(), getPosts(), getTextPages()]);
  const page = pages.find((p) => p.slug === slug && slug !== "");
  if (page) return { kind: "page", page };
  const post = posts.find((p) => p.slug === slug);
  if (post) return { kind: "post", post };
  const text = texts.find((t) => t.slug === slug);
  if (text) return { kind: "text", text };
  const content = (await getContentPages()).find((c) => c.slug === slug);
  if (content) return { kind: "content", content };
  return null;
}

export async function generateStaticParams() {
  const [pages, posts, texts, added] = await Promise.all([getPages(), getPosts(), getTextPages(), getContentPages()]);
  return [...new Set([...pages.filter((p) => p.slug), ...posts, ...texts, ...added, ...legalPages].map((x) => x.slug))].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const r = await resolve(slug);
  if (!r && demo(slug)) return { title: { absolute: "Page addition demo - Water Damage Pro" }, robots: { index: false, follow: false } };
  if (!r) {
    // The footer's Privacy and Accessibility pages (lib/data/legal.ts), when no other page has the address.
    const legal = legalPages.find((l) => l.slug === slug);
    return legal ? pageMetadata({ ...legal.seo, noIndex: legal.draft }, `/${slug}/`) : {};
  }
  const path = `/${slug}/`;
  if (r.kind === "page") return pageMetadata(r.page.seo, path, pageImage(r.page));
  if (r.kind === "post") {
    const m = pageMetadata(r.post.seo, path, r.post.image);
    return { ...m, openGraph: { ...m.openGraph, type: "article", publishedTime: r.post.date } };
  }
  if (r.kind === "content") return pageMetadata(r.content.seo, path, r.content.image);
  return pageMetadata(r.text.seo, path);
}

export default async function SlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = await resolve(slug);
  const add = r ? undefined : demo(slug);
  if (add) {
    const base = (await getPages()).find((p) => p.slug === DEMO_BASE);
    if (base) return <SectionPage page={base} addition={add} />;
  }
  if (!r) {
    const legal = legalPages.find((l) => l.slug === slug);
    if (legal) return <LegalPage page={legal} />;
    // A Sanity page that moved to a new address: its old address forwards there, once no page answers at it.
    const moved = renamedPages[slug];
    if (moved) permanentRedirect(moved);
    notFound();
  }
  if (r.kind === "page") return <SectionPage page={r.page} />;
  if (r.kind === "content") return <ContentPageView page={r.content} />;

  if (r.kind === "post") {
    const { post } = r;
    const categories = await getCategories();
    const cat = categories.find((c) => c.slug === post.category);
    // A post TTR OS made, or an old one TTR OS marked (ttrDesign "v2"), uses the new-page design; the old site's other posts keep the old post template.
    if (usesNewDesign(post)) return <ContentPageView page={postAsPage(post)} post={post} category={cat} />;
    const faqs = postFaqs(post.body);
    const id = post.wpId ? `post-${post.wpId} ` : "";
    return (
      <LegacyShell path={`/${post.slug}/`} bodyClass={`wp-singular post-template-default single single-post${post.wpId ? ` postid-${post.wpId}` : ""} single-format-standard`}>
        <JsonLd
          data={breadcrumbSchema([
            { name: "Home", path: "/" },
            ...(cat ? [{ name: cat.title, path: `/category/${cat.slug}/` }] : []),
            { name: post.title, path: `/${post.slug}/` },
          ])}
        />
        <JsonLd data={articleSchema(post)} />
        {faqs.length ? <JsonLd data={faqSchema(faqs)} /> : null}
        <main id="content" className={`site-main ${id}post type-post status-publish format-standard${post.image ? " has-post-thumbnail" : ""} hentry category-${post.category}`}>
          <div className="page-header">
            <h1 className="entry-title">{post.title}</h1>
          </div>
          <div className="page-content">
            {post.css ? <style>{post.css}</style> : null}
            <PortableBody blocks={post.body} />
          </div>
          {post.comments ? <CommentForm slug={post.slug} postId={post.wpId} /> : null}
        </main>
      </LegacyShell>
    );
  }

  const { text } = r;
  return (
    <LegacyShell path={`/${text.slug}/`} bodyClass={`wp-singular page-template-default page${text.wpId ? ` page-id-${text.wpId}` : ""}`}>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: text.title, path: `/${text.slug}/` }])} />
      <main id="content" className={`site-main ${text.wpId ? `post-${text.wpId} ` : ""}page type-page status-publish${text.seo.image ? " has-post-thumbnail" : ""} hentry`}>
        <div className="page-header">
          <h1 className="entry-title">{text.title}</h1>
        </div>
        <div className="page-content">
          <PortableBody blocks={text.body} />
        </div>
      </main>
    </LegacyShell>
  );
}

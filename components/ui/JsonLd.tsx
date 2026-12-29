import { overrideFor, overrideSchema, pagesWithSchema } from "@/lib/seo-overrides";
import { UnlessReplaced } from "@/components/ui/UnlessReplaced";

type Data = Record<string, unknown> | Record<string, unknown>[];

/** Pages whose structured data comes from seo/overrides.json. */
const replaced = pagesWithSchema();

/** A JSON-LD block, escaped so content can never close the tag. */
function Block({ data }: { data: Data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/**
 * Renders a JSON-LD block the site makes itself. It stays off a page whose data comes from seo/overrides.json, so
 * nothing is listed twice. `path` (given once per page, by the page shells SiteShell and LegacyShell): the page's
 * address; the page's structured data from seo/overrides.json, if it has any there, is printed before the block.
 * Same element in the same place either way, so an empty file changes nothing on any page.
 */
export function JsonLd({ data, path }: { data: Record<string, unknown>; path?: string }) {
  const block = replaced.length ? <UnlessReplaced pages={replaced}><Block data={data} /></UnlessReplaced> : <Block data={data} />;
  const page = path ? overrideSchema(overrideFor(path)) : null;
  return page ? (
    <>
      <Block data={page} />
      {block}
    </>
  ) : (
    block
  );
}

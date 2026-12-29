import { createPortal } from "react-dom";
import { SITE_NAME, SITE_URL } from "../config";
import { structuredData } from "../seo";

// The build and the browser render the same tags. React escapes text and attributes.
export function HeadTags({ page }) {
  const title = `${page.title} | ${SITE_NAME}`;
  return (
    <>
      <title data-seo="">{title}</title>
      {page.noindex ? <meta data-seo="" name="robots" content="noindex, follow" /> : page.path && (
        <>
          <meta data-seo="" name="description" content={page.description} />
          <link data-seo="" rel="canonical" href={SITE_URL + page.path} />
          <meta data-seo="" property="og:type" content="website" />
          <meta data-seo="" property="og:site_name" content={SITE_NAME} />
          <meta data-seo="" property="og:title" content={title} />
          <meta data-seo="" property="og:description" content={page.description} />
          <meta data-seo="" property="og:url" content={SITE_URL + page.path} />
          <meta data-seo="" property="og:image" content={SITE_URL + "/about-study.webp"} />
          <meta data-seo="" name="twitter:card" content="summary_large_image" />
          <script data-seo="" type="application/ld+json" dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData(page)).replace(/</g, "\\u003c"),
          }} />
        </>
      )}
    </>
  );
}

export default function PageHead({ page }) {
  return typeof document === "undefined" ? null : createPortal(<HeadTags page={page} />, document.head);
}

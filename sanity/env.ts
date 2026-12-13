/**
 * Water Damage Pro Sanity project. The project ID is public (it is in every
 * image URL). It is pinned here on purpose: NEXT_PUBLIC_SANITY_PROJECT_ID no
 * longer overrides it, because environments shared with other sites (TTR's
 * cloud sessions, for one) set that variable to another project, and a build
 * there silently read the wrong site's content.
 */
export const projectId = "q30nj6mr";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = "2025-02-19";

import { objectTypes } from "./objects";
import { sectionTypes } from "./sections";
import { documentTypes } from "./documents";
import { contentSection, pageAddition } from "./pageAddition";

// Page additions (TTR OS approved changes to existing pages, TTR-4331; lib/page-addition.ts).
export const schemaTypes = [...objectTypes, ...sectionTypes, ...documentTypes, contentSection, pageAddition];

/** Documents with exactly one copy (no create/duplicate/delete). */
export const singletonTypes = new Set(["siteSettings"]);

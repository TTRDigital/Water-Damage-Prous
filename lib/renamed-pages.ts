/*
 * Pages made in Sanity (TTR OS's) whose address changed after they were staged: old address -> new address.
 * The old address forwards only once nothing answers there any more (app/(site)/[slug]/page.tsx), so the
 * code and the Sanity address change can go live in either order: until the page's address is changed in
 * Sanity, the page still shows at the old one.
 */
export const renamedPages: Record<string, string> = {
  // The Lanham post: its address now matches its title, "Water Damage in Lanham, MD: ..." (fix 6, TTR-3973).
  "water-extraction-dehumidification-lanham": "/water-damage-lanham-md/",
};

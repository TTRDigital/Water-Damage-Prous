import type { Img } from "@/lib/types";

/**
 * The business's own photos (its crews, trucks and equipment on real jobs), one clean file set per photo in
 * public/images/uploads/2026/12 (wdp-<key>-<width>.webp/.jpg). The old media library served different pictures
 * under the same name depending on size and format; these are consistent, and each section uses the photo that
 * matches its text (see lib/data and components/sections/Sections.tsx).
 */
export const photos = {
  equipment: { alt: "Rows of Water Damage Pro air movers and dehumidifiers ready in the warehouse", width: 1600, height: 1066, sizes: [480, 640, 800, 1600], pos: "50% 60%" },
  "storm-tree": { alt: "A large tree fallen across the roof of a house after a storm", width: 2400, height: 1800, sizes: [480, 640, 800, 1600, 2400], pos: "40% 50%" },
  "storm-van": { alt: "Water Damage Pro van on a street of storm-damaged homes", width: 1448, height: 965, sizes: [480, 640, 800, 1440], pos: "30% 60%" },
  "night-van": { alt: "Water Damage Pro technician carrying an air mover from the van to a home at night", width: 2400, height: 1601, sizes: [480, 640, 800, 1440, 2400], pos: "78% 60%" },
  "fire-house": { alt: "A two-storey house with fire and smoke coming from an upstairs window", width: 2400, height: 1800, sizes: [480, 640, 800, 1600, 2400], pos: "60% 45%" },
  "fire-room": { alt: "A living room with fire and smoke damage on the wall and floor", width: 2400, height: 1800, sizes: [480, 640, 800, 1600, 2400], pos: "55% 45%" },
  inspect: { alt: "Water Damage Pro technician checking a water-stained wall with a moisture meter and a tablet", width: 2400, height: 1601, sizes: [480, 640, 800, 1600, 2400], pos: "62% 45%" },
  "flood-house": { alt: "A house surrounded by flood water", width: 1448, height: 1086, sizes: [480, 640, 800, 1440], pos: "50% 45%" },
  "extract-orange": {
    alt: "Water Damage Pro technician extracting water from a hardwood floor with air movers running",
    width: 2400,
    height: 1800,
    sizes: [480, 640, 800, 1600, 2400],
    pos: "35% 50%",
  },
  "extract-navy": { alt: "Water Damage Pro technician extracting water from a living room floor", width: 1600, height: 1200, sizes: [480, 640, 800, 1600], pos: "45% 50%" },
  "office-dry": { alt: "Air movers drying an office floor between rows of cubicles", width: 1920, height: 1440, sizes: [480, 640, 800, 1600, 1920], pos: "40% 60%" },
  team: { alt: "The Water Damage Pro team in front of their truck and office", width: 1520, height: 1520, sizes: [480, 640, 760, 1520], pos: "50% 70%" },
  containment: { alt: "Technician setting up plastic containment and air movers in a hallway", width: 1448, height: 1086, sizes: [480, 640, 800, 1440], pos: "25% 55%" },
  consult: { alt: "Water Damage Pro technician going over the estimate on a laptop with a homeowner", width: 1448, height: 1086, sizes: [480, 640, 800, 1440], pos: "50% 40%" },
  "kitchen-extract": { alt: "Technician extracting water from a kitchen floor with an air mover", width: 2400, height: 1800, sizes: [480, 640, 800, 1440, 2400], pos: "40% 50%" },
  "hall-dry": { alt: "Air movers and a dehumidifier drying a commercial hallway", width: 1600, height: 1200, sizes: [480, 640, 800, 1440], pos: "50% 60%" },
} as const;

export type PhotoKey = keyof typeof photos;

const dir = "/images/uploads/2026/12/";

/** A photo as an Img with the old <picture> markup (WebP source + JPG), for components/ui/Photo.tsx. */
export function photo(key: PhotoKey, opts: { sizes?: string; eager?: boolean; alt?: string } = {}): Img {
  const p = photos[key];
  const list = (ext: string) => p.sizes.map((w) => `${dir}wdp-${key}-${w}.${ext} ${w}w`).join(", ");
  const largest = p.sizes[p.sizes.length - 1];
  const sizes = opts.sizes ?? "(max-width:820px) 100vw, 50vw";
  return {
    // The subject's place in the photo: every frame crops around it (object-position).
    pos: p.pos,
    src: `${dir}wdp-${key}-${largest}.jpg`,
    alt: opts.alt ?? p.alt,
    width: largest,
    height: Math.round((p.height * largest) / p.width),
    picture: {
      webp: list("webp"),
      webpSizes: sizes,
      srcset: list("jpg"),
      sizes: opts.eager ? sizes : `auto, ${sizes}`,
      loading: opts.eager ? undefined : "lazy",
      decoding: "async",
      fetchPriority: opts.eager ? "high" : undefined,
    },
  };
}

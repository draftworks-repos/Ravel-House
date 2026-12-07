export const imageRoot = "/new-image/";
export const frameCount = 240;

export function framePath(frame, mobile = false) {
  const directory = mobile ? "build-sequence-mobile" : "build-sequence";
  return `/${directory}/frame-${String(frame).padStart(4, "0")}.webp`;
}

export const chapters = [
  {
    title: "The ground",
    frame: 1,
    still: 1,
    description: "The sequence begins with the open plot. The street and neighboring homes give a sense of how the house will sit on the site.",
  },
  {
    title: "The base",
    frame: 48,
    still: 48,
    description: "The slab marks out the footprint of the house. The first vertical supports rise from it.",
  },
  {
    title: "The structure",
    frame: 54,
    still: 90,
    description: "Columns and beams define the rooms. Brickwork begins to give the ground level its weight and rhythm.",
  },
  {
    title: "The envelope",
    frame: 119,
    still: 165,
    description: "The upper volume closes in. Glazing, timber-toned cladding and the concrete entry frame give the exterior its distinct layers.",
  },
  {
    title: "The residence",
    frame: 192,
    still: 240,
    description: "The volumes, openings and entrance read as a whole. The completed view brings the construction sequence back to the house you first saw.",
  },
];

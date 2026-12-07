export const photoViews = [
  { file: "quarter", label: "Față · perspectivă" },
  { file: "left", label: "Lateral stânga" },
  { file: "front", label: "Față" },
  { file: "right", label: "Lateral dreapta" },
  { file: "rear", label: "Spate" },
] as const;
export type PhotoAngle = (typeof photoViews)[number]["file"];

// Rough creatine figures (g per 100 g) for the foods that have any: meat and fish.
// No food database lists creatine, so these are typical published values for the raw food
// (cooking loses some). Dairy has a trace, eggs and plants none, and mixed dishes are left at zero,
// so on a mostly vegetarian diet this reads near zero unless a supplement is ticked.

const MIXED = /\b(pizza|sandwich|burger|pasta|lasagn[ae]|sauce|soup|pie|noodles?|rolls?|salad|substitute|oil|broth|stock|flavou?r)\b/;

const table: { match: RegExp; creatine: number }[] = [
  { match: /\b(herring|kippers?)\b/, creatine: 0.8 },
  { match: /\b(beef|steak|pork|lamb|veal|venison|salmon|tuna)\b/, creatine: 0.45 },
  { match: /\b(chicken|turkey|duck|rabbit)\b/, creatine: 0.35 },
  { match: /\b(cod|haddock|pollock|plaice|trout|mackerel|sardines?|fish|ham|bacon)\b/, creatine: 0.3 },
];

export const estimateCreatine = (name: string): number | undefined => {
  const n = name.toLowerCase();
  if (MIXED.test(n)) return undefined;
  for (const row of table) if (row.match.test(n)) return row.creatine;
  return undefined;
};

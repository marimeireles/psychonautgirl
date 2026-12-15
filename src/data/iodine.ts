// Rough iodine figures (µg per 100 g) for the foods that supply most of it.
// USDA FoodData Central lists iodine for only a handful of foods, so without these the
// iodine bar would sit near zero whatever was eaten. Figures are typical values from the
// US iodine fact sheet (NIH ODS) and UK food tables; real amounts vary a lot with season,
// farming and brand, so read the bar as a guide. Foods not listed here count as zero, as do mixed dishes (pizza, cake, sandwiches),
// though those and bread, grains, fruit and vegetables each add a little: the bar reads low, not high.
// Iodised salt only counts when the food is named as iodised: most UK salt is not.

const NOT_DAIRY = /\b(soy|soya|almond|oat|coconut|rice|cashew|hemp|pea|plant|vegan|non-?dairy)\b/;

// dishes where the dairy or egg is only one ingredient among many: left at zero, not guessed
const MIXED = /\b(pizza|sandwich|burger|cake|pasta|macaroni|lasagn[ae]|sauce|bread|crackers?|soup|pie|cookies?|biscuits?|noodles?|rolls?|salad|chocolate|substitute|eggplant)\b/;
const notDairy = new RegExp(`${NOT_DAIRY.source}|${MIXED.source}`);

const table: { match: RegExp; skip?: RegExp; iodine: number }[] = [
  { match: /\b(seaweed|nori|wakame|kelp|kombu|dulse)\b/, iodine: 2000 },
  { match: /\biodi[sz]ed\b.*\bsalt\b|\bsalt\b.*\biodi[sz]ed\b/, iodine: 5000 },
  { match: /\bhaddock\b/, iodine: 250 },
  { match: /\b(cod|pollock|whiting|plaice|fish sticks?|fish fingers?)\b/, skip: /cod liver|cape cod/, iodine: 150 },
  { match: /\b(oysters?|mussels?|scallops?|lobster|crab)\b/, iodine: 100 },
  { match: /\b(mackerel|kippers?|herring)\b/, iodine: 50 },
  { match: /\b(salmon|sardines?|trout|shrimps?|prawns?)\b/, iodine: 25 },
  { match: /\btuna\b/, iodine: 10 },
  { match: /\b(yogurt|yoghurt|kefir)\b/, skip: notDairy, iodine: 50 },
  { match: /\beggs?\b/, skip: MIXED, iodine: 50 },
  { match: /\b(cheese|cheddar|mozzarella|parmesan|feta|halloumi|paneer)\b/, skip: notDairy, iodine: 35 },
  { match: /\bmilk\b/, skip: notDairy, iodine: 30 },
  { match: /\b(ice cream|custard)\b/, skip: notDairy, iodine: 25 },
];

export const estimateIodine = (name: string): number | undefined => {
  const n = name.toLowerCase();
  for (const row of table) if (row.match.test(n) && !(row.skip && row.skip.test(n))) return row.iodine;
  return undefined;
};

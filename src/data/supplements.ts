// What a ticked item on the vitamins & meds list adds to the nutrient bars.
// The item's own name says what it is and how much: "vitamin c 1000 mg", "d3 2000 iu",
// "magnesium citrate 500mg", "b12 1000 mcg". No dose in the name = nothing is counted
// (except fish oil and creatine, which have a usual dose, and a "b complex", which counts as the tablet listed below).
//
// Food and supplements are counted differently:
//   food         in full. The targets are written as amounts eaten and already allow for how much of a
//                nutrient a normal diet lets through (iron's 18 mg assumes under a fifth is absorbed;
//                zinc's target was raised for a diet high in grains and pulses). Discounting food again
//                would count that loss twice.
//   supplements  in full at food-sized doses, and for less (or more) where a tablet behaves differently:
//     vitamin C   absorbed almost fully up to about 200 mg, then about 40% of the rest (Levine 1996)
//     B12         about 1.5 µg by the active route plus about 1% of the dose passively; food B12 is
//                 about half absorbed, so the tablet counts as (1.5 + 1% of dose) x 2
//     magnesium   the oxide form is absorbed far worse than citrate, glycinate or food: counted at 30%
//     calcium     the gut takes up less of each dose past about 500 mg: the rest counts at 60%
//     iron, zinc  uptake levels off at large doses: past 45 mg of iron or 20 mg of zinc the rest counts at half
//     vitamin E   the synthetic form ("dl") is half as active as the natural one
//     folic acid  absorbed better than food folate: x 1.7 (dietary folate equivalents)
//   Everything else (vitamin D, omega-3, iodine, selenium, creatine...) counts at the label dose.
// These are rough, and only there so a megadose does not read as weeks of intake.

export interface SupplementDose {
  key: string; // nutrient key in ./nutrients.ts
  amount: number; // what it counts as, in that nutrient's unit
  label: number; // what the name says, in that nutrient's unit
}

const rules: { key: string; match: RegExp; unit: "g" | "mg" | "µg"; usual?: number }[] = [
  { key: "omega3", match: /omega|fish oil|algae? oil|algal|aceite de pescado/, unit: "g", usual: 0.6 },
  { key: "creatine", match: /creatin/, unit: "g", usual: 3 },
  { key: "b12", match: /\bb[\s-]?12\b|cobalamin/, unit: "µg" },
  { key: "b6", match: /\bb[\s-]?6\b|pyridox/, unit: "mg" },
  { key: "folate", match: /folate|folic/, unit: "µg" },
  { key: "vitC", match: /vitamin c\b|\bvit\.? c\b|ascorb/, unit: "mg" },
  { key: "vitD", match: /vitamin d|\bvit\.? d|\bd3\b/, unit: "µg" },
  { key: "vitE", match: /vitamin e\b|\bvit\.? e\b|tocopher/, unit: "mg" },
  { key: "vitA", match: /vitamin a\b|retinol/, unit: "µg" },
  { key: "vitK", match: /vitamin k|\bk2\b|\bmk-?7\b/, unit: "µg" },
  { key: "magnesium", match: /magnesi/, unit: "mg" },
  { key: "iron", match: /\biron\b|ferrous|hierro/, unit: "mg" },
  { key: "zinc", match: /\bzinc\b/, unit: "mg" },
  { key: "calcium", match: /calcium|calcio/, unit: "mg" },
  { key: "selenium", match: /seleni/, unit: "µg" },
  { key: "iodine", match: /iodine|iodide|\bkelp\b/, unit: "µg" },
  { key: "choline", match: /choline/, unit: "mg" },
  { key: "potassium", match: /potassium/, unit: "mg" },
];

const IN_MG: Record<string, number> = { g: 1000, mg: 1, mcg: 0.001, ug: 0.001, "µg": 0.001, "μg": 0.001 };
const FROM_MG = { g: 0.001, mg: 1, "µg": 1000 };

// the nutrient's own unit per IU, for the vitamins still sold in IU
const perIU = (key: string, name: string): number | undefined =>
  key === "vitD" ? 0.025 : key === "vitE" ? (/\bdl\b|synthetic/.test(name) ? 0.45 : 0.67) : key === "vitA" ? 0.3 : undefined;

const absorbed = (key: string, dose: number, name: string): number => {
  if (key === "vitC") return dose <= 200 ? dose : 200 + (dose - 200) * 0.4;
  if (key === "b12") return dose <= 3 ? dose : (1.5 + dose * 0.01) * 2;
  if (key === "magnesium") return /oxide/.test(name) ? dose * 0.3 : dose;
  if (key === "folate") return /folic/.test(name) ? dose * 1.7 : dose;
  if (key === "calcium") return dose <= 500 ? dose : 500 + (dose - 500) * 0.6;
  if (key === "iron") return dose <= 45 ? dose : 45 + (dose - 45) * 0.5;
  if (key === "zinc") return dose <= 20 ? dose : 20 + (dose - 20) * 0.5;
  return dose;
};

// Tablets that hold several nutrients at once, by what their label gives per tablet (in each nutrient's unit).
// B complex: thiamin 25 mg, riboflavin 20 mg, niacin 100 mg, B6 10 mg, folic acid 400 µg, B12 250 µg,
// pantothenic acid 60 mg, choline 50 mg (plus biotin and inositol, which have no bar).
const blends: { match: RegExp; holds: Record<string, number> }[] = [
  {
    match: /\bb[\s-]?complex|complejo b|\bb[\s-]?(50|100)\b/,
    holds: { b1: 25, b2: 20, b3: 100, b6: 10, folate: 400, b12: 250, b5: 60, choline: 50 },
  },
];

// everything a ticked item adds: one nutrient for most, several for a blend
export const supplementDoses = (itemName: string): SupplementDose[] => {
  const name = itemName.toLowerCase();
  const blend = blends.find((b) => b.match.test(name));
  if (blend)
    return Object.entries(blend.holds).map(([key, label]) => ({
      key,
      label,
      // the folate in a tablet is folic acid
      amount: key === "folate" ? label * 1.7 : absorbed(key, label, name),
    }));
  const one = supplementDose(itemName);
  return one ? [one] : [];
};

const supplementDose = (itemName: string): SupplementDose | undefined => {
  const name = itemName.toLowerCase();
  const rule = rules.find((r) => r.match.test(name));
  if (!rule) return undefined;
  const m = name.match(/(\d+(?:[.,]\d+)?)\s*(mg|mcg|µg|μg|ug|g|iu|ui)\b/);
  let label: number | undefined;
  if (m) {
    const n = parseFloat(m[1].replace(",", "."));
    if (m[2] === "iu" || m[2] === "ui") {
      const k = perIU(rule.key, name);
      if (k !== undefined) label = n * k;
    } else {
      label = n * IN_MG[m[2]] * FROM_MG[rule.unit];
      if (rule.key === "vitE" && /\bdl\b|synthetic/.test(name)) label *= 0.5;
    }
  }
  // fish oil and creatine: a number in the name is the weight of the whole capsule or scoop, so only creatine's is used
  if (rule.key === "omega3") label = rule.usual;
  if (label === undefined) label = rule.usual;
  if (label === undefined || !(label > 0)) return undefined;
  return { key: rule.key, amount: absorbed(rule.key, label, name), label };
};

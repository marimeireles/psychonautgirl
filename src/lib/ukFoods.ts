// The UK's official food tables (McCance and Widdowson's Composition of Foods Integrated Dataset, 2021;
// Open Government Licence), searched in the browser: no network, so it works when the US database is down.
// src/data/cofid.json is built from the gov.uk spreadsheet by scripts/build_cofid.py and is loaded the first
// time something is searched. Values are per 100 g. The tables have no amino acids or choline,
// and the diary's niacin figure for these foods already includes what the body makes from tryptophan.
import type { FoodHit } from "./foodApi";
import type { Per100 } from "@/data/nutrients";

interface Table {
  keys: string[];
  foods: (string | number | null)[][];
}

let table: Promise<Table> | undefined;
const load = () => (table ??= import("@/data/cofid.json").then((m) => (m.default ?? m) as unknown as Table));

// ids below this never clash with USDA ids (positive) or my foods (small negatives)
const ID_BASE = -100_000;

// "bananas" finds "banana" and the other way round
const stem = (w: string) => (w.length > 3 ? w.replace(/(es|s)$/, "") : w);

export const searchUkFoods = async (text: string, limit = 8): Promise<FoodHit[]> => {
  const words = text.toLowerCase().split(/[^\p{L}\p{N}%]+/u).filter(Boolean).map(stem);
  if (words.length === 0) return [];
  const { keys, foods } = await load();
  const scored: { i: number; score: number }[] = [];
  foods.forEach((f, i) => {
    const name = f[0] as string;
    if (!words.every((w) => name.includes(w))) return;
    const first = name.split(",")[0];
    // best: the food is named for what was typed ("bananas, flesh only" before "banana bread"); then shorter, plainer names
    const score = (words.every((w) => first.includes(w)) ? 0 : 1000) + (name.startsWith(words[0]) ? 0 : 200) + first.length * 3 + name.length - (/\b(raw|average)\b/.test(name) ? 25 : 0);
    scored.push({ i, score });
  });
  scored.sort((a, b) => a.score - b.score);
  return scored.slice(0, limit).map(({ i }) => {
    const f = foods[i];
    const per100: Per100 = {};
    keys.forEach((k, j) => {
      const v = f[j + 1];
      if (typeof v === "number") per100[k] = v;
    });
    return { fdcId: ID_BASE - i, name: f[0] as string, source: "uk", per100, portions: [], defaultGrams: 100 };
  });
};

// Foods the USDA database does not know (or gets wrong), kept by hand.
// They autocomplete in the /food search box as you type and come first in its results.
//
// To add one, copy an entry and fill in what the label or a paper gives you:
//   name      what it is called in the diary (lowercase)
//   aliases   other words that should find it ("quorn" finds "mycoprotein")
//   per100    amounts per 100 g, keyed like `nutrients` in ./nutrients.ts
//             (kcal, protein, fat, carbs, fiber, vitC, iron, lysine, ...), in that
//             nutrient's unit. Leave out what you do not know; kcal is required.
//   portions  optional quick-pick sizes, e.g. { label: "1 fillet", grams: 60 }
//   defaultGrams  what the grams box starts at (100 if left out)
//   note      where the numbers came from
import type { Per100 } from "./nutrients";

export interface MyFood {
  name: string;
  aliases?: string[];
  per100: Per100 & { kcal: number };
  portions?: { label: string; grams: number }[];
  defaultGrams?: number;
  note?: string;
}

export const myFoods: MyFood[] = [
  {
    name: "mycoprotein (quorn)",
    aliases: ["quorn", "mycoprotein", "myco protein", "fusarium"],
    note:
      "Plain mycoprotein per 100 g as eaten (wet weight): Finnigan et al. 2019 (Curr Dev Nutr, table 1) and Holt et al. 2023 (J Agric Food Chem, table 4). " +
      "Amino acids are Holt's mg per g protein times 11 g protein. Quorn products (mince, pieces, fillets) are mostly mycoprotein but differ a little: check the pack. " +
      "Omega-3 is an estimate: about 0.4 g ALA out of its 1.8 g polyunsaturated fat, and no DHA or EPA (a fungus makes none).",
    per100: {
      kcal: 85,
      protein: 11,
      fat: 2.9,
      carbs: 3,
      fiber: 6,
      omega3: 0,
      ala: 0.4,
      b1: 0.1,
      b2: 0.3,
      folate: 114,
      choline: 180,
      calcium: 48,
      iron: 0.39,
      phosphorus: 290,
      potassium: 71,
      zinc: 7.6,
      selenium: 20,
      sodium: 5,
      histidine: 0.39,
      isoleucine: 0.57,
      leucine: 0.95,
      lysine: 0.91,
      threonine: 0.61,
      tryptophan: 0.18,
      valine: 0.6,
      // methionine and phenylalanine only: cysteine and tyrosine are not published, so these two read low
      metcys: 0.24,
      phetyr: 0.56,
    },
  },
  {
    name: "cashew clusters",
    aliases: ["cashew cluster", "nut clusters", "cashew almond pumpkin seed clusters"],
    note:
      "51% cashews, 15% almonds, cane sugar, pumpkin seeds. Energy, fat, carbs and protein are scaled up from a 30 g serving label (163 kcal, 10.7 g fat, 10.5 g carbs, 5.4 g protein). " +
      "Fibre and sodium are rough, taken from other brands' labels (about 1.5 g and 90 mg per 30 g). No vitamins, other minerals or amino acids. " +
      "Omega-3 is estimated from the ingredients (taking about 18% pumpkin seeds and 16% sugar): a little ALA from the cashews and seeds, and no DHA or EPA.",
    defaultGrams: 30,
    portions: [{ label: "serving (4–5 clusters)", grams: 30 }],
    per100: {
      kcal: 543,
      protein: 18,
      fat: 35.7,
      carbs: 35,
      fiber: 5,
      sodium: 300,
      omega3: 0,
      ala: 0.05,
    },
  },
  {
    name: "mango and passion fruit coop juice",
    aliases: ["co-op", "coop", "mango passionfruit juice", "mango passion fruit smoothie", "juice"],
    note:
      "From the carton label, which is per 100 ml: enter millilitres in the grams box (100 g here means 100 ml). " +
      "Apple juice 51%, mango purée 22%, banana purée 10%, apple purée 7%, passion fruit juice 5%, peach purée 4%, lemon juice 1%. " +
      "All 11 g of carbs are sugars. Sodium is the label's 0.01 g salt. No other vitamins, minerals or amino acids on the label. " +
      "Omega-3 is estimated from the ingredients: a trace of ALA from the mango and banana, and no DHA or EPA.",
    defaultGrams: 150,
    portions: [{ label: "glass (150 ml)", grams: 150 }],
    per100: {
      kcal: 46,
      protein: 0.5,
      fat: 0.5,
      carbs: 11,
      fiber: 0.8,
      vitC: 12,
      sodium: 4,
      omega3: 0,
      ala: 0.01,
    },
  },
  {
    name: "golden syrup porridge coop",
    aliases: ["co-op", "porridge sachet", "porridge oats", "golden syrup flavour porridge oat sachets", "oats", "oatmeal"],
    note:
      "Dry weight, from the pack label: oat flakes, sugar, flavouring. One sachet is 36 g; log the milk it is made with separately. " +
      "Energy, fat, carbs (21 g of the 65 g are sugars), fibre, protein and sodium (0.03 g salt) are the label's. " +
      "Everything else is an estimate from USDA plain rolled oats: vitamins, minerals and ALA taking the sachet as about 78% oats, amino acids scaled to the label's protein. " +
      "Selenium is left out, as it depends on where the oats grew. No DHA or EPA.",
    defaultGrams: 36,
    portions: [{ label: "sachet", grams: 36 }],
    per100: {
      kcal: 373,
      protein: 9.5,
      fat: 6.6,
      carbs: 65,
      fiber: 7.2,
      sodium: 12,
      omega3: 0,
      ala: 0.08,
      vitE: 0.33,
      vitK: 1.6,
      b1: 0.36,
      b2: 0.12,
      b3: 0.87,
      b5: 0.87,
      b6: 0.08,
      folate: 25,
      choline: 32,
      calcium: 41,
      iron: 3.3,
      magnesium: 108,
      phosphorus: 320,
      potassium: 282,
      zinc: 2.8,
      copper: 0.3,
      manganese: 2.8,
      histidine: 0.2,
      isoleucine: 0.36,
      leucine: 0.71,
      lysine: 0.46,
      metcys: 0.48,
      phetyr: 0.76,
      threonine: 0.28,
      tryptophan: 0.13,
      valine: 0.5,
    },
  },
  {
    name: "milk semi-skimmed",
    aliases: ["semi skimmed milk", "semiskimmed", "milk", "coop milk", "co-op"],
    note:
      "From the carton label, which is per 100 ml: enter millilitres in the grams box (100 g here means 100 ml). " +
      "Energy, fat, carbs (all sugars), protein, sodium (0.1 g salt), B12, calcium and potassium are the label's. " +
      "Everything else is an estimate from USDA 2% milk without added vitamins A and D (UK milk is not fortified): the other vitamins and minerals as listed there, amino acids scaled to the label's protein. " +
      "Iodine is a typical figure for UK milk (about 30 µg per 100 ml; it runs higher in winter than summer).",
    defaultGrams: 200,
    portions: [
      { label: "glass (200 ml)", grams: 200 },
      { label: "for a porridge sachet (180 ml)", grams: 180 },
      { label: "splash in tea (30 ml)", grams: 30 },
    ],
    per100: {
      kcal: 50,
      protein: 3.6,
      fat: 1.8,
      carbs: 4.8,
      fiber: 0,
      sodium: 40,
      b12: 0.3,
      iodine: 30,
      calcium: 124,
      potassium: 161,
      omega3: 0,
      ala: 0.008,
      vitA: 28,
      vitC: 0.2,
      vitD: 0,
      vitE: 0.03,
      vitK: 0.2,
      b1: 0.039,
      b2: 0.185,
      b3: 0.092,
      b5: 0.356,
      b6: 0.038,
      folate: 5,
      choline: 16.4,
      iron: 0.02,
      magnesium: 11,
      phosphorus: 92,
      zinc: 0.48,
      copper: 0.006,
      manganese: 0.014,
      selenium: 2.5,
      histidine: 0.109,
      isoleucine: 0.187,
      leucine: 0.341,
      lysine: 0.301,
      metcys: 0.117,
      phetyr: 0.369,
      threonine: 0.154,
      tryptophan: 0.046,
      valine: 0.236,
    },
  },
  {
    name: "apple turnover",
    aliases: ["turnover", "apple pastry", "apple puff", "chausson aux pommes"],
    note:
      "Not from a label: these are USDA's survey values for a generic fruit turnover (FNDDS, \"Turnover, fruit\"), per 100 g. " +
      "A bakery or supermarket one can differ, mostly in fat and sugar, and in size: USDA counts one as 75 g, so weigh yours or check the pack. " +
      "About 21 g of the carbs are sugars. No manganese, B5 or amino acids are listed there.",
    defaultGrams: 75,
    portions: [
      { label: "1 turnover (75 g)", grams: 75 },
      { label: "half (38 g)", grams: 38 },
    ],
    per100: {
      kcal: 316,
      protein: 3,
      fat: 16.1,
      carbs: 42.6,
      fiber: 2.6,
      omega3: 0,
      ala: 0.568,
      vitA: 5,
      vitC: 1.3,
      vitD: 0,
      vitE: 1.72,
      vitK: 4.1,
      b1: 0.141,
      b2: 0.106,
      b3: 1.42,
      b6: 0.03,
      folate: 29,
      b12: 0.08,
      choline: 7.2,
      calcium: 22,
      iron: 1.22,
      magnesium: 10,
      phosphorus: 43,
      potassium: 65,
      zinc: 0.23,
      copper: 0.047,
      selenium: 2.4,
      sodium: 333,
    },
  },
  {
    name: "sugar'd out protein + fibre oat bar",
    aliases: ["sugard out", "sugar d out", "oat bar", "protein bar", "flapjack", "cookies and cream", "cookies & cream"],
    note:
      "Cookies & Cream, from the per-bar label as listed by Dolphin Fitness (62 g bar: 232 kcal, 11 g fat, 24 g carbs, 7.2 g fibre, 9 g protein), scaled to 100 g. " +
      "Other listings give about 220 kcal and 7 g fat a bar, and the other flavours differ a little: check the pack. " +
      "The label gives no vitamins, minerals or amino acids, so those are left out.",
    defaultGrams: 62,
    portions: [
      { label: "1 bar", grams: 62 },
      { label: "half a bar", grams: 31 },
    ],
    per100: {
      kcal: 374,
      protein: 14.5,
      fat: 17.7,
      carbs: 38.7,
      fiber: 11.6,
    },
  },
  {
    name: "live yogurt (creamy, whole milk)",
    aliases: ["yoghurt", "yogurt", "bio live", "natural yogurt", "plain yogurt", "live cultures", "probiotic"],
    note:
      "From the pot label, per 100 g: energy, fat (5.1 g of it saturated), carbs (all sugars), fibre, protein and sodium (0.09 g salt) are the label's. " +
      "Live cultures: Bifidobacterium, Lactobacillus bulgaricus, Streptococcus thermophilus. " +
      "Everything else is an estimate from USDA plain whole milk yogurt: minerals, B vitamins, vitamin C and amino acids scaled to the label's protein (3.9 g against 3.5 g), " +
      "vitamins A, D, E, K and ALA scaled to its fat (7.5 g against 3.3 g), as they travel with the milk fat. " +
      "Iodine is a typical figure for UK plain yogurt (roughly 35 to 60 µg per 100 g). No DHA or EPA.",
    defaultGrams: 125,
    portions: [
      { label: "quarter pot (125 g)", grams: 125 },
      { label: "half pot (250 g)", grams: 250 },
    ],
    per100: {
      kcal: 101,
      protein: 3.9,
      fat: 7.5,
      carbs: 4.2,
      fiber: 0.5,
      sodium: 36,
      omega3: 0,
      ala: 0.06,
      vitA: 62,
      vitC: 0.5,
      vitD: 0.2,
      vitE: 0.14,
      vitK: 0.5,
      b1: 0.033,
      b2: 0.16,
      b3: 0.084,
      b5: 0.44,
      b6: 0.036,
      folate: 8,
      b12: 0.42,
      choline: 17,
      calcium: 136,
      iron: 0.06,
      magnesium: 13,
      phosphorus: 107,
      potassium: 174,
      zinc: 0.66,
      copper: 0.01,
      manganese: 0.004,
      selenium: 2.5,
      iodine: 50,
      histidine: 0.097,
      isoleucine: 0.212,
      leucine: 0.393,
      lysine: 0.35,
      metcys: 0.153,
      phetyr: 0.409,
      threonine: 0.16,
      tryptophan: 0.022,
      valine: 0.323,
    },
  },
  {
    name: "pro milk",
    aliases: ["protein milk", "promilk", "high protein milk", "milk protein drink", "protein shake"],
    note:
      "From the bottle label, which is per 100 ml: enter millilitres in the grams box (100 g here means 100 ml). One bottle is 330 ml (206 kcal, 25.7 g protein). " +
      "Energy, fat (0.4 g saturated), carbs (6.2 g sugars), protein, sodium (0.21 g salt) and calcium are the label's. " +
      "Everything else is an estimate from USDA milk, guessing it is skimmed milk with extra milk protein: amino acids scaled to the label's protein; " +
      "phosphorus, zinc and B12 scaled like the calcium (1.9 times milk), as they sit with the protein; selenium scaled to protein; " +
      "potassium, magnesium and the other B vitamins only a little above plain milk; vitamins A, E, K and ALA scaled down to its 0.5 g fat. " +
      "Iodine is taken as the same as plain milk (about 30 µg per 100 ml), since it stays in the watery part. " +
      "The bottle lists no added vitamins. No DHA or EPA.",
    defaultGrams: 330,
    portions: [
      { label: "bottle (330 ml)", grams: 330 },
      { label: "half bottle (165 ml)", grams: 165 },
    ],
    per100: {
      kcal: 62,
      protein: 7.8,
      fat: 0.5,
      carbs: 6.6,
      fiber: 0,
      sodium: 84,
      calcium: 232,
      omega3: 0,
      ala: 0.002,
      vitA: 8,
      vitC: 0,
      vitD: 0,
      vitE: 0.01,
      vitK: 0.1,
      b1: 0.06,
      b2: 0.24,
      b3: 0.12,
      b5: 0.46,
      b6: 0.05,
      folate: 6,
      b12: 0.95,
      choline: 20,
      iron: 0.03,
      magnesium: 16,
      phosphorus: 190,
      potassium: 200,
      zinc: 0.8,
      copper: 0.01,
      manganese: 0.004,
      selenium: 7,
      iodine: 30,
      histidine: 0.236,
      isoleucine: 0.405,
      leucine: 0.739,
      lysine: 0.652,
      metcys: 0.254,
      phetyr: 0.8,
      threonine: 0.334,
      tryptophan: 0.1,
      valine: 0.511,
    },
  },
  {
    name: "crumpet",
    aliases: ["crumpets", "toasted crumpet", "warburtons", "english crumpet"],
    note:
      "Typical UK supermarket crumpet, per 100 g (about 97 kcal for a 55 g crumpet): energy, fat, carbs (about 2.5 g sugars), fibre, protein and sodium (about 1.5 g salt) " +
      "are typical pack values written from memory, not copied from your pack, and brands differ a little: check yours. Log the butter or topping separately. " +
      "Everything else is an estimate, taking a crumpet as a little under half UK white flour (which has calcium, iron, thiamin and niacin added): " +
      "vitamins and minerals from that share of flour, amino acids from wheat protein scaled to 6 g. Folic acid, being added to UK flour from late 2026, is not counted. No DHA or EPA.",
    defaultGrams: 55,
    portions: [
      { label: "1 crumpet (55 g)", grams: 55 },
      { label: "2 crumpets (110 g)", grams: 110 },
    ],
    per100: {
      kcal: 176,
      protein: 6,
      fat: 0.7,
      carbs: 35.3,
      fiber: 1.9,
      sodium: 590,
      omega3: 0,
      ala: 0.02,
      vitA: 0,
      vitC: 0,
      vitD: 0,
      vitE: 0.1,
      vitK: 0.2,
      b1: 0.14,
      b2: 0.02,
      b3: 0.9,
      b5: 0.15,
      b6: 0.07,
      folate: 12,
      b12: 0,
      choline: 5,
      calcium: 90,
      iron: 1,
      magnesium: 10,
      phosphorus: 60,
      potassium: 70,
      zinc: 0.3,
      copper: 0.07,
      manganese: 0.3,
      selenium: 2,
      histidine: 0.134,
      isoleucine: 0.207,
      leucine: 0.412,
      lysine: 0.132,
      metcys: 0.234,
      phetyr: 0.483,
      threonine: 0.163,
      tryptophan: 0.074,
      valine: 0.241,
    },
  },
  {
    name: "coxinha (corn and cheese)",
    aliases: ["coxinha", "coxinha de milho", "coxinha de queijo", "salgado", "croquette", "corn cheese croquette"],
    note:
      "Not from a label: worked out from the recipe, per 100 g of the fried coxinha. Assumed batch: 500 g wheat flour, 500 ml whole milk, 300 g canned sweet corn (dough and filling), " +
      "75 g butter, 50 g requeijão, about 40 g mozzarella (a light cheese filling), 100 g breadcrumbs, 1 egg, about 10 g salt, and about 100 g of olive oil soaked up in frying, giving roughly 1.5 kg once cooked. " +
      "Every number is an estimate from standard values for those ingredients, so expect it to be out by 15% or so either way: more cheese or a longer fry pushes fat and calories up. " +
      "Vitamin E, vitamin K and ALA are worked out for olive oil, which has little ALA. A lanchonete-sized one is taken as 90 g and a party-sized one as 25 g: weigh yours if you can.",
    defaultGrams: 90,
    portions: [
      { label: "1 coxinha (90 g)", grams: 90 },
      { label: "1 small party one (25 g)", grams: 25 },
    ],
    per100: {
      kcal: 303,
      protein: 7.3,
      fat: 14.6,
      carbs: 35.1,
      fiber: 1.6,
      sodium: 433,
      omega3: 0,
      ala: 0.08,
      vitA: 67,
      vitC: 0.5,
      vitD: 0.15,
      vitE: 1.2,
      vitK: 15,
      b1: 0.11,
      b2: 0.13,
      b3: 0.94,
      b5: 0.47,
      b6: 0.053,
      folate: 23,
      b12: 0.27,
      choline: 25,
      calcium: 82,
      iron: 1,
      magnesium: 19,
      phosphorus: 111,
      potassium: 131,
      zinc: 0.68,
      copper: 0.076,
      manganese: 0.3,
      selenium: 5.5,
      iodine: 14,
      histidine: 0.17,
      isoleucine: 0.3,
      leucine: 0.57,
      lysine: 0.31,
      metcys: 0.28,
      phetyr: 0.63,
      threonine: 0.24,
      tryptophan: 0.088,
      valine: 0.36,
    },
  },
  {
    name: "pao de queijo",
    aliases: ["pão de queijo", "pao queijo", "cheese bread", "brazilian cheese bread", "cheese roll", "tapioca cheese bread"],
    note:
      "Not from a label: worked out from the recipe, per 100 g baked. Assumed batch: 500 g tapioca starch (polvilho), 250 ml whole milk, 125 ml vegetable oil, 2 eggs, " +
      "250 g of a semi-hard cheese (meia cura, or a parmesan and mozzarella mix) and about 10 g salt, giving roughly 1.1 kg once baked. " +
      "Every number is an estimate from standard values for those ingredients, so expect it to be out by 15% or so either way: shop-bought and frozen ones usually have less cheese, " +
      "so less protein and calcium. Vitamin E, vitamin K and ALA depend on the oil (a soy or rapeseed type is assumed). A small roll is taken as 30 g and a large bakery one as 70 g.",
    defaultGrams: 30,
    portions: [
      { label: "1 small roll (30 g)", grams: 30 },
      { label: "3 small rolls (90 g)", grams: 90 },
      { label: "1 large one (70 g)", grams: 70 },
    ],
    per100: {
      kcal: 369,
      protein: 7.5,
      fat: 18.7,
      carbs: 42.5,
      fiber: 0.4,
      sodium: 544,
      omega3: 0,
      ala: 0.4,
      vitA: 81,
      vitC: 0,
      vitD: 0.3,
      vitE: 1.8,
      vitK: 10,
      b1: 0.02,
      b2: 0.17,
      b3: 0.06,
      b5: 0.32,
      b6: 0.04,
      folate: 10,
      b12: 0.5,
      choline: 34,
      calcium: 200,
      iron: 0.5,
      magnesium: 10,
      phosphorus: 157,
      potassium: 70,
      zinc: 1,
      copper: 0.03,
      manganese: 0.05,
      selenium: 7.8,
      iodine: 20,
      histidine: 0.2,
      isoleucine: 0.39,
      leucine: 0.7,
      lysine: 0.61,
      metcys: 0.27,
      phetyr: 0.74,
      threonine: 0.32,
      tryptophan: 0.097,
      valine: 0.49,
    },
  },
  {
    name: "soy chicken",
    aliases: ["garden gourmet", "vegetarian chicken", "veggie chicken", "soya chicken", "soja", "meat free chicken", "chicken style pieces"],
    note:
      "Garden Gourmet vegetarian pieces (soy protein 11.8%, egg white, wheat protein 3.7%), from the pack label per 100 g: energy, fat (0.5 g saturated), " +
      "carbs (2.7 g sugars), fibre, protein and sodium (1.3 g salt) are the label's. A portion is 75 g and the pack holds two. " +
      "Everything else is an estimate from the ingredients: amino acids from about 9.5 g soy, 3.2 g egg white and 3.1 g wheat protein; minerals mostly from the soy protein; " +
      "B vitamins from the yeast extract and egg white; vitamin E, vitamin K and ALA from about 3.5 g of sunflower and rapeseed oil. " +
      "No B12 is counted (the label lists none added). The oil it is fried in at home is not included. No DHA or EPA.",
    defaultGrams: 75,
    portions: [
      { label: "portion (75 g)", grams: 75 },
      { label: "whole pack (150 g)", grams: 150 },
    ],
    per100: {
      kcal: 148,
      protein: 15.8,
      fat: 4,
      carbs: 9.4,
      fiber: 5.8,
      sodium: 520,
      omega3: 0,
      ala: 0.15,
      vitA: 0,
      vitC: 0,
      vitD: 0,
      vitE: 1,
      vitK: 3,
      b1: 0.1,
      b2: 0.15,
      b3: 1,
      b5: 0.3,
      b6: 0.08,
      folate: 25,
      b12: 0,
      choline: 20,
      calcium: 35,
      iron: 2,
      magnesium: 20,
      phosphorus: 130,
      potassium: 150,
      zinc: 0.8,
      copper: 0.2,
      manganese: 0.3,
      selenium: 4,
      histidine: 0.38,
      isoleucine: 0.75,
      leucine: 1.27,
      lysine: 0.86,
      metcys: 0.56,
      phetyr: 1.42,
      threonine: 0.58,
      tryptophan: 0.2,
      valine: 0.81,
    },
  },
];

// my foods whose name or aliases contain every word typed
export const matchMyFoods = (text: string): MyFood[] => {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return myFoods.filter((f) => {
    const hay = [f.name, ...(f.aliases ?? [])].join(" ").toLowerCase();
    return words.every((w) => hay.includes(w));
  });
};

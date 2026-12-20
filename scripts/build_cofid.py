"""Turn the UK food composition tables (McCance and Widdowson's CoFID 2021, an .xlsx from gov.uk,
Open Government Licence) into the compact JSON the /food page searches: src/data/cofid.json.

  python3 -I scripts/build_cofid.py path/to/cofid.xlsx

Download: https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid
Needs openpyxl. Values are per 100 g. "N" (not measured) is left out, "Tr" (trace) becomes 0.
"""
import json
import re
import sys
from pathlib import Path

import openpyxl

# our nutrient key -> (sheet, column headers to try in order; a tuple of tuples means "add these up")
COLUMNS = {
    "kcal": ("1.3 Proximates", ["Energy (kcal) (kcal)"]),
    "protein": ("1.3 Proximates", ["Protein (g)"]),
    "fat": ("1.3 Proximates", ["Fat (g)"]),
    "carbs": ("1.3 Proximates", ["Carbohydrate (g)"]),
    "fiber": ("1.3 Proximates", ["AOAC fibre (g)", "NSP (g)"]),
    "sodium": ("1.4 Inorganics", ["Sodium (mg)"]),
    "potassium": ("1.4 Inorganics", ["Potassium (mg)"]),
    "calcium": ("1.4 Inorganics", ["Calcium (mg)"]),
    "magnesium": ("1.4 Inorganics", ["Magnesium (mg)"]),
    "phosphorus": ("1.4 Inorganics", ["Phosphorus (mg)"]),
    "iron": ("1.4 Inorganics", ["Iron (mg)"]),
    "copper": ("1.4 Inorganics", ["Copper (mg)"]),
    "zinc": ("1.4 Inorganics", ["Zinc (mg)"]),
    "manganese": ("1.4 Inorganics", ["Manganese (mg)"]),
    "selenium": ("1.4 Inorganics", ["Selenium (µg)"]),
    "iodine": ("1.4 Inorganics", ["Iodine (µg)"]),
    "vitA": ("1.5 Vitamins", ["Retinol Equivalent (µg)"]),
    "vitD": ("1.5 Vitamins", ["Vitamin D (µg)"]),
    "vitE": ("1.5 Vitamins", ["Vitamin E (mg)"]),
    "vitK": ("1.5 Vitamins", ["Vitamin K1 (µg)"]),
    "b1": ("1.5 Vitamins", ["Thiamin (mg)"]),
    "b2": ("1.5 Vitamins", ["Riboflavin (mg)"]),
    # niacin equivalents (with what the body makes from tryptophan), since these tables have no amino acids
    "b3": ("1.5 Vitamins", ["Niacin equivalent (mg)", "Niacin (mg)"]),
    "b6": ("1.5 Vitamins", ["Vitamin B6 (mg)"]),
    "b12": ("1.5 Vitamins", ["Vitamin B12 (µg)"]),
    "folate": ("1.5 Vitamins", ["Folate (µg)"]),
    "b5": ("1.5 Vitamins", ["Pantothenate (mg)"]),
    "vitC": ("1.5 Vitamins", ["Vitamin C (mg)"]),
    "ala": ("1.12 (PUFA per 100gFood)", ["cis n-3 C18:3 /100g food (g)", "C18:3 /100g food (g)"]),
}
# DHA + EPA, added together
OMEGA3 = ("1.12 (PUFA per 100gFood)", [["cis n-3 C20:5 /100g food (g)", "C20:5 /100g food (g)"], ["cis n-3 C22:6 /100g food (g)", "C22:6 /100g food (g)"]])
KEYS = list(COLUMNS) + ["omega3"]


def number(cell):
    if cell is None:
        return None
    if isinstance(cell, (int, float)):
        return float(cell)
    text = str(cell).strip().strip("()[]")
    if text.lower() == "tr":
        return 0.0
    try:
        return float(text)
    except ValueError:
        return None  # "N" and blanks


def norm(header):
    return re.sub(r"\s+", " ", str(header or "")).strip()


def main():
    wb = openpyxl.load_workbook(sys.argv[1], read_only=True)
    sheets = {}
    for title in {s for s, _ in COLUMNS.values()} | {OMEGA3[0]}:
        rows = list(wb[title].iter_rows(values_only=True))
        header = {norm(h): i for i, h in enumerate(rows[0])}
        by_code = {}
        for row in rows[1:]:
            if row[0] and row[1] and re.match(r"^\d", str(row[0])):
                by_code[str(row[0])] = row
        sheets[title] = (header, by_code)

    def pick(code, sheet, names):
        header, by_code = sheets[sheet]
        row = by_code.get(code)
        if row is None:
            return None
        for name in names:
            if name in header:
                v = number(row[header[name]])
                if v is not None:
                    return v
        return None

    foods = []
    for code, row in sheets["1.3 Proximates"][1].items():
        values = [pick(code, *COLUMNS[k]) for k in COLUMNS]
        # no energy figure, or weighed with its skin, bones or stone (per 100 g of the whole thing): not usable in the diary
        if values[0] is None or "weighed with" in str(row[1]).lower():
            continue
        parts = [pick(code, OMEGA3[0], names) for names in OMEGA3[1]]
        values.append(None if all(p is None for p in parts) else sum(p or 0 for p in parts))
        name = re.sub(r"\s+", " ", str(row[1])).strip().lower()
        foods.append([name] + [None if v is None else round(v, 4) for v in values])

    foods.sort(key=lambda f: f[0])
    out = Path(__file__).resolve().parent.parent / "src" / "data" / "cofid.json"
    out.write_text(json.dumps({"keys": KEYS, "foods": foods}, ensure_ascii=False, separators=(",", ":")))
    print(f"{len(foods)} foods -> {out} ({out.stat().st_size // 1024} KB)")


main()

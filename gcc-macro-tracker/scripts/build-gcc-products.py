#!/usr/bin/env python3
"""Build a GCC-filtered Open Food Facts packaged-products dataset.

Usage:
  OFF_CONTACT_EMAIL=you@example.com python build-gcc-products.py
  OFF_CONTACT_EMAIL=you@example.com python build-gcc-products.py my_file.csv.gz

The bulk download is large. Generated records retain source URLs and are
unverified community data. Open Food Facts data is licensed under ODbL:
credit contributors and keep any published derived database under ODbL.
"""
import os, re, sys, json
import pandas as pd

URL = "https://static.openfoodfacts.org/data/en.openfoodfacts.org.products.csv.gz"
CONTACT = os.environ.get("OFF_CONTACT_EMAIL", "").strip()
HEADERS = {"User-Agent": f"GCCMacroTracker/1.0 ({CONTACT})"}
COUNTRIES = {
    "en:bahrain": "BH", "en:saudi-arabia": "SA",
    "en:united-arab-emirates": "AE", "en:kuwait": "KW",
    "en:qatar": "QA", "en:oman": "OM",
}
COLS = ["code", "product_name", "brands", "categories_tags", "countries_tags",
        "serving_size", "energy-kcal_100g", "proteins_100g",
        "carbohydrates_100g", "fat_100g", "fiber_100g", "sugars_100g",
        "sodium_100g", "url"]
ARABIC = re.compile(r"[\u0600-\u06FF]")


def download(path):
    import requests
    print("Downloading the Open Food Facts bulk file (large download)...")
    with requests.get(URL, headers=HEADERS, stream=True, timeout=120) as response:
        response.raise_for_status()
        done = 0
        with open(path, "wb") as output:
            for chunk in response.iter_content(1 << 20):
                if chunk:
                    output.write(chunk)
                    done += len(chunk)
                    print(f"\r  {done / 1e6:,.0f} MB", end="", flush=True)
    print()


def clean_brand(value):
    value = (value or "").split(",")[0].strip()
    return value.title() if value.islower() else value


def main():
    if not CONTACT:
        raise SystemExit("Set OFF_CONTACT_EMAIL to a real contact email before downloading.")
    src = sys.argv[1] if len(sys.argv) > 1 else "off_products.csv.gz"
    if not os.path.exists(src):
        download(src)

    pattern = "|".join(re.escape(tag) for tag in COUNTRIES)
    kept, total = [], 0
    reader = pd.read_csv(src, sep="\t", usecols=lambda col: col in COLS,
                         dtype=str, chunksize=200_000, on_bad_lines="skip",
                         compression="infer", encoding="utf-8", low_memory=False)
    for chunk in reader:
        total += len(chunk)
        mask = chunk["countries_tags"].fillna("").str.contains(pattern, regex=True)
        kept.append(chunk[mask])
        print(f"\r  scanned {total:,} products, kept {sum(len(part) for part in kept):,}",
              end="", flush=True)
    print()
    if not kept:
        raise SystemExit("No matching GCC products were found.")
    df = pd.concat(kept, ignore_index=True)

    numeric = ["energy-kcal_100g", "proteins_100g", "carbohydrates_100g",
               "fat_100g", "fiber_100g", "sugars_100g", "sodium_100g"]
    for column in numeric:
        df[column] = pd.to_numeric(df[column], errors="coerce")

    before = len(df)
    df = df[df["code"].fillna("").str.fullmatch(r"\d{8,14}")]
    df = df[df["product_name"].fillna("").str.strip() != ""]
    df = df.dropna(subset=["energy-kcal_100g", "proteins_100g",
                           "carbohydrates_100g", "fat_100g"])
    df = df[(df["energy-kcal_100g"] >= 0) & (df["energy-kcal_100g"] <= 900)]
    for column in ["proteins_100g", "carbohydrates_100g", "fat_100g"]:
        df = df[(df[column] >= 0) & (df[column] <= 100)]
    df = df[(df["proteins_100g"] + df["carbohydrates_100g"] + df["fat_100g"]) <= 100.5]
    df = df.drop_duplicates("code")
    print(f"Quality filter: {before:,} -> {len(df):,} products")

    names = df["product_name"].fillna("").str.strip()
    out = pd.DataFrame({
        "barcode": df["code"],
        "name_en": [name if not ARABIC.search(name) else "" for name in names],
        "name_ar": [name if ARABIC.search(name) else "" for name in names],
        "brand": df["brands"].map(clean_brand),
        "category": df["categories_tags"].fillna("").str.split(",").str[0]
                    .str.replace("en:", "", regex=False)
                    .str.replace("-", " ", regex=False),
        "serving_size": df["serving_size"].fillna(""),
        "calories": df["energy-kcal_100g"].round(1),
        "protein_g": df["proteins_100g"].round(2),
        "carbs_g": df["carbohydrates_100g"].round(2),
        "fat_g": df["fat_100g"].round(2),
        "fiber_g": df["fiber_100g"].round(2),
        "sugar_g": df["sugars_100g"].round(2),
        "sodium_mg": (df["sodium_100g"] * 1000).round(0),
        "countries": df["countries_tags"].map(
            lambda value: ";".join(code for tag, code in COUNTRIES.items()
                                   if tag in str(value))),
        "source": "openfoodfacts",
        "source_ref": df["url"].fillna(
            "https://world.openfoodfacts.org/product/" + df["code"]),
        "verified": False,
    })
    expected = (4 * out["protein_g"] + 4 * out["carbs_g"] +
                9 * out["fat_g"] - 2 * out["fiber_g"].fillna(0))
    difference = (out["calories"] - expected).abs() / expected.clip(lower=1)
    out["energy_check"] = [
        "ok" if calories < 10 or diff <= .10 else ("warn" if diff <= .25 else "suspect")
        for calories, diff in zip(out["calories"], difference)
    ]
    out = out.sort_values(["brand", "name_en"]).reset_index(drop=True)
    out.to_csv("gcc_products.csv", index=False, encoding="utf-8-sig")

    records = []
    for row in out.to_dict("records"):
        records.append({
            "id": "off-" + row["barcode"],
            "name_en": row["name_en"] or row["name_ar"],
            "name_ar": row["name_ar"],
            "name_ar_missing": not bool(row["name_ar"]),
            "aliases": [], "category": row["category"],
            "brand": row["brand"] or None,
            "servings": [{"label_en": "100 g", "label_ar": "١٠٠ غرام",
                          "grams": 100, "is_default": True}],
            "per100g": {
                "calories": float(row["calories"]),
                "protein": float(row["protein_g"]),
                "carbs": float(row["carbs_g"]),
                "fat": float(row["fat_g"]),
                "fiber": 0 if pd.isna(row["fiber_g"]) else float(row["fiber_g"]),
                "sugar": 0 if pd.isna(row["sugar_g"]) else float(row["sugar_g"]),
                "sodium": 0 if pd.isna(row["sodium_mg"]) else float(row["sodium_mg"]),
            },
            "barcode": row["barcode"], "countries": row["countries"].split(";"),
            "source": "openfoodfacts", "source_ref": row["source_ref"],
            "verified": False, "energy_check": row["energy_check"],
            "serving_size_text": row["serving_size"],
        })
    with open("gcc_products.json", "w", encoding="utf-8") as output:
        json.dump(records, output, ensure_ascii=False)
    print(f"\nDone: {len(out):,} products")
    print(out["countries"].str.split(";").explode().value_counts().to_string())
    print("\nEnergy check:", out["energy_check"].value_counts().to_dict())
    print("Saved gcc_products.csv and gcc_products.json")


if __name__ == "__main__":
    main()

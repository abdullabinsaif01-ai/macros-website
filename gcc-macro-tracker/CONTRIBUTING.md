# Contributing foods

1. Add foods to `src/data/foods.ts` or use the CSV import template.
2. Use a stable lowercase slug ID and one default serving.
3. Store all nutrition values per 100 g. Sodium is mg; other nutrient amounts are g.
4. Cite the exact source URL or dataset record in `source_ref`.
5. Use `estimated` when no reliable source is available. Never guess barcodes.
6. Add both English and Arabic names when available. Otherwise set `name_ar_missing: true`.
7. Run `npm run validate:data` and tests before submitting a pull request.

Preferred sources: USDA FoodData Central, Open Food Facts, official manufacturer nutrition publications, and published GCC food composition tables.

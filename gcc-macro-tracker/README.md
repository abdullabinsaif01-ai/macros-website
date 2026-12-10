# GCC Macro Tracker

A standalone, mobile-first bilingual calorie and macro diary for the GCC region. It is intentionally separate from the MACROS Coach feature and uses its own local IndexedDB database.

## Development

- Node.js 20 LTS
- `npm ci`
- `npm run dev`
- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run validate:data`
- `npm run build`

## Deployment assumptions

- The app lives at `/gcc-macro-tracker/` on GitHub Pages, under the repository's custom domain.
- Vite's default base is `/macros-website/gcc-macro-tracker/` for the standard GitHub Pages repository URL. Set `VITE_BASE_PATH=/gcc-macro-tracker/` for the custom domain deployment.
- The app stores personal data locally in the browser using IndexedDB. There is no backend, account sync, analytics, or paid API.
- Default targets are 2,200 kcal, 160 g protein, 220 g carbs, 70 g fat, 30 g fibre and 2,500 ml water. Profile defaults are age 30, male, 80 kg, 175 cm, moderate activity, maintain.
- Week starts Saturday. Dates use the browser's local calendar date and are stored as YYYY-MM-DD.
- GCC dish nutrition values are estimates, not laboratory measurements. USDA generic staple entries are marked verified. Packaged brand names are browse tiles only until real label or official nutrition data is imported.
- Barcode scanning is deferred behind a future feature flag. Open Food Facts import scripts will be expanded in the data pipeline milestone.
- The starter build is intentionally a quality-first seed, not yet the target 50,000+ imported food catalogue.

## Data and licensing

- Generic staple records marked `usda` use USDA FoodData Central public-domain data.
- Regional dish estimates are authored as estimates and labelled in the interface.
- Open Food Facts data, when imported, must retain attribution and ODbL share-alike terms.
- No proprietary tracker database, brand logos, or fabricated barcodes are used.
- Code is MIT licensed; food data retains the license of its source.

## Safety

Nutrition calculations are estimates, not medical advice. Users under 18 should not be advised to pursue a calorie deficit. Low suggested targets display a warning rather than blocking use.

# pet-feeding-math

WSAVA-based feeding math for dogs and cats, plus crate sizing. Pure functions, zero dependencies.

```bash
npm install github:wqynl/pet-feeding-math
```

```ts
import { mer, deriveStage, dailyPortion, catMer, crateSizeFor } from 'pet-feeding-math';

const stage = deriveStage(36, true, 'normal', 'large');   // 'neuteredAdult'
const kcal = mer(35, stage);                               // 35 kg neutered Lab → ~1611 kcal/day
dailyPortion(kcal, { kcalPerKg: 4012, kcalPerCup: 448 });  // { gramsPerDay: 402, cupsPerDay: 3.6 }

catMer(4, 'neuteredAdult');                                // 4 kg indoor cat → ~238 kcal/day
crateSizeFor(27, 'greyhound');                             // 42" — sighthound gets +1 tier
```

## Why this exists

The formula is one line — `RER = 70 × weight^0.75`, times a life-stage factor. The part people get wrong is everything around it: a 12-month-old Golden is still a puppy (large breeds mature at 14 months, not 12), a Great Dane becomes "senior" at 6 years while a Chihuahua doesn't until 8, a puppy registered as a "working dog" should still be fed as a puppy, weight-loss calories are computed from the *target* weight rather than today's, and a Greyhound needs a bigger crate than its weight suggests because the tier table underestimates body length.

This package is the engine behind [pawration.com](https://pawration.com) — 68 breed guides, a 1,675-SKU verified calorie database, and feeding calculators used by dog owners — extracted so you don't have to re-derive the edge cases.

## Install

```bash
npm install github:wqynl/pet-feeding-math
```

Installed straight from GitHub — this package is not published to npm. No dependencies. Ships TypeScript source; run it through your bundler or Node's `--experimental-strip-types`.

## API

### Dogs — energy

| Function | What it answers |
|---|---|
| `rer(weightKg)` | Resting energy: 70 × kg^0.75. |
| `mer(weightKg, stage)` | Maintenance energy = RER × stage factor. |
| `deriveStage(ageMonths, neutered, modifier?, size?)` | The stage from facts the owner reports — never pick a factor by hand. |
| `MER_FACTORS` / `LIFE_STAGE_LABELS` | The WSAVA table and its labels. |

Factors: puppy <4 mo ×3.0 · puppy 4–12 mo ×2.0 · neutered adult ×1.6 · intact adult ×1.8 · senior ×1.4 · weight loss ×1.0 · active ×2.0 · working ×4.0.

`deriveStage` encodes the rules that matter:

- **Puppies ignore activity modifiers.** A 7-month "working" puppy is still ×2.0.
- **Adult age depends on size**: small/medium at 12 months, large at 14 (`adultAtMonths`).
- **Senior threshold depends on size**: large at 72 months, medium 84, small 96 (`seniorThresholdMonths`), and only applies to neutered dogs.
- **Weight loss wins** over every other modifier.

### Dogs — portions

| Function | What it answers |
|---|---|
| `dailyPortion(kcalPerDay, food)` | Grams and cups per day from a food's `kcalPerKg` / `kcalPerCup`. Either may be missing — the result is `null` for that unit. |
| `mealsPerDay(ageMonths \| null)` | 4 meals under 3 months, 3 under 6, 2 after. |

**Weight loss**: `mer(weight, 'weightLoss')` is ×1.0 on whatever weight you pass. WSAVA's intent is *ideal* weight — pass the target, not today's weight. A 40 kg dog that should reach 32 kg would be overfed by 18% if you pass 40.

### Cats

| Function | What it answers |
|---|---|
| `catRer` / `catMer(weightKg, stage)` | Same RER formula; cat factors: kitten <4 mo ×2.5, 4–6 mo ×2.0, 6–12 mo ×1.6, neutered ×1.2, intact ×1.4, senior ×1.2, weight loss ×0.8. |
| `catMealsPerDay(stage)` | 4 / 3 / 2 meals by stage. |
| `CAT_TYPICAL_KG` | Healthy adult range `[3.5, 5.5]`. |
| `lbToKg` | Unit helper. |

### Crate sizing

| Function | What it answers |
|---|---|
| `crateSizeFor(weightKg, slug?)` | Crate length in inches from a six-tier weight table (18/24/30/36/42/48"), with a **+1 tier for sighthounds** (Greyhound, Whippet, Borzoi, Saluki, Deerhound, Lurcher, Italian Greyhound, Afghan) — deep-chested, long-bodied builds the weight tiers underestimate. The bonus is capped at 42". |
| `CRATE_TIERS` / `SIGHTHOUND_SLUGS` | The table and the breed list, if you want to render them. |

## Conventions

- **Weights are kilograms**, energy is kcal/day, crate sizes are inches. `LB_PER_KG` and `lbToKg` are exported for display.
- **Nothing throws.** Inputs that can't produce a meaningful answer return `null` (e.g. portion grams when `kcalPerKg` is missing).
- **No rounding internally.** Format at the edge.

## Not included

The food database (1,675 SKUs with manufacturer-verified kcal/cup and source dates) and breed growth curves stay on pawration.com. The engine takes whatever numbers you have.

## Testing

```bash
npm test
```

74 known-answer tests. Every assertion was checked by hand against the formula — including the ones that were wrong the first time.

## License

MIT © 2026 [PawRation](https://pawration.com)

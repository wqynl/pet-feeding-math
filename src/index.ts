/**
 * pet-feeding-math — WSAVA-based feeding math for dogs and cats, plus crate sizing.
 *
 * Every function is pure, synchronous, and dependency-free. Weights are kilograms
 * unless the name says otherwise; energy is kcal/day. Functions return `null` when
 * the input cannot produce a meaningful answer rather than throwing.
 *
 * @example
 * ```ts
 * import { mer, deriveStage, dailyPortion, catMer, crateSizeFor } from 'pet-feeding-math';
 *
 * const stage = deriveStage(36, true);                 // 'neuteredAdult'
 * const kcal = mer(25, stage);                         // 25 kg neutered adult → ~1114 kcal
 * dailyPortion(kcal, { kcalPerKg: 4012, kcalPerCup: 448 }); // grams and cups per day
 * catMer(4, 'neuteredAdult');                          // 4 kg indoor cat → ~266 kcal
 * crateSizeFor(30, 'greyhound');                       // 36" crate (sighthound +1 tier)
 * ```
 */

export * from './dog.ts';
export * from './cat.ts';
export * from './crate.ts';

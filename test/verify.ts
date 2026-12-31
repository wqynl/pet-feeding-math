/**
 * Known-answer tests for pet-feeding-math.
 * Every assertion was checked by hand against the WSAVA formula; run with `npm test`.
 */
import {
  rer,
  mer,
  MER_FACTORS,
  LIFE_STAGE_LABELS,
  deriveStage,
  seniorThresholdMonths,
  adultAtMonths,
  dailyPortion,
  mealsPerDay,
} from '../src/dog.ts';
import { catRer, catMer, CAT_MER_FACTORS, catMealsPerDay, lbToKg, CAT_TYPICAL_KG } from '../src/cat.ts';
import { crateSizeFor, CRATE_TIERS, SIGHTHOUND_SLUGS, LB_PER_KG } from '../src/crate.ts';

let failed = 0;
let passed = 0;
function eq(name: string, got: unknown, want: unknown, tol = 0.01) {
  const ok = typeof want === 'number' && typeof got === 'number'
    ? Math.abs(got - want) <= tol
    : got === want;
  if (!ok) {
    failed++;
    console.error(`  not ok - ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
  } else {
    passed++;
    console.log(`  ok - ${name}`);
  }
}

/* --- RER: 70 × kg^0.75 --- */
console.log('# rer');
eq('10 kg → 393.6', rer(10), 393.6, 0.1);
eq('20 kg → 662.0', rer(20), 662.0, 0.1);
eq('30 kg → 897.3', rer(30), 897.3, 0.1);
eq('5 kg → 234.1', rer(5), 234.1, 0.1);

/* --- MER factors --- */
console.log('# mer factors');
eq('neutered adult ×1.6', MER_FACTORS.neuteredAdult, 1.6);
eq('intact adult ×1.8', MER_FACTORS.intactAdult, 1.8);
eq('puppy under 4 months ×3.0', MER_FACTORS.puppy0to4, 3.0);
eq('puppy 4-12 months ×2.0', MER_FACTORS.puppy4to12, 2.0);
eq('senior ×1.4', MER_FACTORS.senior, 1.4);
eq('weight loss ×1.0', MER_FACTORS.weightLoss, 1.0);
eq('active ×2.0', MER_FACTORS.active, 2.0);
eq('working ×4.0', MER_FACTORS.working, 4.0);
eq('every stage has a label', Object.keys(MER_FACTORS).every((k) => LIFE_STAGE_LABELS[k as keyof typeof LIFE_STAGE_LABELS]), true);
eq('20 kg neutered = rer × 1.6', mer(20, 'neuteredAdult'), rer(20) * 1.6, 0.01);
eq('30 kg neutered → 1435.7 kcal/day', mer(30, 'neuteredAdult'), 1435.7, 1);

/* --- stage derivation: the part people get wrong by hand --- */
console.log('# deriveStage');
eq('2 months intact → puppy0to4', deriveStage(2, false), 'puppy0to4');
eq('2 months neutered is still a puppy (no neuter split for puppies)', deriveStage(2, true), 'puppy0to4');
eq('7 months → puppy4to12', deriveStage(7, true), 'puppy4to12');
eq('36 months neutered → neuteredAdult', deriveStage(36, true), 'neuteredAdult');
eq('36 months intact → intactAdult', deriveStage(36, false), 'intactAdult');
eq('weight-loss modifier wins over everything', deriveStage(36, true, 'weightLoss'), 'weightLoss');
eq('active adult', deriveStage(36, true, 'active'), 'active');
eq('a 7-month puppy registered as working is still a puppy', deriveStage(7, true, 'working'), 'puppy4to12');
eq('a 7-month puppy registered as active is still a puppy', deriveStage(7, true, 'active'), 'puppy4to12');

console.log('# adult age depends on size');
eq('small breeds are adult at 12 months', adultAtMonths('small'), 12);
eq('medium breeds are adult at 12 months', adultAtMonths('medium'), 12);
eq('large breeds are adult at 14 months', adultAtMonths('large'), 14);
eq('11-month small → still puppy', deriveStage(11, true, 'normal', 'small'), 'puppy4to12');
eq('12-month small → adult', deriveStage(12, true, 'normal', 'small'), 'neuteredAdult');
eq('12-month large → still puppy (growing until 14 months)', deriveStage(12, true, 'normal', 'large'), 'puppy4to12');
eq('13-month large → still puppy', deriveStage(13, true, 'normal', 'large'), 'puppy4to12');
eq('14-month large → adult', deriveStage(14, true, 'normal', 'large'), 'neuteredAdult');

console.log('# senior threshold depends on size');
eq('large breeds age at 72 months', seniorThresholdMonths('large'), 72);
eq('medium breeds age at 84 months', seniorThresholdMonths('medium'), 84);
eq('small breeds age at 96 months', seniorThresholdMonths('small'), 96);
eq('78-month large neutered → senior', deriveStage(78, true, 'normal', 'large'), 'senior');
eq('78-month small neutered → still adult', deriveStage(78, true, 'normal', 'small'), 'neuteredAdult');
eq('100-month small neutered → senior', deriveStage(100, true, 'normal', 'small'), 'senior');
eq('senior only applies to neutered (intact keeps adult factor)', deriveStage(100, false, 'normal', 'small'), 'intactAdult');

/* --- portions --- */
console.log('# dailyPortion');
const p1 = dailyPortion(1000, { kcalPerKg: 3700, kcalPerCup: 372 });
eq('1000 kcal at 3700 kcal/kg → 270.3 g', p1.gramsPerDay, 270.3, 0.5);
eq('1000 kcal at 372 kcal/cup → 2.69 cups', p1.cupsPerDay, 2.69, 0.01);
const p2 = dailyPortion(1000, {});
eq('no density → grams null', p2.gramsPerDay, null);
eq('no density → cups null', p2.cupsPerDay, null);
eq('30 kg neutered at 372 kcal/cup → 3.86 cups/day', dailyPortion(mer(30, 'neuteredAdult'), { kcalPerCup: 372 }).cupsPerDay, 3.86, 0.02);

console.log('# mealsPerDay');
eq('2 months → 4 meals', mealsPerDay(2), 4);
eq('4 months → 3 meals', mealsPerDay(4), 3);
eq('8 months → 2 meals', mealsPerDay(8), 2);
eq('adult (null) → 2 meals', mealsPerDay(null), 2);

/* --- weight loss is computed from ideal weight --- */
console.log('# weight loss framing');
eq('40 kg current vs 32 kg target differ by 18%', mer(40, 'weightLoss') / mer(32, 'weightLoss'), 1.182, 0.005);
eq('32 kg target → 942 kcal', mer(32, 'weightLoss'), 942, 1);

/* --- cat --- */
console.log('# cat');
eq('cat 10 kg → same RER as dog', catRer(10), rer(10), 0.001);
eq('cat neutered adult ×1.2', CAT_MER_FACTORS.neuteredAdult, 1.2);
eq('cat intact adult ×1.4', CAT_MER_FACTORS.intactAdult, 1.4);
eq('cat weight loss ×0.8', CAT_MER_FACTORS.weightLoss, 0.8);
eq('4 kg indoor cat → 238 kcal', catMer(4, 'neuteredAdult'), 238, 1);
eq('4 kg weight loss (ideal weight) → 158 kcal', catMer(4, 'weightLoss'), 158, 1);
eq('kitten 0-4 → 4 meals', catMealsPerDay('kitten0to4'), 4);
eq('kitten 4-6 → 3 meals', catMealsPerDay('kitten4to6'), 3);
eq('adult → 2 meals', catMealsPerDay('neuteredAdult'), 2);
eq('typical cat 3.5–5.5 kg', CAT_TYPICAL_KG[0] < CAT_TYPICAL_KG[1], true);
eq('10 lb = 4.536 kg', lbToKg(10), 4.536, 0.001);

/* --- crate --- */
console.log('# crate');
eq('6 tiers', CRATE_TIERS.length, 6);
eq('4 kg (8.8 lb) → 18"', crateSizeFor(4).recommendedSize, 18);
eq('10 kg (22 lb) → 24"', crateSizeFor(10).recommendedSize, 24);
eq('15 kg (33 lb) → 30"', crateSizeFor(15).recommendedSize, 30);
eq('25 kg (55 lb) → 36"', crateSizeFor(25).recommendedSize, 36);
eq('35 kg (77 lb) → 42"', crateSizeFor(35).recommendedSize, 42);
eq('50 kg (110 lb) → 48"', crateSizeFor(50).recommendedSize, 48);
eq('greyhound at 27 kg gets +1 tier → 42"', crateSizeFor(27, 'greyhound').recommendedSize, 42);
eq('whippet at 10 kg gets +1 tier → 30"', crateSizeFor(10, 'whippet').recommendedSize, 30);
eq('sighthound bonus is flagged', crateSizeFor(27, 'greyhound').sighthoundBonus, true);
eq('a labrador at 27 kg gets no bonus', crateSizeFor(27, 'labrador-retriever').sighthoundBonus, false);
eq('sighthound list includes the deep-chested breeds', ['greyhound', 'whippet', 'borzoi', 'saluki'].every((s) => SIGHTHOUND_SLUGS.has(s)), true);
eq('LB_PER_KG', LB_PER_KG, 2.20462, 0.00001);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);

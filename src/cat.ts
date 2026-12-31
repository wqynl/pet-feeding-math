/**
 * 猫营养计算引擎——独立于狗侧 nutrition.ts（2026-12-23 猫 MVP，侦察见
 * report/cat-expansion-scout.md：猫无品种体型维度，计算 = RER × 生命阶段系数）。
 * 公式基准：WSAVA 猫能量标准
 *   RER = 70 × 体重kg^0.75（猫狗同式）
 *   MER = RER × 生命阶段系数
 * 减重：按理想体重（非当前体重）计算；安全带 = 每周减重 0.5–1%（AAHA 口径）。
 */

export type CatLifeStage =
  | 'kitten0to4' // 幼猫 0-4 月
  | 'kitten4to6' // 幼猫 4-6 月
  | 'kitten6to12' // 幼猫 6-12 月
  | 'neuteredAdult' // 成猫已绝育
  | 'intactAdult' // 成猫未绝育
  | 'senior' // 老年猫（≥10 岁，绝育口径）
  | 'weightLoss'; // 减重（按理想体重计算）

/** MER 系数（WSAVA 猫常用表；senior 取 1.1–1.4 区间中值 1.2，页面注明区间） */
export const CAT_MER_FACTORS: Record<CatLifeStage, number> = {
  kitten0to4: 2.5,
  kitten4to6: 2.0,
  kitten6to12: 1.6,
  neuteredAdult: 1.2,
  intactAdult: 1.4,
  senior: 1.2,
  weightLoss: 0.8,
};

export const CAT_LIFE_STAGE_LABELS: Record<CatLifeStage, string> = {
  kitten0to4: 'Kitten, 0–4 months',
  kitten4to6: 'Kitten, 4–6 months',
  kitten6to12: 'Kitten, 6–12 months',
  neuteredAdult: 'Neutered adult',
  intactAdult: 'Intact adult',
  senior: 'Senior (10+ years)',
  weightLoss: 'Weight loss plan',
};

/** 静息能量需求（kcal/日）——与狗同式 */
export function catRer(weightKg: number): number {
  return 70 * Math.pow(weightKg, 0.75);
}

/** 维持能量需求（kcal/日）。weightLoss 传入理想体重（由调用方决定） */
export function catMer(weightKg: number, stage: CatLifeStage): number {
  return catRer(weightKg) * CAT_MER_FACTORS[stage];
}

/** 每周减重安全带：理想体重的 0.5–1%（kcal 差额推算的克数区间展示用） */
export function safeWeeklyLossPct(): [number, number] {
  return [0.5, 1.0];
}

/** 分餐次数（猫惯例：幼猫少食多餐，成猫 2 次） */
export function catMealsPerDay(stage: CatLifeStage): number {
  if (stage === 'kitten0to4') return 4;
  if (stage === 'kitten4to6' || stage === 'kitten6to12') return 3;
  return 2;
}

/** 家猫常见体重区间（健康成猫参考，输入辅助用） */
export const CAT_TYPICAL_KG: [number, number] = [3.5, 5.5];

/** lb → kg（与狗侧 units.ts 同口径，本地复制避免跨引擎耦合） */
export function lbToKg(lb: number): number {
  return lb / 2.20462;
}

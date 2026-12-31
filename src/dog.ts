/**
 * 宠物营养计算引擎——纯函数、无副作用。
 * 公式基准：WSAVA（世界小动物兽医协会）能量需求标准：
 *   RER（静息能量需求）= 70 × 体重kg^0.75
 *   MER（维持能量需求）= RER × 生命阶段系数
 */

export type LifeStage =
  | 'puppy0to4' // 幼犬 0-4 月
  | 'puppy4to12' // 幼犬 4-12 月
  | 'neuteredAdult' // 成年已绝育
  | 'intactAdult' // 成年未绝育
  | 'senior' // 老年（已绝育口径）
  | 'weightLoss' // 减重期
  | 'active' // 活跃（每日训练/长跑，WSAVA light work 口径）
  | 'working'; // 工作犬（雪橇/狩猎/放牧等高强度，4.0×）

/** MER 系数（WSAVA 常用表） */
export const MER_FACTORS: Record<LifeStage, number> = {
  puppy0to4: 3.0,
  puppy4to12: 2.0,
  neuteredAdult: 1.6,
  intactAdult: 1.8,
  senior: 1.4,
  weightLoss: 1.0,
  active: 2.0,
  working: 4.0,
};

export const LIFE_STAGE_LABELS: Record<LifeStage, string> = {
  puppy0to4: 'Puppy, 0–4 months',
  puppy4to12: 'Puppy, 4–12 months',
  neuteredAdult: 'Neutered adult',
  intactAdult: 'Intact adult',
  senior: 'Senior (neutered)',
  weightLoss: 'Weight loss plan',
  active: 'Active (daily training / long runs)',
  working: 'Working dog (sled, hunting, herding)',
};

/** 静息能量需求（kcal/日） */
export function rer(weightKg: number): number {
  return 70 * Math.pow(weightKg, 0.75);
}

/** 维持能量需求（kcal/日） */
export function mer(weightKg: number, stage: LifeStage): number {
  return rer(weightKg) * MER_FACTORS[stage];
}

/**
 * 由月龄 + 绝育状态 + 修正项推导生命阶段（单一事实来源：用户只报事实，
 * 系数由引擎决定——杜绝「7 个月 + 成犬」这类矛盾输入）。
 * 幼犬系数不分绝育（WSAVA 口径）；senior 按绝育口径（≥84 月 / 7 岁）。
 */
export type ActivityModifier = 'normal' | 'active' | 'working' | 'weightLoss';
export type SizeClass = 'small' | 'medium' | 'large';

/**
 * senior 触发月龄按体型分层：大型犬老化显著更早（AAHA/兽医共识）。
 * large 72 月（6 岁）/ medium 84 月（7 岁）/ small 96 月（8 岁）。
 */
export function seniorThresholdMonths(size: SizeClass): number {
  if (size === 'large') return 72;
  if (size === 'small') return 96;
  return 84;
}

/**
 * 幼犬系数（×2.0）用到什么时候——WSAVA 的口径是"长到成年为止"，成年时间按体型：
 * 小型/中型 12 个月，大型 14 个月（大型犬 12 个月时还在长：站内生长曲线标 18 个月才 mature）。
 * 2026-11-28 修：此前计算器一律按 12 个月切成犬（大型犬 12–13 月被少算），
 * 而幼犬时间表页一律按幼犬算到 12 月（小型犬 12 月被多算）——两处现在都从这一处取。
 */
export function adultAtMonths(size: SizeClass): number {
  return size === 'large' ? 14 : 12;
}

export function deriveStage(
  ageMonths: number,
  neutered: boolean,
  modifier: ActivityModifier = 'normal',
  size: SizeClass = 'medium',
): LifeStage {
  if (modifier === 'weightLoss') return 'weightLoss';
  if (ageMonths < 4) return 'puppy0to4';
  if (ageMonths < adultAtMonths(size)) return 'puppy4to12';
  /* 高强度档仅适用成犬；幼犬无论登记什么活动量都按幼犬系数 */
  if (modifier === 'working') return 'working';
  if (modifier === 'active') return 'active';
  if (ageMonths >= seniorThresholdMonths(size) && neutered) return 'senior';
  return neutered ? 'neuteredAdult' : 'intactAdult';
}

export interface FoodEnergy {
  /** 每 kg 含热量（干物质基础或标签口径，取包装标签值） */
  kcalPerKg?: number;
  /** 每杯含热量（8oz 量杯，标签口径） */
  kcalPerCup?: number;
}

export interface Portion {
  /** 每日总 kcal */
  kcalPerDay: number;
  /** 每日克数（需 kcalPerKg） */
  gramsPerDay: number | null;
  /** 每日杯数（需 kcalPerCup） */
  cupsPerDay: number | null;
}

/** 由每日能量需求与狗粮热量密度换算喂量 */
export function dailyPortion(kcalPerDay: number, food: FoodEnergy): Portion {
  return {
    kcalPerDay,
    gramsPerDay: food.kcalPerKg && food.kcalPerKg > 0 ? kcalPerDay / food.kcalPerKg * 1000 : null,
    cupsPerDay: food.kcalPerCup && food.kcalPerCup > 0 ? kcalPerDay / food.kcalPerCup : null,
  };
}

/** 按餐次拆分 */
export function mealsPerDay(ageMonths: number | null): number {
  if (ageMonths === null) return 2;
  if (ageMonths < 3) return 4;
  if (ageMonths < 6) return 3;
  if (ageMonths < 12) return 2;
  return 2;
}

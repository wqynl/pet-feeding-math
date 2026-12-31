/**
 * Crate（狗笼）尺寸推荐——体重档位法 + 品种结构覆盖。
 * 算法：体重档位表（行业共识）为起点 + 品种结构覆盖（sighthound 体长 +1 档）。
 * 依据口径：体重档位表为 crate 厂商/训犬协会通用档（MidWest/Petmate 尺寸表与 PetMD 指南同口径）；
 * sighthound +1 档为 greyhound 领养组织通用建议（深胸长身，体重档低估其体长——GAP 类组织
 * 标准：成年 greyhound 用 42" 起步，部分个体 48"）。
 */

export interface CrateTier {
  /** 体重上限（磅，含） */
  maxLb: number;
  /** 推荐笼长（英寸） */
  size: number;
}

/** 体重档位表（升序；末档 maxLb=Infinity 兜底） */
export const CRATE_TIERS: CrateTier[] = [
  { maxLb: 10, size: 18 },
  { maxLb: 25, size: 24 },
  { maxLb: 40, size: 30 },
  { maxLb: 70, size: 36 },
  { maxLb: 90, size: 42 },
  { maxLb: Infinity, size: 48 },
];

/** sighthound 名单：深胸长身结构，体重档位法低估其所需笼长（+1 档） */
export const SIGHTHOUND_SLUGS = new Set([
  'greyhound',
  'lurcher',
  'whippet',
  'italian-greyhound',
  'deerhound', /* scottish deerhound 若入库 */
  'borzoi',
  'saluki',
  'afghan-hound',
]);

export const LB_PER_KG = 2.20462;

export interface CrateRec {
  /** 档位起点（按体重） */
  baseSize: number;
  /** 结构覆盖后最终推荐（sighthound +1 档） */
  recommendedSize: number;
  /** 是否触发了 sighthound 覆盖 */
  sighthoundBonus: boolean;
}

/** 体重 kg → 笼尺寸推荐。sizeClass 仅用于文档语境，档位判断纯按体重上限。 */
export function crateSizeFor(weightKg: number, slug?: string): CrateRec {
  const lb = weightKg * LB_PER_KG;
  const idx = CRATE_TIERS.findIndex((t) => lb <= t.maxLb);
  const tierIdx = idx === -1 ? CRATE_TIERS.length - 1 : idx;
  const baseSize = CRATE_TIERS[tierIdx].size;
  const bonus = slug ? SIGHTHOUND_SLUGS.has(slug) : false;
  /* sighthound +1 档但封顶 42"：体型覆盖针对"体重档低估体长"（whippet 30→36 类）；
     greyhound 上限档已 42（领养组织主流口径），再 +1 到 48 反而过大（crate training
     原则：笼过大失去安全感）；90+lb 巨型 sighthound（deerhound/lurcher 大型）由
     体重档本身给到 42/48，不依赖 bonus */
  const nextSize = CRATE_TIERS[Math.min(tierIdx + 1, CRATE_TIERS.length - 1)].size;
  const recommendedSize = bonus && baseSize < 42 ? Math.min(nextSize, 42) : baseSize;
  return { baseSize, recommendedSize, sighthoundBonus: bonus };
}

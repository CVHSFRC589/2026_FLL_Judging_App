export const MAX_SEEDS_M14 = 4;

export interface MatchReport {
    mission_01: number;
    mission_02: number;
    mission_03: number;
    mission_04_leaves: number;
    mission_04_katydid_removed: boolean;
    mission_05: number;
    mission_05_connection: boolean;
    mission_06: number;
    mission_07: number;
    mission_08: boolean;
    mission_09_platform_raised: boolean;
    mission_09_camera_deployed: boolean;
    mission_09_seed_removed: boolean;
    mission_10_spider_intact: boolean;
    mission_10_snail_intact: boolean;
    mission_11: boolean;
    mission_12_cane_raised: boolean;
    mission_12_support_tie: boolean;
    mission_13: boolean;
    mission_14_contained: number;
    mission_14_touching_mat: number;
    mission_15_nesting_canopy: boolean;
    mission_15_garden_skylight: boolean;
    mission_15_compost_hatch: boolean;
    mission_15_env_bonus: number;
}

export const EMPTY_REPORT: MatchReport = {
    mission_01: 0,
    mission_02: 0,
    mission_03: 0,
    mission_04_leaves: 0,
    mission_04_katydid_removed: false,
    mission_05: 0,
    mission_05_connection: false,
    mission_06: 0,
    mission_07: 0,
    mission_08: false,
    mission_09_platform_raised: false,
    mission_09_camera_deployed: false,
    mission_09_seed_removed: false,
    mission_10_spider_intact: true,
    mission_10_snail_intact: true,
    mission_11: false,
    mission_12_cane_raised: false,
    mission_12_support_tie: false,
    mission_13: false,
    mission_14_contained: 0,
    mission_14_touching_mat: 0,
    mission_15_nesting_canopy: false,
    mission_15_garden_skylight: false,
    mission_15_compost_hatch: false,
    mission_15_env_bonus: 0,
};

const ENV_FLAG = {
    1: 'mission_15_nesting_canopy',
    2: 'mission_15_garden_skylight',
    3: 'mission_15_compost_hatch',
} as const;

export const envBonusAllowed = (r: MatchReport, choice: number): boolean => {
    const flag = ENV_FLAG[choice as 1 | 2 | 3];
    return !!flag && r[flag];
};

export function normalizeReport(r: MatchReport): MatchReport {
    const next = { ...r };
    if (next.mission_04_leaves !== 2) next.mission_04_katydid_removed = false;
    if (next.mission_05 !== 2) next.mission_05_connection = false;
    next.mission_14_touching_mat = Math.min(next.mission_14_touching_mat, next.mission_14_contained);
    if (next.mission_15_env_bonus !== 0 && !envBonusAllowed(next, next.mission_15_env_bonus)) {
        next.mission_15_env_bonus = 0;
    }
    return next;
}
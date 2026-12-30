/** 累計紀錄，給成就用。far、flawless、scoreN、scoreR 是單場最佳，其餘是總數 */
export const RECORD_IDS = ['runs', 'meters', 'coins', 'snacks', 'jumps', 'slides', 'breaks', 'bonus', 'falls', 'far', 'flawless', 'draws', 'upgrades', 'scoreN', 'scoreR'] as const;
export type RecordId = (typeof RECORD_IDS)[number];

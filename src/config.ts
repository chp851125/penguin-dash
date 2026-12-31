export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;
/** 大範圍的底色、遮罩、背景要畫多寬多高，才能蓋滿任何形狀的螢幕（中心與 960x540 相同） */
export const COVER = { x: -480, y: -210, w: 1920, h: 960 } as const;
/** 跑步場景看得比較廣，天空、地面要畫得更大 */
export const STAGE = { x: -480, y: -480, w: 2300, h: 1700 } as const;
export const FONT_FAMILY = '"Microsoft JhengHei", "PingFang TC", "Noto Sans TC", sans-serif';
/** 地面在畫面上的 y，與企鵝固定的 x */
export const GROUND_Y = 430;
export const PLAYER_X = 210;

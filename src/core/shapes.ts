/** 食物排成的圖案。由上到下每列一個字串：o 小糖豆、c 金幣、B 大軟糖、. 空格 */
export type Shape = readonly string[];

export const SHAPES = {
  // ---- 一排一排，可以一直接下去 ----
  line: ['oooooooooc'],
  band: ['oooooooooooo', 'ooooocoooooo'],
  thick: ['oooooooooo', 'oooococooo', 'oooooooooo'],
  dots: ['oo..oo..', 'oc..oo..'],
  wave: ['..ooo.....', '.oo.oo...o', 'oo...oo.oo', 'o.....ooo.'],
  columns: ['oo..', 'oo..', 'oc..', 'oo..', 'oo..'],
  checks: ['ooo...', 'oco...', 'ooo...', '...ooo', '...oco', '...ooo'],
  zigzag: ['oo......', '.oo....o', '..oo..oo', '...oooo.', '....oo..'],
  slope: ['........ooo', '......ooooo', '....ooooc..', '..ooooo....', 'ooooo......', 'ooo........'],
  fall: ['ooo........', 'ooooo......', '..ooooc....', '....ooooo..', '......ooooo', '........ooo'],
  bricks: ['oooo.oooo.', 'oo.ocoo.oo', 'oooo.oooo.'],
  chevron: ['oo....', '.oo...', '..oo..', '..oo..', '.oo...', 'oo....'],
  rings: ['.ooo..', 'o...o.', 'o.c.o.', 'o...o.', '.ooo..'],
  // ---- 單獨的圖案 ----
  heart: ['.oo...oo.', 'oooo.oooo', 'ooooooooo', 'ooooBoooo', '.ooooooo.', '..ooooo..', '...ooo...', '....o....'],
  fish: ['...oooo....', '.oooooooo.o', 'oo.oooooooo', 'ooooooBoooo', '.oooooooo.o', '...oooo....'],
  star: ['....o....', '...ooo...', 'ooooooooo', '.ooooooo.', '..ooBoo..', '..ooooo..', '.ooo.ooo.', '.o.....o.'],
  penguin: ['..oooo..', '.oooooo.', '.o.oo.o.', '.oocooo.', 'oo....oo', 'oo....oo', '.o....o.', '..cc.cc.'],
  cake: ['....B....', '...ooo...', '..ooooo..', '.ooooooo.', '..c.c.c..', '..ccccc..', '..c.c.c..'],
  house: ['....o....', '...ooo...', '..ooooo..', '.ooooooo.', '.oo...oo.', '.oo.B.oo.', '.oo...oo.'],
  ring: ['..ooooo..', '.oo...oo.', 'oo.....oo', 'oo..B..oo', 'oo.....oo', '.oo...oo.', '..ooooo..'],
  diamond: ['....o....', '...ooo...', '..ooooo..', '.oooBooo.', '..ooooo..', '...ooo...', '....o....'],
  moon: ['...oooo.', '..ooo...', '.ooo....', '.ooB....', '.ooo....', '..ooo...', '...oooo.'],
  mushroom: ['..ooooo..', '.oocooco.', 'ooooooooo', 'oocoooooo', '...ooo...', '...oBo...', '...ooo...'],
  boat: ['.....o.....', '.....oo....', '.....ooo...', '.....oooo..', 'ooooooooooo', '.oococococ.', '..ooooooo..'],
  flower: ['...ooo...', '.oo.o.oo.', 'ooo.o.ooo', 'o.ocBco.o', 'ooo.o.ooo', '.oo.o.oo.', '...ooo...'],
  umbrella: ['....o....', '..ooooo..', '.ooooooo.', 'oocoocooo', '....c....', '....c....', '..c.c....', '..ccc....'],
  gift: ['.oo...oo.', '..oo.oo..', 'oooocoooo', 'oooocoooo', 'ccccBcccc', 'oooocoooo', 'oooocoooo'],
  cloud: ['....ooo....', '..ooooooo..', '.ooooooooo.', 'ooooBoooooo', '.ooooooooo.'],
  crown: ['o...o...o', 'oo.ooo.oo', 'ooooooooo', 'ooooBoooo', 'ccccccccc'],
  snowflake: ['o...o...o', '.o..o..o.', '..o.o.o..', 'ooocBcooo', '..o.o.o..', '.o..o..o.', 'o...o...o'],
  arrowhead: ['oo.......', '.ooo.....', '..ooooo..', '...ooooBo', '..ooooo..', '.ooo.....', 'oo.......'],
} satisfies Record<string, Shape>;

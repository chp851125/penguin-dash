import type { Rarity } from './penguins';
import type { Recipe } from './recipes';

/** 說明裡的 {need}、{time}、{score}、{heal}、{tick}、{dodge}、{calm}、{rescue} 會自動換成目前等級的數值 */
interface Member {
  name: string;
  rarity: Rarity;
  note: string;
  /** 發動時企鵝頭上的字 */
  shout: string;
  skill: Recipe;
  pet: { name: string; note: string; skill: Recipe };
}

/** 第 17 隻起的企鵝與搭檔。要加新角色：在這裡填一筆，再到 src/art/cast/ 畫造型 */
export const CAST = {
  toast: {
    name: '吐司波', rarity: 'N', shout: '出爐！', note: '每吃 {need} 顆點心，烤箱就彈出一道吐司彩虹，每片 {score} 分',
    skill: { on: 'snack', need: 45, rain: ['arc', 12], score: 22 },
    pet: { name: '小奶油', note: '每 {need} 秒幫 4 顆點心抹上奶油，每顆 {score} 分', skill: { on: 'time', need: 18, swap: 4, score: 40 } },
  },
  banana: {
    name: '香蕉波', rarity: 'N', shout: '小心地滑！', note: '累計滑行 {need} 秒就丟出香蕉皮，弄倒 1 個障礙並留下香蕉，每根 {score} 分',
    skill: { on: 'slide', need: 3, smash: 1, rain: ['line', 10], score: 24 },
    pet: { name: '小香蕉', note: '累計滑行 {need} 秒，剝一根香蕉給你吃，回復 {heal} 體力', skill: { on: 'slide', need: 4, heal: 2 } },
  },
  corn: {
    name: '玉米波', rarity: 'N', shout: '啵啵啵！', note: '每跳 {need} 下，玉米粒排成樓梯，每顆 {score} 分',
    skill: { on: 'jump', need: 10, rain: ['stairs', 10], score: 24 },
    pet: { name: '玉米筍', note: '每跳 {need} 下，撒出一小把玉米粒，每顆 {score} 分', skill: { on: 'jump', need: 12, rain: ['arc', 5], score: 26 } },
  },
  carrot: {
    name: '胡蘿蔔波', rarity: 'N', shout: '大豐收！', note: '每 {need} 秒從地上拔起一長排胡蘿蔔，每根 {score} 分',
    skill: { on: 'time', need: 17, rain: ['line', 16], score: 24 },
    pet: { name: '小蘿蔔', note: '每跑 {need} 公尺就遞上一口蘿蔔汁，回復 {heal} 體力', skill: { on: 'run', need: 250, heal: 2.5 } },
  },
  egg: {
    name: '荷包蛋波', rarity: 'N', shout: '早餐好了！', note: '每 {need} 秒煎一份早餐，回復 {heal} 體力，還有蛋蛋每顆 {score} 分',
    skill: { on: 'time', need: 20, heal: 3, rain: ['arc', 8], score: 20 },
    pet: { name: '小蛋黃', note: '每 {need} 秒滾出一串小蛋黃，每顆 {score} 分', skill: { on: 'time', need: 21, rain: ['wave', 9], score: 28 } },
  },
  onigiri: {
    name: '飯糰波', rarity: 'N', shout: '開飯了！', note: '每跑 {need} 公尺打開便當，回復 {heal} 體力，飯糰圍成一圈，每顆 {score} 分',
    skill: { on: 'run', need: 320, heal: 3, rain: ['ring', 8], score: 24 },
    pet: { name: '小飯糰', note: '每 {need} 秒讓你有飽足感 {time} 秒，體力少扣 {calm}%', skill: { on: 'time', need: 20, time: 6, calm: 0.35 } },
  },
  milk: {
    name: '牛奶波', rarity: 'N', shout: '牛奶時間！', note: '每 {need} 秒有 {time} 秒牛奶時間，路上點心都變成牛奶糖，每顆 {score} 分',
    skill: { on: 'time', need: 22, time: 5, change: true, score: 24 },
    pet: { name: '小奶瓶', note: '每 {need} 秒倒一杯溫牛奶，回復 {heal} 體力', skill: { on: 'time', need: 19, heal: 3 } },
  },
  apple: {
    name: '蘋果波', rarity: 'N', shout: '蘋果掉下來！', note: '每二段跳 {need} 次，搖下一圈蘋果，每顆 {score} 分',
    skill: { on: 'double', need: 7, rain: ['ring', 10], score: 28 },
    pet: { name: '小蘋果', note: '每二段跳 {need} 次，丟出一道蘋果弧線，每顆 {score} 分', skill: { on: 'double', need: 8, rain: ['arc', 7], score: 28 } },
  },
  blueberry: {
    name: '藍莓波', rarity: 'N', shout: '越滾越大！', note: '每 {need} 秒膨脹 3 秒，撞碎障礙，前方還有藍莓每顆 {score} 分',
    skill: { on: 'time', need: 26, giant: 3, rain: ['line', 12], score: 20 },
    pet: { name: '小藍莓', note: '每吃 {need} 顆點心就擠一杯果汁，回復 {heal} 體力', skill: { on: 'snack', need: 45, heal: 2.5 } },
  },
  cherry: {
    name: '櫻桃波', rarity: 'N', shout: '砰！', note: '每 {need} 秒丟出櫻桃炸彈，炸開 2 個障礙，掉出櫻桃每顆 {score} 分',
    skill: { on: 'time', need: 17, smash: 2, rain: ['arc', 8], score: 20 },
    pet: { name: '雙子櫻桃', note: '每 {need} 秒合力炸開 1 個障礙，並回復 {heal} 體力', skill: { on: 'time', need: 18, smash: 1, heal: 1.5 } },
  },
  pumpkin: {
    name: '南瓜波', rarity: 'N', shout: '不給糖就搗蛋！', note: '每 {need} 秒施個小把戲，把 2 個障礙變成南瓜派，每塊 {score} 分',
    skill: { on: 'time', need: 20, morph: 2, score: 50 },
    pet: { name: '小南瓜', note: '每 {need} 秒嚇跑 1 個障礙，換來南瓜派，每塊 {score} 分', skill: { on: 'time', need: 18, morph: 1, score: 45 } },
  },

  taiyaki: {
    name: '鯛魚燒波', rarity: 'R', shout: '游起來！', note: '每 {need} 秒騎著鯛魚燒在空中游 {time} 秒，按住跳往上，紅豆每顆 {score} 分',
    skill: { on: 'time', need: 27, time: 4.5, mode: 'fly', stream: 'treat', score: 24 },
    pet: { name: '小鯛魚', note: '每 {need} 秒拍出一道紅豆波浪，每顆 {score} 分', skill: { on: 'time', need: 20, rain: ['wave', 10], score: 26 } },
  },
  boba: {
    name: '珍奶波', rarity: 'R', shout: '大口吸！', note: '每 {need} 秒拿起粗吸管吸 5 秒，14 顆點心變珍珠，每顆 {score} 分',
    skill: { on: 'time', need: 23, magnet: 5, swap: 14, score: 30 },
    pet: { name: '小珍珠', note: '每 {need} 秒吸附點心 4 秒，其中 5 顆變珍珠，每顆 {score} 分', skill: { on: 'time', need: 25, magnet: 4, swap: 5, score: 32 } },
  },
  coffee: {
    name: '咖啡波', rarity: 'R', shout: '精神來了！', note: '每 {need} 秒灌一杯濃縮，衝刺 2.5 秒，咖啡豆每顆 {score} 分',
    skill: { on: 'time', need: 22, dash: 2.5, rain: ['line', 16], score: 26 },
    pet: { name: '咖啡豆', note: '每撿 {need} 枚金幣就請你喝咖啡，衝刺 1.5 秒並回復 {heal} 體力', skill: { on: 'coin', need: 25, dash: 1.5, heal: 2 } },
  },
  honey: {
    name: '蜂蜜波', rarity: 'R', shout: '甜滋滋！', note: '每吃 {need} 顆點心打開蜜罐，回復 {heal} 體力，蜂蜜每滴 {score} 分',
    skill: { on: 'snack', need: 50, heal: 3.5, rain: ['rows', 15], score: 22 },
    pet: { name: '小蜂窩', note: '每 {need} 秒滴下一點蜜，回復 {heal} 體力', skill: { on: 'time', need: 13, heal: 2.2 } },
  },
  chili: {
    name: '辣椒波', rarity: 'R', shout: '好辣好辣！', note: '每 {need} 秒辣到噴火 {time} 秒，見障礙就撞，最後留下辣椒糖每顆 {score} 分',
    skill: { on: 'time', need: 24, time: 3.5, mode: 'smash', end: { rain: ['arc', 10] }, score: 26 },
    pet: { name: '小火苗', note: '每 {need} 秒燒掉 1 個障礙，留下辣椒糖每顆 {score} 分', skill: { on: 'time', need: 19, smash: 1, rain: ['line', 6], score: 28 } },
  },
  sushi: {
    name: '鮭魚波', rarity: 'R', shout: '迴轉中！', note: '每 {need} 秒啟動迴轉檯 {time} 秒，壽司沿路送上，每盤 {score} 分',
    skill: { on: 'time', need: 24, time: 5, stream: 'treat', score: 24 },
    pet: { name: '小壽司', note: '每跑 {need} 公尺送上一排壽司，每盤 {score} 分', skill: { on: 'run', need: 280, rain: ['line', 8], score: 28 } },
  },
  pineapple: {
    name: '鳳梨波', rarity: 'R', shout: '硬殼就緒！', note: '每 {need} 秒長出硬殼護盾；被撞時震碎 2 個障礙，噴出鳳梨每塊 {score} 分',
    skill: { on: 'time', need: 19, shield: true, swap: 5, guard: { smash: 2, rain: ['rows', 15] }, score: 34 },
    pet: { name: '小鳳梨', note: '每 {need} 秒給你一層護盾，順便回復 {heal} 體力', skill: { on: 'time', need: 28, shield: true, heal: 2 } },
  },
  mushroom: {
    name: '蘑菇波', rarity: 'R', shout: '長高高！', note: '每吃 {need} 顆點心就長大 4 秒，路邊冒出蘑菇每朵 {score} 分',
    skill: { on: 'snack', need: 55, giant: 4, rain: ['wave', 14], score: 22 },
    pet: { name: '小菇', note: '每 {need} 秒撒孢子讓你變大 2 秒，還有蘑菇每朵 {score} 分', skill: { on: 'time', need: 25, giant: 2, rain: ['stairs', 6], score: 26 } },
  },
  clover: {
    name: '幸運草波', rarity: 'R', shout: '好運來了！', note: '每跑 {need} 公尺撿到一樣威力道具，旁邊圍著幸運草每片 {score} 分',
    skill: { on: 'run', need: 520, gifts: ['magnet', 'shield', 'dash', 'giant'], rain: ['ring', 8], score: 26 },
    pet: { name: '四葉草', note: '每跑 {need} 公尺帶來大金幣或小汽水，外加幸運草每片 {score} 分', skill: { on: 'run', need: 400, gifts: ['bigCoin', 'miniSoda'], rain: ['line', 4], score: 30 } },
  },
  detective: {
    name: '偵探波', rarity: 'R', shout: '找到了！', note: '每 {need} 秒看穿偽裝，8 顆點心其實是線索餅乾，每塊 {score} 分',
    skill: { on: 'time', need: 11, swap: 8, score: 36 },
    pet: { name: '放大鏡', note: '每 {need} 秒看出 4 塊線索餅乾，每塊 {score} 分', skill: { on: 'time', need: 14, swap: 4, score: 42 } },
  },
  pirate: {
    name: '海盜波', rarity: 'R', shout: '挖到寶了！', note: '每撿 {need} 枚金幣就挖出寶藏：大金幣一枚，寶石每顆 {score} 分',
    skill: { on: 'coin', need: 20, gifts: ['bigCoin'], rain: ['arc', 12], score: 28 },
    pet: { name: '小寶箱', note: '每撿 {need} 枚金幣打開箱蓋，掉出寶石每顆 {score} 分', skill: { on: 'coin', need: 15, rain: ['ring', 7], score: 30 } },
  },
  ninja: {
    name: '忍者波', rarity: 'R', shout: '變身術！', note: '每二段跳 {need} 次施展忍術，把 1 個障礙變成飯丸子，每顆 {score} 分',
    skill: { on: 'double', need: 4, morph: 1, score: 48 },
    pet: { name: '飛鏢', note: '每二段跳 {need} 次射穿 1 個障礙，並回復 {heal} 體力', skill: { on: 'double', need: 7, smash: 1, heal: 1.5 } },
  },
  painter: {
    name: '畫家波', rarity: 'R', shout: '畫好了！', note: '累計滑行 {need} 秒就畫出一顆愛心，顏料每滴 {score} 分',
    skill: { on: 'slide', need: 2.5, rain: ['heart', 16], score: 26 },
    pet: { name: '小調色盤', note: '累計滑行 {need} 秒，幫 5 顆點心重新上色，每顆 {score} 分', skill: { on: 'slide', need: 3, swap: 5, score: 36 } },
  },

  pilot: {
    name: '機長波', rarity: 'SR', shout: '準備起飛！', note: '每 {need} 秒開飛機 {time} 秒，航線上有金幣和機票，每張 {score} 分，降落送大金幣',
    skill: { on: 'time', need: 27, time: 5, mode: 'fly', stream: 'coin', end: { gifts: ['bigCoin'] }, score: 26 },
    pet: { name: '紙飛機', note: '每 {need} 秒畫出一條起伏的航線，機票每張 {score} 分', skill: { on: 'time', need: 19, rain: ['wave', 12], score: 28 } },
  },
  magician: {
    name: '魔術波', rarity: 'SR', shout: '看好囉！', note: '每 {need} 秒揮動魔杖，2 個障礙和 10 顆點心變成撲克牌，每張 {score} 分',
    skill: { on: 'time', need: 20, morph: 2, swap: 10, score: 34 },
    pet: { name: '小魔杖', note: '每 {need} 秒把 1 個障礙和 4 顆點心變成撲克牌，每張 {score} 分', skill: { on: 'time', need: 21, morph: 1, swap: 4, score: 36 } },
  },
  knight: {
    name: '騎士波', rarity: 'SR', shout: '舉盾！', note: '每 {need} 秒舉盾並擦亮 9 顆勳章，每枚 {score} 分；擋下撞擊就反擊衝鋒 2.5 秒',
    skill: { on: 'time', need: 17, shield: true, swap: 9, guard: { dash: 2.5, rain: ['line', 16] }, score: 36 },
    pet: { name: '小盾牌', note: '每 {need} 秒守護你一次，並擦亮 5 枚勳章，每枚 {score} 分', skill: { on: 'time', need: 26, shield: true, swap: 5, score: 34 } },
  },
  singer: {
    name: '歌手波', rarity: 'SR', shout: '安可！', note: '每 {need} 秒開唱 {time} 秒，每秒 {tick} 分，點心變音符每顆 {score} 分',
    skill: { on: 'time', need: 25, time: 6, change: true, tick: 45, score: 26 },
    pet: { name: '小麥克風', note: '每 {need} 秒幫你合音 {time} 秒，每秒 {tick} 分', skill: { on: 'time', need: 22, time: 5, tick: 95 } },
  },
  dj: {
    name: '節奏波', rarity: 'SR', shout: '跟著節拍跳！', note: '每 {need} 秒放歌 {time} 秒，每跳一下噴出 2 張唱片，每張 {score} 分',
    skill: { on: 'time', need: 22, time: 7, bounce: 2, score: 55 },
    pet: { name: '小唱片', note: '每跳 {need} 下打出三排節拍，每拍 {score} 分', skill: { on: 'jump', need: 13, rain: ['rows', 9], score: 26 } },
  },
  astronaut: {
    name: '太空波', rarity: 'SR', shout: '無重力！', note: '每 {need} 秒飄進太空 {time} 秒，自動收集隕石糖，每顆 {score} 分，返航再送一圈',
    skill: { on: 'time', need: 26, time: 5, mode: 'drift', stream: 'treat', end: { rain: ['ring', 8] }, score: 26 },
    pet: { name: '小火箭', note: '每 {need} 秒點火推你一把，衝刺 2 秒，隕石糖每顆 {score} 分', skill: { on: 'time', need: 26, dash: 2, rain: ['line', 10], score: 26 } },
  },
  diver: {
    name: '潛水波', rarity: 'SR', shout: '下潛！', note: '每 {need} 秒乘潛水艇 {time} 秒，障礙碰不到你，閃過一個 {dodge} 分，貝殼每個 {score} 分',
    skill: { on: 'time', need: 26, time: 5, mode: 'ride', dodge: 110, stream: 'treat', score: 20 },
    pet: { name: '小氣泡', note: '每 {need} 秒包住你慢慢呼吸 {time} 秒，體力少扣 {calm}%', skill: { on: 'time', need: 22, time: 6, calm: 0.45 } },
  },
  frost: {
    name: '雪花波', rarity: 'SR', shout: '結冰吧！', note: '每 {need} 秒颳起暴風雪，3 個障礙凍成冰晶，每顆 {score} 分，{time} 秒內體力少扣 {calm}%',
    skill: { on: 'time', need: 22, time: 5, morph: 3, calm: 0.35, score: 34 },
    pet: { name: '小冰晶', note: '每 {need} 秒凍住 1 個障礙變成冰晶，每顆 {score} 分，並回復 {heal} 體力', skill: { on: 'time', need: 21, morph: 1, heal: 2, score: 38 } },
  },
  firework: {
    name: '煙火波', rarity: 'SR', shout: '好漂亮！', note: '每 {need} 秒點一發煙火，炸開 1 個障礙，火花圍成圓圈每點 {score} 分',
    skill: { on: 'time', need: 14, smash: 1, rain: ['ring', 12], score: 30 },
    pet: { name: '仙女棒', note: '每打碎 {need} 個障礙就慶祝一下，火花每點 {score} 分', skill: { on: 'break', need: 2, rain: ['ring', 8], score: 30 } },
  },
  potion: {
    name: '藥水波', rarity: 'SR', shout: '調配完成！', note: '每 {need} 秒喝下新配方，回復 {heal} 體力，{time} 秒內點心變成小藥瓶每瓶 {score} 分',
    skill: { on: 'time', need: 21, time: 4, heal: 3, change: true, score: 30 },
    pet: { name: '小坩堝', note: '每吃 {need} 顆點心就熬好一鍋，回復 {heal} 體力，還冒出藥瓶每瓶 {score} 分', skill: { on: 'snack', need: 50, heal: 2.5, rain: ['stairs', 6], score: 28 } },
  },
  clock: {
    name: '時鐘波', rarity: 'SR', shout: '時間變慢！', note: '每 {need} 秒撥慢時間 {time} 秒，體力少扣 {calm}%，每秒 {tick} 分',
    skill: { on: 'time', need: 24, time: 7, calm: 0.45, tick: 75 },
    pet: { name: '小懷錶', note: '每跑 {need} 公尺滴答 {time} 秒，每秒 {tick} 分，體力少扣 {calm}%', skill: { on: 'run', need: 400, time: 5, calm: 0.3, tick: 70 } },
  },
  tanghulu: {
    name: '糖葫蘆波', rarity: 'SR', shout: '串起來！', note: '每吃 {need} 顆點心，前方出現三排糖葫蘆，每顆 {score} 分',
    skill: { on: 'snack', need: 45, rain: ['rows', 21], score: 24 },
    pet: { name: '小糖串', note: '每吃 {need} 顆點心，斜斜架起一串糖葫蘆，每顆 {score} 分', skill: { on: 'snack', need: 40, rain: ['stairs', 8], score: 28 } },
  },

  dragon: {
    name: '神龍波', rarity: 'SSR', shout: '騰雲駕霧！', note: '每 {need} 秒乘雲飛行 {time} 秒，路過的障礙全部震碎，龍珠每顆 {score} 分',
    skill: { on: 'time', need: 26, time: 5, mode: 'fly', zap: true, stream: 'treat', end: { rain: ['ring', 8] }, score: 28 },
    pet: { name: '小龍珠', note: '每 {need} 秒吐出龍息震碎 2 個障礙，龍珠每顆 {score} 分', skill: { on: 'time', need: 21, smash: 2, rain: ['ring', 8], score: 30 } },
  },
  angel: {
    name: '天使波', rarity: 'SSR', shout: '展開翅膀！', note: '每 {need} 秒由羽毛托著飄 {time} 秒，羽毛每根 {score} 分；每場一次，倒下時回復 {rescue} 體力',
    skill: { on: 'time', need: 27, time: 5, mode: 'drift', stream: 'treat', rescue: 22, score: 26 },
    pet: { name: '小光環', note: '每 {need} 秒回復 {heal} 體力；每場一次，倒下時扶你起來並回復 {rescue} 體力', skill: { on: 'time', need: 24, heal: 2, rescue: 14 } },
  },
  imp: {
    name: '小惡魔波', rarity: 'SSR', shout: '搗蛋開始！', note: '每 {need} 秒大鬧 {time} 秒，撞飛所有障礙，點心變成惡魔果每顆 {score} 分',
    skill: { on: 'time', need: 25, time: 5, mode: 'smash', change: true, score: 28 },
    pet: { name: '小叉子', note: '每 {need} 秒戳破 2 個障礙，順便偷吃一口，回復 {heal} 體力', skill: { on: 'time', need: 18, smash: 2, heal: 1.5 } },
  },
  king: {
    name: '國王波', rarity: 'SSR', shout: '國王駕到！', note: '每 {need} 秒坐上馬車 {time} 秒，障礙自動讓路，每個 {dodge} 分，沿途撒金幣和皇冠糖每顆 {score} 分',
    skill: { on: 'time', need: 26, time: 5, mode: 'ride', dodge: 100, stream: 'coin', end: { gifts: ['bigCoin'] }, score: 28 },
    pet: { name: '小皇冠', note: '每撿 {need} 枚金幣賞你一枚大金幣，加上皇冠糖每顆 {score} 分', skill: { on: 'coin', need: 20, gifts: ['bigCoin'], rain: ['arc', 8], score: 32 } },
  },
  aurora: {
    name: '極光波', rarity: 'SSR', shout: '極光降臨！', note: '每 {need} 秒拉開極光 {time} 秒，眼前 5 個障礙和所有點心都化成光點，每個 {score} 分',
    skill: { on: 'time', need: 24, time: 6, morph: 5, change: true, score: 28 },
    pet: { name: '小極光', note: '每 {need} 秒點亮夜空 {time} 秒，每秒 {tick} 分，8 顆點心變光點每個 {score} 分', skill: { on: 'time', need: 24, time: 5, swap: 8, tick: 60, score: 32 } },
  },
  sun: {
    name: '太陽波', rarity: 'SSR', shout: '太陽出來了！', note: '每 {need} 秒化身大太陽 5 秒，變大又吸附點心，每秒 {tick} 分，陽光每束 {score} 分',
    skill: { on: 'time', need: 26, time: 5, giant: 5, magnet: 5, tick: 80, rain: ['wave', 18], score: 24 },
    pet: { name: '小太陽', note: '每 {need} 秒曬得暖暖的，吸附點心 4 秒並回復 {heal} 體力，陽光每束 {score} 分', skill: { on: 'time', need: 23, magnet: 4, heal: 2, rain: ['arc', 6], score: 28 } },
  },
  ocean: {
    name: '深海波', rarity: 'SSR', shout: '巨浪來襲！', note: '每 {need} 秒踏浪前進 {time} 秒，捲走 3 個障礙，再閃過一個 {dodge} 分，珍珠每顆 {score} 分',
    skill: { on: 'time', need: 25, time: 5, mode: 'ride', morph: 3, dodge: 90, stream: 'treat', score: 26 },
    pet: { name: '珍珠貝', note: '每 {need} 秒張開殼，湧出一波珍珠，每顆 {score} 分', skill: { on: 'time', need: 20, rain: ['wave', 14], score: 30 } },
  },
  cosmos: {
    name: '銀河波', rarity: 'SSR', shout: '穿越星海！', note: '每 {need} 秒漫遊銀河 {time} 秒，自動收集星塵每顆 {score} 分，最後星塵排成愛心',
    skill: { on: 'time', need: 25, time: 6, mode: 'drift', stream: 'treat', end: { rain: ['heart', 16] }, score: 28 },
    pet: { name: '小行星', note: '每 {need} 秒撞開 2 個障礙，並把 6 顆點心變成星塵，每顆 {score} 分', skill: { on: 'time', need: 20, smash: 2, swap: 6, score: 34 } },
  },
} as const satisfies Record<string, Member>;

export type CastId = keyof typeof CAST;
export const CAST_IDS = Object.keys(CAST) as CastId[];
/** 不是新角色時回傳 null */
export const castOf = (id: string): Member | null => (Object.hasOwn(CAST, id) ? CAST[id as CastId] : null);

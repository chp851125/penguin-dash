import type { Rarity } from './penguins';
import type { Recipe } from './recipes';

/** 說明裡的 {need}、{time}、{score}、{heal}、{tick}、{dodge}、{calm}、{rescue}、{boost}、{chain}、{coins}、{evolve}、{haunt}、{chase} 會自動換成目前等級的數值 */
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

  donut: {
    name: '甜甜圈波', rarity: 'N', shout: '滾起來！', note: '每 {need} 秒踩著大甜甜圈滾 {time} 秒，障礙碰不到你，每滾過一個 {dodge} 分',
    skill: { on: 'time', need: 25, time: 4, mode: 'ride', dodge: 120 },
    pet: { name: '小圈圈', note: '每 {need} 秒吐出 {coins} 枚金幣圍成的圓圈', skill: { on: 'time', need: 22, coins: ['ring', 9] } },
  },
  cheese: {
    name: '起司波', rarity: 'N', shout: '牽絲啦！', note: '每 {need} 秒拉出長長的起司絲 6 秒，吸來附近所有東西，還有 {coins} 枚金幣',
    skill: { on: 'time', need: 22, magnet: 6, coins: ['wave', 14] },
    pet: { name: '起司丁', note: '每撿 {need} 枚金幣就膨脹 2 秒撞碎障礙，再吐出 {coins} 枚金幣', skill: { on: 'coin', need: 20, giant: 2, coins: ['line', 4] } },
  },
  tomato: {
    name: '番茄波', rarity: 'N', shout: '爆漿反擊！', note: '受傷時番茄醬大爆發，震碎眼前所有障礙，噴出三排番茄每顆 {score} 分',
    skill: { on: 'hurt', need: 1, wipe: true, rain: ['rows', 21], score: 34 },
    pet: { name: '小番茄', note: '每受傷 {need} 次就給你一層護盾，並回復 {heal} 體力', skill: { on: 'hurt', need: 1, shield: true, heal: 4 } },
  },
  yam: {
    name: '番薯波', rarity: 'N', shout: '剛烤好！', note: '每跑 {need} 公尺挖出一整排烤番薯，每條 {score} 分，並回復 {heal} 體力',
    skill: { on: 'run', need: 280, heal: 2, rain: ['wave', 12], score: 24 },
    pet: { name: '小地瓜', note: '每 {need} 秒遞上一口熱呼呼的地瓜，回復 {heal} 體力', skill: { on: 'time', need: 16, heal: 2.6 } },
  },
  broccoli: {
    name: '花椰菜波', rarity: 'N', shout: '長成大樹！', note: '每 {need} 秒長成大樹 {time} 秒，撞碎障礙，每秒 {tick} 分',
    skill: { on: 'time', need: 25, time: 3.5, giant: 3.5, tick: 90 },
    pet: { name: '小綠芽', note: '每跑 {need} 公尺撞開 1 個障礙，長出花椰菜每朵 {score} 分', skill: { on: 'run', need: 300, smash: 1, rain: ['arc', 6], score: 26 } },
  },
  peanut: {
    name: '花生波', rarity: 'N', shout: '剝開囉！', note: '每打碎 {need} 個障礙，就剝出一圈花生每顆 {score} 分，再送 {coins} 枚金幣',
    skill: { on: 'break', need: 2, rain: ['ring', 10], coins: ['line', 4], score: 26 },
    pet: { name: '花生仁', note: '每 {need} 秒彈出去打碎 1 個障礙，換來 {coins} 枚金幣', skill: { on: 'time', need: 17, smash: 1, coins: ['line', 3] } },
  },
  pretzel: {
    name: '蝴蝶餅波', rarity: 'N', shout: '打個結！', note: '每二段跳 {need} 次扭出一顆愛心，餅乾每塊 {score} 分',
    skill: { on: 'double', need: 8, rain: ['heart', 14], score: 26 },
    pet: { name: '小鹹餅', note: '每二段跳 {need} 次撒下 {coins} 枚金幣', skill: { on: 'double', need: 9, coins: ['arc', 6] } },
  },
  tofu: {
    name: '豆腐波', rarity: 'N', shout: '滑溜溜～', note: '累計滑行 {need} 秒就變得滑溜溜，{time} 秒內體力少扣 {calm}%，每秒 {tick} 分',
    skill: { on: 'slide', need: 3.5, time: 6, calm: 0.4, tick: 50 },
    pet: { name: '小豆花', note: '累計滑行 {need} 秒，端上一碗豆花，回復 {heal} 體力', skill: { on: 'slide', need: 5, heal: 3 } },
  },

  icecream: {
    name: '冰淇淋波', rarity: 'R', shout: '疊好疊滿！', note: '連續 {need} 秒沒受傷，就落下三排冰淇淋球，每球 {score} 分',
    skill: { on: 'safe', need: 12, rain: ['rows', 24], score: 26 },
    pet: { name: '小甜筒', note: '連續 {need} 秒沒受傷，就衝刺 1.5 秒，並灑下 {coins} 枚金幣', skill: { on: 'safe', need: 18, dash: 1.5, coins: ['arc', 8] } },
  },
  burger: {
    name: '漢堡波', rarity: 'R', shout: '超級加大！', note: '每 {need} 秒變成巨無霸 {time} 秒，撞碎障礙，期間得分多 {boost}%',
    skill: { on: 'time', need: 25, time: 5, giant: 5, boost: 0.8 },
    pet: { name: '小薯條', note: '每打碎 {need} 個障礙，就帶你衝刺 1.5 秒，薯條每根 {score} 分', skill: { on: 'break', need: 4, dash: 1.5, rain: ['line', 8], score: 26 } },
  },
  ramen: {
    name: '拉麵波', rarity: 'R', shout: '湯頭滿分！', note: '每 {need} 秒乘著麵碗飄 {time} 秒，自動收集金幣和筍乾，每片 {score} 分',
    skill: { on: 'time', need: 27, time: 5, mode: 'drift', stream: 'coin', score: 26 },
    pet: { name: '小魚板', note: '每 {need} 秒轉圈 {time} 秒，每跳一下切開 1 個障礙，每秒 {tick} 分', skill: { on: 'time', need: 24, time: 6, slash: 1, tick: 40 } },
  },
  baseball: {
    name: '棒球波', rarity: 'R', shout: '輪到我打擊！', note: '每 {need} 秒上場打擊 {time} 秒，每跳一下就揮棒打飛 1 個障礙，打出棒球每顆 {score} 分',
    skill: { on: 'time', need: 22, time: 7, slash: 1, bounce: 2, score: 40 },
    pet: { name: '小棒球', note: '每二段跳 {need} 次敲出全壘打，清空眼前障礙，掉下 {coins} 枚金幣', skill: { on: 'double', need: 8, wipe: true, coins: ['arc', 7] } },
  },
  racer: {
    name: '賽車波', rarity: 'R', shout: '踩下油門！', note: '每跑 {need} 公尺加滿油衝刺 4 秒，撞碎障礙，賽道上有 {coins} 枚金幣',
    skill: { on: 'run', need: 650, dash: 4, coins: ['wave', 18] },
    pet: { name: '小輪胎', note: '每跑 {need} 公尺滾出去撞碎 3 個障礙，留下 {coins} 枚金幣', skill: { on: 'run', need: 420, smash: 3, coins: ['line', 5] } },
  },
  station: {
    name: '站長波', rarity: 'R', shout: '列車進站！', note: '每 {need} 秒開火車 {time} 秒，一路輾碎障礙，鐵軌上有金幣和車票，每張 {score} 分',
    skill: { on: 'time', need: 27, time: 5, mode: 'ride', zap: true, stream: 'coin', score: 20 },
    pet: { name: '小火車', note: '每跑 {need} 公尺載來一整列 {coins} 枚金幣', skill: { on: 'run', need: 380, coins: ['line', 12] } },
  },
  cowboy: {
    name: '牛仔波', rarity: 'R', shout: '套中了！', note: '每撿 {need} 枚金幣就甩出套索，拉倒 3 個障礙，換來 {coins} 枚金幣',
    skill: { on: 'coin', need: 22, smash: 3, coins: ['arc', 12] },
    pet: { name: '小仙人掌', note: '受傷時豎起尖刺，震碎眼前所有障礙，並回復 {heal} 體力', skill: { on: 'hurt', need: 1, wipe: true, heal: 5 } },
  },
  mooncake: {
    name: '月餅波', rarity: 'R', shout: '中秋快樂！', note: '每 {need} 秒升起滿月，月餅圍成一圈每塊 {score} 分，再送一枚大金幣',
    skill: { on: 'time', need: 17, rain: ['ring', 12], gifts: ['bigCoin'], score: 28 },
    pet: { name: '蛋黃酥', note: '每吃 {need} 顆點心，把 1 個障礙變成月餅，每塊 {score} 分', skill: { on: 'snack', need: 40, morph: 1, score: 40 } },
  },
  pizza: {
    name: '披薩波', rarity: 'R', shout: '外送到了！', note: '每跑 {need} 公尺送達一份披薩：3 個障礙變成披薩每片 {score} 分，小費 {coins} 枚金幣',
    skill: { on: 'run', need: 480, morph: 3, coins: ['line', 6], score: 34 },
    pet: { name: '小橄欖', note: '每跑 {need} 公尺滾過去，把 6 顆點心變成披薩，每片 {score} 分', skill: { on: 'run', need: 260, swap: 6, score: 34 } },
  },
  chef: {
    name: '廚師波', rarity: 'R', shout: '上菜！', note: '每吃 {need} 顆點心就上一道菜：衝刺 2 秒，三排料理每道 {score} 分',
    skill: { on: 'snack', need: 55, dash: 2, rain: ['rows', 18], score: 24 },
    pet: { name: '小湯鍋', note: '每吃 {need} 顆點心煮好一鍋湯，回復 {heal} 體力並吸附點心 3 秒', skill: { on: 'snack', need: 50, magnet: 3, heal: 2.5 } },
  },
  ladybug: {
    name: '瓢蟲波', rarity: 'R', shout: '振翅高飛！', note: '每 {need} 秒張開翅膀飛 {time} 秒，按住跳往上，沿路有金幣和花瓣，每片 {score} 分',
    skill: { on: 'time', need: 27, time: 4.5, mode: 'fly', stream: 'coin', score: 26 },
    pet: { name: '小葉子', note: '每 {need} 秒像傘一樣撐起護盾，並灑下 {coins} 枚金幣', skill: { on: 'time', need: 27, shield: true, coins: ['ring', 5] } },
  },
  builder: {
    name: '工匠波', rarity: 'R', shout: '開工啦！', note: '每跳 {need} 下掄起大槌，敲碎 2 個障礙，掉出螺帽糖每顆 {score} 分',
    skill: { on: 'jump', need: 14, smash: 2, rain: ['stairs', 10], score: 24 },
    pet: { name: '小扳手', note: '每跳 {need} 下拆掉 1 個障礙，換來螺帽糖每顆 {score} 分', skill: { on: 'jump', need: 16, morph: 1, score: 38 } },
  },
  sunflower: {
    name: '向日葵波', rarity: 'R', shout: '曬太陽！', note: '每 {need} 秒迎著陽光 {time} 秒，點心全變葵花籽每顆 {score} 分，體力少扣 {calm}%',
    skill: { on: 'time', need: 23, time: 6, change: true, calm: 0.35, score: 24 },
    pet: { name: '葵花籽', note: '每吃 {need} 顆點心發芽 {time} 秒，每秒 {tick} 分', skill: { on: 'snack', need: 45, time: 5, tick: 85 } },
  },

  robot: {
    name: '機器波', rarity: 'SR', shout: '系統啟動！', note: '每 {need} 秒開機 {time} 秒，自動吸附點心；連續吃會疊加，每層多 {chain} 分，最多 15 層',
    skill: { on: 'time', need: 23, time: 6, magnet: 6, chain: 5 },
    pet: { name: '小齒輪', note: '連續 {need} 秒沒受傷就全速運轉 {time} 秒，期間得分多 {boost}%', skill: { on: 'safe', need: 14, time: 6, boost: 0.5 } },
  },
  ghost: {
    name: '幽靈波', rarity: 'SR', shout: '看不到我～', note: '每 {need} 秒變透明 {time} 秒，直接穿過障礙，每個 {dodge} 分，點心變成小鬼糖每顆 {score} 分',
    skill: { on: 'time', need: 23, time: 6, mode: 'ride', dodge: 130, change: true, score: 26 },
    pet: { name: '小鬼火', note: '每 {need} 秒點燃 {time} 秒，連續吃點心會疊加，每層多 {chain} 分，最多 15 層', skill: { on: 'time', need: 23, time: 5, chain: 4 } },
  },
  samurai: {
    name: '武士波', rarity: 'SR', shout: '拔刀！', note: '每 {need} 秒拔刀 {time} 秒，每跳一下斬斷 2 個障礙，期間得分多 {boost}%',
    skill: { on: 'time', need: 23, time: 7, slash: 2, boost: 0.6 },
    pet: { name: '小紙傘', note: '每二段跳 {need} 次颳起旋風，把 3 個障礙變成櫻餅，每塊 {score} 分', skill: { on: 'double', need: 8, morph: 3, score: 36 } },
  },
  mermaid: {
    name: '人魚波', rarity: 'SR', shout: '乘浪高歌！', note: '每 {need} 秒在空中游 {time} 秒，按住跳往上；連吃泡泡會疊加，每層多 {chain} 分，每顆 {score} 分',
    skill: { on: 'time', need: 27, time: 5, mode: 'fly', stream: 'treat', chain: 3, score: 22 },
    pet: { name: '小海星', note: '每 {need} 秒掀起 {coins} 枚金幣的浪，並吸附 4 秒', skill: { on: 'time', need: 24, magnet: 4, coins: ['wave', 12] } },
  },
  thunder: {
    name: '雷雨波', rarity: 'SR', shout: '打雷囉！', note: '每 {need} 秒落下大雷，震碎眼前所有障礙，降下三排雨滴糖每顆 {score} 分',
    skill: { on: 'time', need: 18, wipe: true, rain: ['rows', 18], score: 26 },
    pet: { name: '小閃電', note: '每跑 {need} 公尺劈開 2 個障礙，衝刺 1.5 秒，火花每顆 {score} 分', skill: { on: 'run', need: 480, smash: 2, dash: 1.5, rain: ['stairs', 8], score: 26 } },
  },
  dino: {
    name: '恐龍波', rarity: 'SR', shout: '吼——！', note: '連續 {need} 秒沒受傷就變成大恐龍 {time} 秒，踩碎障礙，期間得分多 {boost}%',
    skill: { on: 'safe', need: 18, time: 6, giant: 6, boost: 1 },
    pet: { name: '恐龍蛋', note: '每打碎 {need} 個障礙就變大 2.5 秒，掉出恐龍糖每顆 {score} 分', skill: { on: 'break', need: 5, giant: 2.5, rain: ['arc', 8], score: 28 } },
  },
  camera: {
    name: '攝影波', rarity: 'SR', shout: '笑一個！', note: '每 {need} 秒進入拍照時間 {time} 秒，期間所有得分多 {boost}%，點心變照片每張 {score} 分',
    skill: { on: 'time', need: 25, time: 6, change: true, boost: 1, score: 22 },
    pet: { name: '小相機', note: '每 {need} 秒亮起閃光燈，震碎眼前所有障礙，照片每張 {score} 分', skill: { on: 'time', need: 26, wipe: true, rain: ['ring', 8], score: 28 } },
  },
  fairy: {
    name: '精靈波', rarity: 'SR', shout: '灑上仙粉！', note: '每 {need} 秒灑下仙粉 {time} 秒，把 2 個障礙變成花蜜每滴 {score} 分，期間得分多 {boost}%',
    skill: { on: 'time', need: 22, time: 6, morph: 2, boost: 0.5, score: 34 },
    pet: { name: '小花苞', note: '每 {need} 秒綻放一次，回復 {heal} 體力，花蜜圍成愛心每滴 {score} 分', skill: { on: 'time', need: 25, heal: 2, rain: ['heart', 12], score: 24 } },
  },
  ballerina: {
    name: '芭蕾波', rarity: 'SR', shout: '優雅旋轉！', note: '每二段跳 {need} 次就起舞 {time} 秒，每跳一下踢開 1 個障礙，撒出花束每束 {score} 分',
    skill: { on: 'double', need: 7, time: 6, slash: 1, bounce: 3, score: 32 },
    pet: { name: '小舞鞋', note: '每跳 {need} 下轉個圈，{time} 秒內得分多 {boost}%', skill: { on: 'jump', need: 15, time: 4, boost: 0.5 } },
  },
  birthday: {
    name: '生日波', rarity: 'SR', shout: '生日快樂！', note: '每 {need} 秒開一場派對：輪流送上變大、磁鐵或衝刺，還有三排蛋糕每塊 {score} 分',
    skill: { on: 'time', need: 20, gifts: ['giant', 'magnet', 'dash'], rain: ['rows', 18], score: 26 },
    pet: { name: '小蠟燭', note: '每 {need} 秒許願一次，回復 {heal} 體力，並得到 {coins} 枚金幣', skill: { on: 'time', need: 21, heal: 2, coins: ['heart', 9] } },
  },
  balloon: {
    name: '氣球波', rarity: 'SR', shout: '飄起來了！', note: '每 {need} 秒抓著氣球飄 {time} 秒，自動收集金幣和氣球糖每顆 {score} 分，落地時氣球爆開震碎障礙',
    skill: { on: 'time', need: 26, time: 5, mode: 'drift', stream: 'coin', end: { wipe: true, rain: ['arc', 10] }, score: 28 },
    pet: { name: '小氣球', note: '連續 {need} 秒沒受傷就飄來 {coins} 枚金幣排成的愛心', skill: { on: 'safe', need: 15, coins: ['heart', 12] } },
  },

  phoenix: {
    name: '鳳凰波', rarity: 'SSR', shout: '浴火重生！', note: '每 {need} 秒化作火鳥飛 {time} 秒，燒碎障礙，火羽每根 {score} 分；每場一次，倒下時回復 {rescue} 體力',
    skill: { on: 'time', need: 28, time: 5, mode: 'fly', zap: true, stream: 'treat', rescue: 24, score: 24 },
    pet: { name: '小火羽', note: '每 {need} 秒燒光眼前障礙；每場一次，倒下時扶你起來並回復 {rescue} 體力', skill: { on: 'time', need: 26, wipe: true, rescue: 14 } },
  },
  unicorn: {
    name: '獨角獸波', rarity: 'SSR', shout: '奔向彩虹！', note: '每 {need} 秒奔上彩虹 {time} 秒，不怕障礙，得分多 {boost}%，魔法糖每顆 {score} 分',
    skill: { on: 'time', need: 26, time: 6, mode: 'ride', dodge: 60, stream: 'treat', boost: 0.6, score: 22 },
    pet: { name: '小木馬', note: '每跑 {need} 公尺帶你衝刺 2.5 秒，沿路 {coins} 枚金幣', skill: { on: 'run', need: 560, dash: 2.5, coins: ['wave', 12] } },
  },
  wizard: {
    name: '魔導波', rarity: 'SSR', shout: '解放魔力！', note: '每 {need} 秒施法 {time} 秒，5 個障礙變成魔法石每顆 {score} 分，連吃每層多 {chain} 分',
    skill: { on: 'time', need: 23, time: 6, morph: 5, magnet: 6, chain: 4, score: 28 },
    pet: { name: '魔法書', note: '每 {need} 秒翻開一頁，輪流送上四種威力道具，7 顆點心變魔法石每顆 {score} 分', skill: { on: 'time', need: 26, gifts: ['dash', 'magnet', 'giant', 'shield'], swap: 7, score: 32 } },
  },
  moonrabbit: {
    name: '月兔波', rarity: 'SSR', shout: '飛向月亮！', note: '每 {need} 秒跳上月亮飄 {time} 秒，自動收集年糕每塊 {score} 分，落地變大 3 秒並灑下 {coins} 枚金幣',
    skill: { on: 'time', need: 27, time: 5, mode: 'drift', stream: 'treat', end: { giant: 3, coins: ['wave', 12] }, score: 26 },
    pet: { name: '小杵臼', note: '每跳 {need} 下用力一搗，震碎眼前障礙，彈出 {coins} 枚金幣', skill: { on: 'jump', need: 14, wipe: true, coins: ['arc', 6] } },
  },
  volcano: {
    name: '火山波', rarity: 'SSR', shout: '火山爆發！', note: '每 {need} 秒爆發 {time} 秒，震碎眼前障礙並一路衝撞，得分多 {boost}%，再噴熔岩糖每顆 {score} 分',
    skill: { on: 'time', need: 26, time: 5, mode: 'smash', wipe: true, boost: 0.6, end: { rain: ['heart', 16] }, score: 28 },
    pet: { name: '小岩漿', note: '每打碎 {need} 個障礙就沸騰 {time} 秒，期間得分多 {boost}%', skill: { on: 'break', need: 4, time: 5, boost: 0.6 } },
  },
  ninetail: {
    name: '九尾波', rarity: 'SSR', shout: '狐火亂舞！', note: '每 {need} 秒放出狐火 {time} 秒，每跳一下燒掉 2 個障礙；連吃點心會疊加，每層多 {chain} 分',
    skill: { on: 'time', need: 23, time: 7, slash: 2, chain: 5, magnet: 7 },
    pet: { name: '小狐狸', note: '每二段跳 {need} 次燒光眼前障礙，留下狐火糖每顆 {score} 分', skill: { on: 'double', need: 7, wipe: true, rain: ['ring', 9], score: 32 } },
  },
  icequeen: {
    name: '冰后波', rarity: 'SSR', shout: '全部凍結！', note: '每 {need} 秒冰封大地 {time} 秒，5 個障礙變成冰花每朵 {score} 分，體力少扣 {calm}%，得分多 {boost}%',
    skill: { on: 'time', need: 23, time: 6, morph: 5, calm: 0.5, boost: 0.5, score: 30 },
    pet: { name: '小冰冠', note: '每 {need} 秒凍出一層護盾，並把 2 個障礙變成冰花，每朵 {score} 分', skill: { on: 'time', need: 25, shield: true, morph: 2, score: 32 } },
  },
  diamond: {
    name: '鑽石波', rarity: 'SSR', shout: '閃閃發光！', note: '每撿 {need} 枚金幣就閃耀 {time} 秒，點心全變鑽石每顆 {score} 分，再灑下 {coins} 枚金幣',
    skill: { on: 'coin', need: 26, time: 6, change: true, magnet: 6, coins: ['wave', 12], score: 32 },
    pet: { name: '小鑽石', note: '每撿 {need} 枚金幣，把 2 個障礙和 6 顆點心變成鑽石，每顆 {score} 分', skill: { on: 'coin', need: 20, morph: 2, swap: 6, score: 34 } },
  },

  kiwi: {
    name: '奇異果波', rarity: 'N', shout: '酸酸甜甜！', note: '累計滑行 {need} 秒，滑出一排奇異果波浪，每片 {score} 分',
    skill: { on: 'slide', need: 3, rain: ['wave', 11], score: 24 },
    pet: { name: '奇異籽', note: '累計滑行 {need} 秒，撒出 {coins} 枚金幣', skill: { on: 'slide', need: 4, coins: ['line', 5] } },
  },
  mango: {
    name: '芒果波', rarity: 'N', shout: '熱帶風情！', note: '每跑 {need} 公尺，芒果排成一顆愛心，每塊 {score} 分',
    skill: { on: 'run', need: 300, rain: ['heart', 14], score: 22 },
    pet: { name: '小芒果', note: '每 {need} 秒疊出芒果階梯，每塊 {score} 分', skill: { on: 'time', need: 20, rain: ['stairs', 8], score: 28 } },
  },
  onion: {
    name: '洋蔥波', rarity: 'N', shout: '嗆到流淚！', note: '每 {need} 秒嗆倒 2 個障礙，掉出一排洋蔥圈每個 {score} 分',
    skill: { on: 'time', need: 18, smash: 2, rain: ['line', 8], score: 26 },
    pet: { name: '小洋蔥', note: '每受傷 {need} 次，擦擦眼淚回復 {heal} 體力', skill: { on: 'hurt', need: 1, heal: 3 } },
  },
  pomegranate: {
    name: '石榴波', rarity: 'N', shout: '粒粒爆開！', note: '每吃 {need} 顆點心就爆開，三排石榴籽每顆 {score} 分',
    skill: { on: 'snack', need: 45, rain: ['rows', 15], score: 22 },
    pet: { name: '石榴籽', note: '每吃 {need} 顆點心，換來 {coins} 枚金幣圍成一圈', skill: { on: 'snack', need: 40, coins: ['ring', 6] } },
  },
  xiaolong: {
    name: '小籠包波', rarity: 'N', shout: '小心燙口！', note: '每 {need} 秒出一籠，回復 {heal} 體力，三排小籠包每顆 {score} 分',
    skill: { on: 'time', need: 19, heal: 3, rain: ['rows', 9], score: 24 },
    pet: { name: '小蒸籠', note: '每 {need} 秒冒出暖暖蒸氣 {time} 秒，體力少扣 {calm}%', skill: { on: 'time', need: 20, time: 6, calm: 0.4 } },
  },
  pancake: {
    name: '鬆餅波', rarity: 'N', shout: '再疊一層！', note: '每 {need} 秒端出鬆餅，每塊 {score} 分；每次多疊一層，分數再多 {evolve}%，最多 3 層',
    skill: { on: 'time', need: 15, rain: ['arc', 9], score: 18, evolve: 0.2 },
    pet: { name: '小糖漿', note: '每 {need} 秒替 5 顆點心淋上糖漿，每顆 {score} 分', skill: { on: 'time', need: 20, swap: 5, score: 36 } },
  },

  macaron: {
    name: '馬卡龍波', rarity: 'R', shout: '繽紛登場！', note: '每撿 {need} 枚金幣，把 8 顆點心變馬卡龍，再多送一圈，每顆 {score} 分',
    skill: { on: 'coin', need: 22, swap: 8, rain: ['ring', 8], score: 28 },
    pet: { name: '小馬卡龍', note: '每撿 {need} 枚金幣，排出馬卡龍愛心，每顆 {score} 分', skill: { on: 'coin', need: 18, rain: ['heart', 10], score: 26 } },
  },
  tiramisu: {
    name: '提拉米蘇波', rarity: 'R', shout: '帶我走吧！', note: '每 {need} 秒享受 {time} 秒下午茶，點心變提拉米蘇每塊 {score} 分，體力少扣 {calm}%',
    skill: { on: 'time', need: 22, time: 6, change: true, calm: 0.4, score: 26 },
    pet: { name: '小可可匙', note: '每 {need} 秒提神衝刺 2 秒，沿路 {coins} 枚金幣', skill: { on: 'time', need: 22, dash: 2, coins: ['line', 6] } },
  },
  croissant: {
    name: '可頌波', rarity: 'R', shout: '酥酥脆脆！', note: '每跑 {need} 公尺衝刺 2 秒，一路掉落可頌，每個 {score} 分',
    skill: { on: 'run', need: 380, dash: 2, rain: ['wave', 12], score: 26 },
    pet: { name: '小可頌', note: '每跑 {need} 公尺拋出一道可頌，每個 {score} 分', skill: { on: 'run', need: 300, rain: ['arc', 8], score: 26 } },
  },
  puff: {
    name: '泡芙波', rarity: 'R', shout: '膨起來了！', note: '每二段跳 {need} 次就膨脹變大 3 秒，擠出奶油泡芙每顆 {score} 分',
    skill: { on: 'double', need: 7, giant: 3, rain: ['arc', 10], score: 26 },
    pet: { name: '小奶油花', note: '每二段跳 {need} 次，擠一朵奶油花回復 {heal} 體力', skill: { on: 'double', need: 8, heal: 2 } },
  },
  rollcake: {
    name: '蛋糕捲波', rarity: 'R', shout: '滾滾滾！', note: '每 {need} 秒捲起來往前滾 {time} 秒，撞碎障礙，停下時留下蛋糕捲每片 {score} 分',
    skill: { on: 'time', need: 24, time: 4, mode: 'smash', end: { rain: ['line', 12] }, score: 26 },
    pet: { name: '小草莓捲', note: '每 {need} 秒滾倒 1 個障礙，留下一圈草莓捲每片 {score} 分', skill: { on: 'time', need: 23, smash: 1, rain: ['ring', 8], score: 26 } },
  },
  cheer: {
    name: '啦啦隊波', rarity: 'R', shout: '加油加油！', note: '每跳 {need} 下開始應援 {time} 秒，得分多 {boost}%，每跳一下還有彩球糖每顆 {score} 分',
    skill: { on: 'jump', need: 14, time: 6, boost: 0.5, bounce: 2, score: 26 },
    pet: { name: '小彩球', note: '每 {need} 秒幫你打氣 {time} 秒，期間得分多 {boost}%', skill: { on: 'time', need: 22, time: 5, boost: 0.4 } },
  },
  gym: {
    name: '健身波', rarity: 'R', shout: '再來一組！', note: '每跑 {need} 公尺變大 3 秒，三排蛋白棒每根 {score} 分；每次練壯一階，分數再多 {evolve}%，最多 3 階',
    skill: { on: 'run', need: 420, giant: 3, rain: ['rows', 12], score: 18, evolve: 0.25 },
    pet: { name: '小啞鈴', note: '每打碎 {need} 個障礙，得到 {coins} 枚金幣排成的階梯', skill: { on: 'break', need: 4, coins: ['stairs', 8] } },
  },
  yoga: {
    name: '瑜伽波', rarity: 'R', shout: '深呼吸～', note: '連續 {need} 秒沒受傷，回復 {heal} 體力，蓮花排成愛心每朵 {score} 分',
    skill: { on: 'safe', need: 13, heal: 4, rain: ['heart', 16], score: 24 },
    pet: { name: '小瑜伽墊', note: '累計滑行 {need} 秒就放鬆 {time} 秒，體力少扣 {calm}%', skill: { on: 'slide', need: 4, time: 6, calm: 0.5 } },
  },
  doctor: {
    name: '醫生波', rarity: 'R', shout: '來看診囉！', note: '每 {need} 秒看診一次，回復 {heal} 體力，5 顆點心變成維他命每顆 {score} 分',
    skill: { on: 'time', need: 18, heal: 5, swap: 5, score: 26 },
    pet: { name: '小藥丸', note: '每受傷 {need} 次，馬上包紮回復 {heal} 體力', skill: { on: 'hurt', need: 1, heal: 5 } },
  },
  explorer: {
    name: '探險波', rarity: 'R', shout: '找到寶藏！', note: '路上會出現一組 {need} 把鑰匙，收齊就打開寶箱：{coins} 枚金幣和寶石糖每顆 {score} 分',
    skill: { on: 'set', need: 3, coins: ['rows', 18], rain: ['arc', 10], score: 28 },
    pet: { name: '小羅盤', note: '每跑 {need} 公尺指出磁鐵或大金幣的位置，地圖糖每張 {score} 分', skill: { on: 'run', need: 400, gifts: ['magnet', 'bigCoin'], rain: ['line', 5], score: 28 } },
  },
  goblin: {
    name: '哥布林波', rarity: 'R', shout: '別跑！金豬！', note: '每 {need} 秒遇見金豬 {time} 秒，期間吃 {chase} 顆點心就能追上，搶到 {coins} 枚金幣',
    skill: { on: 'time', need: 22, time: 8, chase: 16, end: { coins: ['rows', 30] } },
    pet: { name: '小錢袋', note: '每撿 {need} 枚金幣，錢袋再抖出 {coins} 枚', skill: { on: 'coin', need: 25, coins: ['arc', 8] } },
  },
  soccer: {
    name: '足球波', rarity: 'R', shout: '射門！', note: '每跳 {need} 下踢倒 2 個障礙，足球糖排成階梯每顆 {score} 分',
    skill: { on: 'jump', need: 12, smash: 2, rain: ['stairs', 10], score: 26 },
    pet: { name: '小足球', note: '每 {need} 秒撞倒 1 個障礙，彈出 {coins} 枚金幣', skill: { on: 'time', need: 21, smash: 1, coins: ['arc', 6] } },
  },
  bee: {
    name: '蜜蜂波', rarity: 'R', shout: '嗡嗡嗡～', note: '每 {need} 秒拍翅膀飄 {time} 秒，自動採集花粉球每顆 {score} 分',
    skill: { on: 'time', need: 25, time: 4, mode: 'drift', stream: 'treat', score: 24 },
    pet: { name: '小蜂蜜罐', note: '每 {need} 秒黏住附近點心 3 秒，三排蜜糖每顆 {score} 分', skill: { on: 'time', need: 21, magnet: 3, rain: ['rows', 9], score: 28 } },
  },

  vampire: {
    name: '吸血鬼波', rarity: 'SR', shout: '化作蝙蝠！', note: '每 {need} 秒變成蝙蝠飛 {time} 秒，莓果汁每瓶 {score} 分，落地時回復 {heal} 體力',
    skill: { on: 'time', need: 26, time: 5, mode: 'fly', stream: 'treat', end: { heal: 4 }, score: 24 },
    pet: { name: '小蝙蝠', note: '每打碎 {need} 個障礙就吸取能量，回復 {heal} 體力', skill: { on: 'break', need: 4, heal: 3 } },
  },
  werewolf: {
    name: '狼人波', rarity: 'SR', shout: '嗷嗚——！', note: '每 {need} 秒狂奔 {time} 秒，撞碎障礙，每秒 {tick} 分；每次進化一階，分數再多 {evolve}%，最多 3 階',
    skill: { on: 'time', need: 23, time: 5, mode: 'smash', tick: 55, evolve: 0.3 },
    pet: { name: '小狼', note: '每打碎 {need} 個障礙就變大 2 秒，叼來肉骨頭每根 {score} 分', skill: { on: 'break', need: 4, giant: 2, rain: ['arc', 8], score: 28 } },
  },
  zombie: {
    name: '殭屍波', rarity: 'SR', shout: '還沒完呢！', note: '每 {need} 秒把 2 個障礙變成腦袋糖每顆 {score} 分；每場一次，倒下後變成幽靈再跑 {haunt} 秒',
    skill: { on: 'time', need: 20, morph: 2, haunt: 8, score: 34 },
    pet: { name: '小骷髏', note: '每 {need} 秒丟出一排骨頭糖每根 {score} 分；每場一次，倒下後變成幽靈再跑 {haunt} 秒', skill: { on: 'time', need: 24, rain: ['line', 8], haunt: 5, score: 26 } },
  },
  fortune: {
    name: '占卜波', rarity: 'SR', shout: '命運揭曉！', note: '路上會出現一組 {need} 把鑰匙，收齊就輪流得到變大、護盾或衝刺，還有星星愛心每顆 {score} 分',
    skill: { on: 'set', need: 4, gifts: ['giant', 'shield', 'dash'], rain: ['heart', 18], score: 36 },
    pet: { name: '水晶球', note: '每 {need} 秒預見未來，2 個障礙變成幸運星每顆 {score} 分，再送一瓶小汽水', skill: { on: 'time', need: 24, morph: 2, gifts: ['miniSoda'], score: 32 } },
  },
  skater: {
    name: '溜冰波', rarity: 'SR', shout: '冰上華爾滋！', note: '每 {need} 秒溜冰 {time} 秒，不怕障礙，每閃過一個 {dodge} 分，雪花糖每顆 {score} 分',
    skill: { on: 'time', need: 25, time: 6, mode: 'ride', dodge: 110, stream: 'treat', score: 18 },
    pet: { name: '小冰鞋', note: '累計滑行 {need} 秒，劃出一道雪花糖每顆 {score} 分', skill: { on: 'slide', need: 4, rain: ['wave', 10], score: 28 } },
  },
  rocker: {
    name: '搖滾波', rarity: 'SR', shout: '搖滾不死！', note: '每 {need} 秒狂飆 {time} 秒，音浪震碎經過的障礙；連吃點心會疊加，每層多 {chain} 分',
    skill: { on: 'time', need: 23, time: 6, mode: 'smash', chain: 5 },
    pet: { name: '小吉他', note: '每跳 {need} 下即興獨奏 {time} 秒，連吃點心會疊加，每層多 {chain} 分', skill: { on: 'jump', need: 14, time: 5, chain: 4 } },
  },
  princess: {
    name: '公主波', rarity: 'SR', shout: '舞會開始！', note: '每吃 {need} 顆點心就開舞會 {time} 秒，點心變成寶石每顆 {score} 分，得分多 {boost}%',
    skill: { on: 'snack', need: 55, time: 6, change: true, boost: 0.5, score: 28 },
    pet: { name: '玻璃鞋', note: '每 {need} 秒送上一層護盾，和 {coins} 枚金幣排成的愛心', skill: { on: 'time', need: 26, shield: true, coins: ['heart', 8] } },
  },
  hero: {
    name: '英雄波', rarity: 'SR', shout: '正義登場！', note: '每 {need} 秒飛上天 {time} 秒，打碎經過的障礙，沿路金幣和勇氣糖每顆 {score} 分',
    skill: { on: 'time', need: 27, time: 5, mode: 'fly', zap: true, stream: 'coin', score: 26 },
    pet: { name: '小披風', note: '每跑 {need} 公尺帶你衝刺 2 秒，勇氣糖每顆 {score} 分', skill: { on: 'run', need: 520, dash: 2, rain: ['arc', 10], score: 26 } },
  },
  agent: {
    name: '特務波', rarity: 'SR', shout: '目標出現！', note: '每 {need} 秒追捕金豬 {time} 秒，每跳一下清掉 1 個障礙；吃 {chase} 顆點心追上，得到 {coins} 枚金幣和情報每份 {score} 分',
    skill: { on: 'time', need: 22, time: 8, chase: 18, slash: 1, end: { coins: ['wave', 18], rain: ['heart', 16] }, score: 30 },
    pet: { name: '小墨鏡', note: '每 {need} 秒掃除 2 個障礙，找到 {coins} 枚金幣', skill: { on: 'time', need: 22, smash: 2, coins: ['line', 6] } },
  },
  shark: {
    name: '鯊魚波', rarity: 'SR', shout: '鯊魚來了！', note: '每 {need} 秒大口往前咬 {time} 秒，撞碎障礙並吸附點心，最後吐出魚糖每條 {score} 分',
    skill: { on: 'time', need: 24, time: 5, mode: 'smash', magnet: 6, end: { rain: ['arc', 12] }, score: 30 },
    pet: { name: '小魚乾', note: '每 {need} 秒引來點心 4 秒，其中 5 顆變成小魚乾每條 {score} 分', skill: { on: 'time', need: 20, magnet: 4, swap: 5, score: 32 } },
  },
  whale: {
    name: '鯨魚波', rarity: 'SR', shout: '噴水囉！', note: '每 {need} 秒噴出大水柱，沖走眼前所有障礙，回復 {heal} 體力，水珠糖每顆 {score} 分',
    skill: { on: 'time', need: 23, wipe: true, heal: 3, rain: ['rows', 21], score: 26 },
    pet: { name: '小水柱', note: '每 {need} 秒噴一道小水柱，水珠糖每顆 {score} 分', skill: { on: 'time', need: 22, rain: ['arc', 12], score: 26 } },
  },
  scorpion: {
    name: '蠍子波', rarity: 'SR', shout: '毒針連發！', note: '每二段跳 {need} 次射出毒針，把 4 個障礙變成仙人掌果每顆 {score} 分',
    skill: { on: 'double', need: 7, morph: 4, score: 36 },
    pet: { name: '小沙漏', note: '每 {need} 秒讓時間變慢 {time} 秒，體力少扣 {calm}%，並吸附點心 3 秒', skill: { on: 'time', need: 24, time: 6, calm: 0.5, magnet: 3 } },
  },
  eel: {
    name: '電鰻波', rarity: 'SR', shout: '滋滋放電！', note: '每吃 {need} 顆點心就放電 {time} 秒，電碎經過的障礙並吸附點心，每秒 {tick} 分',
    skill: { on: 'snack', need: 50, time: 6, mode: 'smash', magnet: 6, tick: 60 },
    pet: { name: '小電池', note: '每吃 {need} 顆點心就充飽電，衝刺 1.5 秒並灑出 {coins} 枚金幣', skill: { on: 'snack', need: 45, dash: 1.5, coins: ['wave', 8] } },
  },

  swan: {
    name: '天鵝波', rarity: 'SSR', shout: '展翅高飛！', note: '連續 {need} 秒沒受傷就展翅飄 {time} 秒，羽毛糖每片 {score} 分；落地時清空眼前障礙並灑下 {coins} 枚金幣',
    skill: { on: 'safe', need: 17, time: 6, mode: 'drift', stream: 'treat', end: { wipe: true, coins: ['wave', 14] }, score: 28 },
    pet: { name: '小羽毛', note: '連續 {need} 秒沒受傷，羽毛糖排成愛心每片 {score} 分', skill: { on: 'safe', need: 14, rain: ['heart', 14], score: 28 } },
  },
  worldtree: {
    name: '神樹波', rarity: 'SSR', shout: '千年綻放！', note: '每 {need} 秒結果，回復 {heal} 體力，三排果實每顆 {score} 分；每次長高一階，分數再多 {evolve}%，最多 3 階',
    skill: { on: 'time', need: 18, heal: 3, rain: ['rows', 18], score: 22, evolve: 0.3 },
    pet: { name: '小樹苗', note: '每 {need} 秒長出新芽，回復 {heal} 體力，果實排成階梯每顆 {score} 分', skill: { on: 'time', need: 20, heal: 2, rain: ['stairs', 8], score: 28 } },
  },
  windbow: {
    name: '風弓波', rarity: 'SSR', shout: '乘風之箭！', note: '每 {need} 秒拉開風弓 {time} 秒，每跳一下射穿 2 個障礙並射出風之羽每根 {score} 分，得分多 {boost}%',
    skill: { on: 'time', need: 23, time: 7, slash: 2, bounce: 3, boost: 0.3, score: 30 },
    pet: { name: '小風鈴', note: '每跳 {need} 下颳起強風，清空眼前障礙，風之羽每根 {score} 分', skill: { on: 'jump', need: 13, wipe: true, rain: ['line', 8], score: 28 } },
  },
  chrono: {
    name: '時空波', rarity: 'SSR', shout: '時光倒流！', note: '路上會出現一組 {need} 把鑰匙，收齊就停住時間 {time} 秒：點心變時光沙每顆 {score} 分，體力少扣 {calm}%，得分多 {boost}%',
    skill: { on: 'set', need: 3, time: 7, change: true, calm: 0.6, boost: 0.8, score: 30 },
    pet: { name: '小時空門', note: '每 {need} 秒打開傳送門，輪流送來衝刺或變大，8 顆點心變時光沙每顆 {score} 分', skill: { on: 'time', need: 26, gifts: ['dash', 'giant'], swap: 8, score: 32 } },
  },
  dream: {
    name: '織夢波', rarity: 'SSR', shout: '進入夢鄉～', note: '每 {need} 秒在夢裡飛 {time} 秒，沿路金幣與夢境糖每顆 {score} 分；連吃會疊加，每層多 {chain} 分',
    skill: { on: 'time', need: 27, time: 5, mode: 'fly', stream: 'coin', chain: 4, score: 24 },
    pet: { name: '小枕頭', note: '每 {need} 秒小睡 {time} 秒，體力少扣 {calm}%；每場一次，倒下後變成幽靈再跑 {haunt} 秒', skill: { on: 'time', need: 22, time: 6, calm: 0.5, haunt: 6 } },
  },
  deer: {
    name: '神鹿波', rarity: 'SSR', shout: '森林之路！', note: '每跑 {need} 公尺回復 {heal} 體力，並踏上森林之路 {time} 秒：不怕障礙，每閃過一個 {dodge} 分，靈果每顆 {score} 分',
    skill: { on: 'run', need: 720, time: 6, mode: 'ride', dodge: 60, stream: 'treat', heal: 2, score: 20 },
    pet: { name: '小鹿角', note: '每跑 {need} 公尺回復 {heal} 體力，並找到 {coins} 枚金幣', skill: { on: 'run', need: 400, heal: 2, coins: ['arc', 8] } },
  },
  qilin: {
    name: '麒麟波', rarity: 'SSR', shout: '祥瑞降臨！', note: '每 {need} 秒追逐金豬 {time} 秒，吃 {chase} 顆點心就追上：{coins} 枚金幣、回復 {heal} 體力，如意糖每顆 {score} 分',
    skill: { on: 'time', need: 22, time: 9, chase: 20, magnet: 9, end: { coins: ['rows', 30], heal: 6, rain: ['heart', 18] }, score: 34 },
    pet: { name: '小祥雲', note: '每 {need} 秒飄來 {coins} 枚金幣，並把 4 顆點心變成如意糖每顆 {score} 分', skill: { on: 'time', need: 24, coins: ['ring', 10], swap: 4, score: 34 } },
  },
  whitetiger: {
    name: '白虎波', rarity: 'SSR', shout: '虎嘯山林！', note: '每 {need} 秒一聲虎嘯，清空眼前障礙並變大 3 秒，虎紋糖每顆 {score} 分；每次進化一階，分數再多 {evolve}%，最多 3 階',
    skill: { on: 'time', need: 22, wipe: true, giant: 3, rain: ['arc', 16], score: 24, evolve: 0.3 },
    pet: { name: '小虎掌', note: '每打碎 {need} 個障礙，再拍倒 2 個，虎紋糖圍成一圈每顆 {score} 分', skill: { on: 'break', need: 4, smash: 2, rain: ['ring', 9], score: 32 } },
  },
} as const satisfies Record<string, Member>;

export type CastId = keyof typeof CAST;
export const CAST_IDS = Object.keys(CAST) as CastId[];
/** 不是新角色時回傳 null */
export const castOf = (id: string): Member | null => (Object.hasOwn(CAST, id) ? CAST[id as CastId] : null);

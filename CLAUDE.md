# 企鵝衝衝衝（penguin-dash）

Phaser + TypeScript + Vite 的橫向跑酷網頁遊戲，部署在 GitHub Pages：
https://chp851125.github.io/penguin-dash/

## 工作規則

* 開工前先讀 CLAUDE.md
* 小修改不整檔重寫
* 對話只回報摘要
* 一律用繁體中文（台灣）回覆

## 接續開發

完整指令與進度在 `docs/plan.md`（原文保存，只改勾選框）。使用者說「繼續」時，讀 `docs/plan.md`，從第一個未勾選的階段接著做，規則如下：

* 專案已建好就不要重建，從未完成的階段接著做。
* 階段 02 要逐題與使用者討論，全部確認後才寫 `docs/design.md`。
* 風格範本：design.md 寫完後，做出正式的企鵝繪圖模組和一張地圖繪圖模組，放進可預覽頁面，停下來等使用者確認；後續美術照此風格。
* 確認後，階段 03～13 連續做完，中途不用停，也不用提醒 /clear。
* 每階段仍各自開分支、PR、CI 通過、merge、刪分支，並在該分支勾選 `docs/plan.md` 的進度。
* 討論完之後遇到沒寫清楚的地方，自己選合理做法，記在 `docs/design.md`，最後一併回報。（優先於各階段內「先問我」的規則）
* 只有這些情況停下來：gh 或權限問題、CI 或部署修兩次仍失敗、需要刪除或覆蓋既有資料。
* 階段 13 做完後回報遊戲網址、試玩清單、自行決定的項目，再進行階段 14。

## Git 規則

* 每個功能或階段開一個分支，不直接在 main 上開發
* 流程：branch → commit → push → `gh pr create` → 等 CI 通過（`gh pr checks --watch`，若 check 尚未出現就稍等再查）→ `gh pr merge --merge --delete-branch`
* CI 失敗就在同一分支修正，不可略過檢查
* merge 後切回 main、pull、刪除本機分支、`git fetch --prune`；最後遠端與本機只留 main
* 沒有 gh CLI 或未登入時，停下來問使用者
* 若 push workflow 檔案因權限被拒，請使用者執行 `gh auth refresh -s workflow`

## 討論規則

* 每階段開工前先讀 `docs/design.md`（若已存在）
* 美術或玩法方向未定時，先列選項與取捨問使用者，確認後才寫程式

## 存檔需求（所有階段適用）

* 存檔用 localStorage，key 一律加前綴 `penguin-dash:`，含版本號，支援匯出/匯入
* 設定畫面有「儲存紀錄」開關和「刪除紀錄」按鈕
* 關閉開關：跳出遊戲內確認視窗，確認後刪除所有 `penguin-dash:` 開頭的資料，只保留 `penguin-dash:storage=off` 以記住設定；之後不再寫入，進度只存在記憶體
* 重新開啟：把目前進度寫回 localStorage
* 刪除紀錄：確認後清除遊戲資料並重置進度，開關狀態不變
* 不可使用 `localStorage.clear()`，避免刪到同網域其他網站的資料
* 在階段 04 建立存檔模組時就做好

## 遊戲規劃

* 單人橫向自動跑酷：跳、二段跳、滑行、體力隨時間遞減、吃道具得分與金幣
* 角色是「企鵝」的多種形態（至少 10 種，能力全部不同）；底圖由使用者提供，比例是大頭小身
* 寵物至少 10 種（能力全部不同）
* 地圖至少 10 張，不限點心主題，畫風一致即可，可自選
* 抽角色只用遊戲內金幣，不涉及真錢
* 名稱、角色、美術、音樂、關卡全部原創

## 程式結構

* `npm run dev` 開發、`npm run build` 型別檢查加建置
* 場景座標以 960x540 為準（`src/config.ts`），畫面鋪滿視窗，實際可視範圍用 `src/screen.ts` 的 `view`
* `src/art/`：繪圖模組，只管外觀，不含遊戲邏輯。場景只透過 `PenguinView` 的公開方法操作企鵝
* `src/scenes/`：Phaser 場景
* `src/core/`：純遊戲邏輯，不依賴 Phaser，用 `npm test` 測試
* 美術預覽：網址加 `?art`

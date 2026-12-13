// 首頁「AI 協作開發流程」的資料：七階段流程、疊在流程上的實際案例與「規則寫進系統」。
// 文字照實際做法寫，狀態分四種，不把規劃中的能力寫成已完成。
// 發布前確認：engineering-standard #10、#11 已合併；flowerp #16 已合併並部署（案例最後一步）。

export const statusLabels = {
  done: '系統把關',
  practice: '人工把關',
  improving: '持續改善'
};

export const lanes = [
  {id: 'me', label: '我', sub: '需求、決策、人工驗收'},
  {id: 'claude', label: 'Claude', sub: '規劃、派工、技術驗收'},
  {id: 'codex', label: 'Codex', sub: '寫程式與測試'},
  {id: 'ci', label: 'CI', sub: '自動檢查'}
];

export const aiWorkflowIntro = '我決定需求與架構，並親自驗收。Claude 規劃任務與技術驗收，Codex 實作，CI（持續整合）自動執行檢查。';

export const stages = [
  {
    id: 'intake', no: 1, title: '需求確認', lanes: ['me', 'claude'], status: 'practice',
    how: '我提出需求、使用回饋或截圖。影響產品方向、業務規則或安全的問題，由 Claude 列出並和我確認。',
    problem: '動工前先確認需要解決的問題與驗收方式，減少做完才發現方向有落差的重工。',
    evidence: '規劃 FlowERP 的部署時，Claude 先請我確認啟動部署的方式。我選擇手動啟動後，才開始實作。'
  },
  {
    id: 'spec', no: 2, title: '確認改版範圍', lanes: ['claude'], status: 'done',
    how: 'Claude 把需求整理成任務，寫清楚這次要改什麼、哪些功能不在範圍內，以及怎麼驗收。每項任務有自己的 Git 分支和合併申請（PR）。',
    problem: '審查時可以逐項確認修改結果，也能把其他需求留給後續任務。',
    evidence: 'FlowERP 的入庫單列表原本沒有篩選功能。這次改版先加上篩選，讓倉管人員更容易找到要點收的單據。其他版面調整留到後續處理。'
  },
  {
    id: 'architecture', no: 3, title: '架構決策', lanes: ['me', 'claude'], status: 'practice',
    how: 'Claude 提出可行做法和各自的取捨。我決定採用哪一種，並把原因寫進專案文件。',
    problem: '後續維護時，可以查到當初為什麼這樣設計，以及這個做法有哪些限制。',
    evidence: '我決定讓 FlowERP 示範站提供兩種角色的帳號，並每小時重置資料，讓訪客能試用不同權限的操作。'
  },
  {
    id: 'build', no: 4, title: '分工實作', lanes: ['claude', 'codex'], status: 'done',
    how: 'Claude 整理每項任務的修改範圍和驗收條件，再交給 Codex 實作。每項任務有自己的 Git 分支和工作目錄。',
    problem: '同一個專案有多項修改同時進行時，可以各自開發和測試，避免共用檔案時互相覆蓋。'
  },
  {
    id: 'verify', no: 5, title: '測試與技術驗收', lanes: ['ci', 'claude'], status: 'done',
    how: 'CI 依各專案的設定自動執行測試、API 規格或工程規範檢查。Claude 會檢查程式變更、查看桌機與手機畫面，並補跑尚未執行的測試。',
    problem: '交接時能分清楚哪些功能已測過、結果如何，以及哪些還需要確認。',
    evidence: 'FlowERP 改版時，Codex 的執行環境連不上測試資料庫。Claude 在本機補跑，修正 3 個測試問題後，18 項端對端測試全數通過。'
  },
  {
    id: 'release', no: 6, title: '驗收與發布', lanes: ['me', 'ci'], status: 'practice',
    how: '自動檢查通過後，我會實際操作受影響的功能，確認符合需求才合併。部署由我手動啟動，部署後的健康檢查未通過時，腳本會自動換回上一版。',
    problem: '由我確認實際操作符合需求，再決定是否上線。新版本啟動異常時，部署流程能自動換回上一版。',
    evidence: 'FlowERP 的端對端測試通過後，我在桌機上發現登入頁還沿用手機版排版，也直接顯示了示範密碼。我退回修改，確認改成雙欄並移除畫面上的密碼後，才合併並手動部署到示範站。'
  },
  {
    id: 'learn', no: 7, title: '經驗整理與交接', lanes: ['claude', 'codex'], status: 'improving',
    how: 'Claude 和 Codex 把容易再遇到的問題、發生條件和處理方式寫進專案的已知問題文件。若任務還在進行，也會留下目前進度、已執行的測試和下一步。',
    problem: '換人接手、換 AI 工具或開新對話時，可以從專案文件了解進度，減少重查同一個問題。',
    evidence: '共用規範記下兩種曾讓測試跑不起來的情況：本機預覽占用了測試用的連接埠，以及 Codex 的執行環境連不上測試資料庫。下次遇到時，可以先按文件檢查環境，再決定在哪裡補跑。'
  }
];

// 7 → 1：沉澱下來的經驗，回到下一次的需求與派工
export const loopBack = {from: 'learn', to: 'intake', label: '經驗回到下一個任務'};

// 案例步驟以 stage 對應到流程階段，同一階段可有多個步驟；short 是流程圖格子裡的摘錄，完整內容放在 text。
export const caseStudy = {
  toggle: '案例：FlowERP 介面改版',
  lead: '這次改版調整登入頁、補上點收必填提示，並新增入庫單篩選。點選流程圖可查看各階段的做法。',
  empty: '這個案例沒有記錄此階段的步驟。',
  steps: [
    {actor: 'me', stage: 'intake', short: '確認三項操作問題', text: '我確認這次改版要處理的問題：登入頁資訊太密、點收時不易辨認必填欄位，以及入庫單列表缺少篩選。'},
    {actor: 'claude', stage: 'spec', short: '選出優先處理的項目', text: '先選出五項優先處理的問題，再整理修改範圍和驗收條件交給 Codex。'},
    {actor: 'codex', stage: 'build', short: '單元測試通過，端對端測試沒跑', text: '改版登入頁、補上點收必填提示，並加入列表篩選與分頁 API。單元測試通過，端對端測試因執行環境連不上資料庫，留待本機補跑。'},
    {actor: 'claude', stage: 'verify', short: '本機補跑，18 項端對端測試通過', text: '在本機補跑，修正 3 個測試問題，18 項端對端測試通過，附上桌機與手機截圖。'},
    {actor: 'me', stage: 'release', short: '登入頁像手機版，退回修改', text: '我在桌機上操作時，發現登入頁沿用手機版排版，畫面也直接顯示了示範密碼，因此退回修改。'},
    {actor: 'claude', stage: 'release', short: '改成左右兩欄，重跑全部測試', text: '改成左右兩欄、角色可以選取、密碼不再顯示，重跑全部測試。'},
    {actor: 'ci', stage: 'verify', short: 'PR 檢查全部通過', text: 'PR 的測試、映像檔建置和規範檢查全部通過。'},
    {actor: 'me', stage: 'release', short: '合併 PR，手動部署到示範站', text: '合併 PR，手動部署到示範站。'}
  ]
};

export const guardrails = [
  {rule: '由我管理密碼與 Token', when: '設定或更新憑證時', how: '我直接設定 GitHub Secrets 和主機上的憑證。', status: 'practice'},
  {rule: '限制 CI 部署金鑰的權限', when: 'CI 連到主機部署時', how: '主機只允許這把 SSH 金鑰執行指定的部署腳本。', status: 'done'},
  {rule: '記錄實際測試結果', when: '提交 PR 與技術驗收時', how: '在 PR 記錄已執行的測試與結果，並列出尚未執行的項目。Claude 在技術驗收時補跑可執行的檢查，再更新結果。', status: 'practice', method: '流程要求'},
  {rule: '各專案使用共用工程規範', when: '執行 CI 規範檢查時', how: 'CI 檢查專案裡的規範是否和指定版本一致，並提示落後的版本。', status: 'done'},
  {rule: '檢查程式碼中的金鑰與個資', when: '已導入掃描的專案執行 CI 時', how: '透過 Gitleaks 與個資掃描工具檢查。各專案陸續導入。', status: 'improving'},
];

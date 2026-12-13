// 首頁「部署與安全」區塊的資料：三條流程各自一列，防護寫在連線上，細節放在節點說明。
// 只描述做法，不寫網域、IP、帳號或任何金鑰。原本的總覽清單與兩張補充卡片已拆進節點說明（PORTAL-S035）。
export const deployment={
  title:'部署與安全',
  summary:'示範站部署在我自行管理的雲端主機（VPS）。點選圖中的項目，可查看連線防護、部署和備份還原的做法。'
};

// 同一個 id 可出現在不同列（例如 PostgreSQL），點任一處都顯示同一份說明。
export const deploymentNodes={
  visitor:{label:'使用者',sub:['瀏覽器'],details:[
    {label:'連線方式',text:'使用者透過 Cloudflare Tunnel 連線至應用程式。'}
  ]},
  edge:{label:'Cloudflare',sub:['網域、Tunnel、Access'],details:[
    {label:'基礎設施與服務',text:'Cloudflare 提供網域、Tunnel、Access 與流量防護。'},
    {label:'網路與登入防護',text:'網站與 SSH 管理連線皆透過 Cloudflare Tunnel。Cloudflare 限制同一 IP 的大量請求。'}
  ]},
  apps:{label:'示範站應用程式',sub:['FlowERP','PocketPOS','MiniMarket'],details:[
    {label:'部署架構',text:'在 Vultr VPS（Ubuntu 24.04）上以 Docker Compose 部署應用程式與 PostgreSQL；Vultr 提供 VPS。'},
    {label:'資料存放',text:'FlowERP 與 MiniMarket 使用 PostgreSQL；PocketPOS 的帳號存在容器資料卷中的 SQLite，交易只存在訪客自己的瀏覽器。'},
    {label:'登入防護',text:'應用程式依真實使用者 IP 計算登入嘗試次數。'},
    {label:'公開 Demo 每小時重置',text:'訪客操作可能新增、修改或刪除資料，系統每小時會還原成初始資料，讓每位訪客都從一致的狀態開始體驗。重置前會確認執行環境，避免影響正式資料。'}
  ]},
  db:{label:'PostgreSQL',sub:['FlowERP、MiniMarket','僅限內網'],details:[
    {label:'部署架構',text:'資料庫僅允許內部網路存取，不對外開放。'},
    {label:'備份',text:'每日使用 age 加密資料庫備份並存放至 Cloudflare R2。每日備份只涵蓋 PostgreSQL；PocketPOS 的 SQLite 只存示範帳號，每小時重置，不列入備份。'}
  ]},
  admin:{label:'管理連線（SSH）',sub:['Cloudflare Access Email OTP ＋ SSH Key'],details:[
    {label:'網路與登入防護',text:'SSH 管理連線同樣透過 Cloudflare Tunnel，另須通過 Cloudflare Access 的 Email OTP。'},
    {label:'主機安全設定',text:'停用 root 與密碼登入，僅允許 SSH Key 驗證；防火牆不開放外部連入的連接埠，並以 fail2ban 封鎖多次登入失敗的來源；系統安全更新設定為自動安裝。'}
  ]},
  merge:{label:'合併 PR',details:[
    {label:'做法',text:'我實際操作畫面，符合需求才合併，不符合就退回修改。'}
  ]},
  build:{label:'CI 建置容器映像',details:[
    {label:'做法',text:'程式合併後由 CI 自動建置映像。'}
  ]},
  deploy:{label:'我手動啟動部署',details:[
    {label:'做法',text:'部署需由我手動觸發，CI 只能執行指定的部署腳本。'}
  ]},
  health:{label:'部署後檢查',details:[
    {label:'做法',text:'部署腳本會確認新容器是否通過健康檢查。若未通過，就切回上一版，並再次檢查服務狀態。'}
  ]},
  rollback:{label:'自動切回上一版',details:[
    {label:'做法',text:'部署腳本會以先前的版本重新啟動服務，再執行健康檢查。'}
  ]},
  backup:{label:'每日 age 加密備份',details:[
    {label:'備份與復原演練',text:'每日使用 age 加密資料庫備份並存放至 Cloudflare R2。'}
  ]},
  r2:{label:'Cloudflare R2',sub:['30 天內不可刪除'],details:[
    {label:'備份與復原演練',text:'備份儲存使用 Cloudflare R2，設定 30 天內不可刪除。'}
  ]},
  drill:{label:'本機還原演練',details:[
    {label:'備份與復原演練',text:'我實際下載備份、還原至臨時資料庫，並核對各資料表筆數，確認備份可正常還原。'}
  ]}
};

// edges[i] 連接 nodes[i] 與 nodes[i+1]；文字是該段連線的防護，空字串代表只畫箭頭。
export const deploymentRows=[
  {id:'request',label:'訪客連線',nodes:['visitor','edge','apps','db'],edges:['HTTPS／流量限制','Tunnel，主機無對外連接埠','僅限內網'],
    note:{node:'admin',text:'管理連線：SSH 經 Cloudflare Access Email OTP ＋ SSH Key'}},
  {id:'release',label:'版本部署',nodes:['merge','build','deploy','health','rollback'],edges:['','','','失敗']},
  {id:'backup',label:'資料備份',nodes:['db','backup','r2','drill'],edges:['','','']}
];

export const defaultDeploymentNode='apps';

// 首頁「部署與安全」區塊的資料：流程圖負責呈現路徑，卡片負責說明風險與做法。
// 只描述做法，不寫網域、IP、帳號或任何金鑰。
export const deploymentFlowLead='使用者透過 Cloudflare Tunnel 連線至應用程式；資料庫每日加密備份至 R2，並可下載至本機進行還原演練。';
export const deployment={
  title:'線上 Demo 的部署與防護',
  summary:'作品的線上 Demo 部署於自行管理的 VPS，目前已上線 FlowERP，其他專案將沿用相同架構陸續上線。部署、防護與備份皆由我規劃與設定，並已實際演練還原。',
  nodes:[
    {id:'visitor',label:'使用者',sub:'瀏覽器',col:0,row:0},
    {id:'edge',label:'Cloudflare',sub:'HTTPS / 流量防護',col:1,row:0},
    {id:'tunnel',label:'CF Tunnel',sub:'主機主動連線',col:2,row:0},
    {id:'app',label:'應用程式容器',sub:'每小時重置',col:3,row:0},
    {id:'db',label:'PostgreSQL',sub:'僅限內網',col:3,row:1},
    {id:'backup',label:'每日備份',sub:'age 公鑰加密',col:2,row:1},
    {id:'r2',label:'Cloudflare R2',sub:'30 天不可刪',col:1,row:1},
    {id:'drill',label:'還原演練',sub:'在本機進行',col:0,row:1}
  ],
  edges:[
    {from:'visitor',to:'edge',label:'HTTPS 與流量防護'},
    {from:'edge',to:'tunnel',label:'Tunnel 回連主機'},
    {from:'tunnel',to:'app',label:'登入次數限制'},
    {from:'app',to:'db',label:'資料庫限內網'},
    {from:'db',to:'backup',label:'每日加密備份'},
    {from:'backup',to:'r2',label:'異地保存 30 天'},
    {from:'r2',to:'drill',label:'本機還原驗證'}
  ]
};

export const securityLayers=[
  {title:'公開 Demo 每小時重置',text:'訪客操作可能新增、修改或刪除資料，系統每小時會還原成初始資料，讓每位訪客都從一致的狀態開始體驗。重置前會確認執行環境，避免影響正式資料。'},
  {title:'CI 自動建置，部署由人工觸發',text:'程式合併後由 CI 自動建置映像；部署需由我手動觸發，CI 只能執行指定的部署腳本。部署後健康檢查未通過時，會自動換回前一版。'}
];

export const deploymentOverview=[
  {label:'部署架構',text:'在 Vultr VPS（Ubuntu 24.04）上以 Docker Compose 部署應用程式與 PostgreSQL。資料庫僅允許內部網路存取，不對外開放。'},
  {label:'基礎設施與服務',text:'Vultr 提供 VPS；Cloudflare 提供網域、Tunnel、Access 與流量防護；備份儲存使用 Cloudflare R2。'},
  {label:'主機安全設定',text:'停用 root 與密碼登入，僅允許 SSH Key 驗證；防火牆不開放外部連入的連接埠，並以 fail2ban 封鎖多次登入失敗的來源；系統安全更新設定為自動安裝。'},
  {label:'網路與登入防護',text:'網站與 SSH 管理連線皆透過 Cloudflare Tunnel。SSH 另須通過 Cloudflare Access 的 Email OTP；Cloudflare 限制同一 IP 的大量請求，應用程式則依真實使用者 IP 計算登入嘗試次數。'},
  {label:'備份與復原演練',text:'每日使用 age 加密資料庫備份並存放至 Cloudflare R2，設定 30 天內不可刪除。我實際下載備份、還原至臨時資料庫，並核對各資料表筆數，確認備份可正常還原。'}
];

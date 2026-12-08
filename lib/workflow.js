export const workflow = [
  {name:'需求與驗收',command:'define',title:'先知道要解決什麼',description:'從實際使用情境出發，寫下使用者、問題與可觀察的完成條件。以 FlowERP 為例：網路重送入庫請求時，同一筆資料只能入帳一次。'},
  {name:'架構設計',command:'design',title:'讓邊界與取捨說得清楚',description:'先確認資料由誰負責、錯誤怎麼處理，再選擇需要的工具。FlowERP 由後端控管交易與庫存，前端負責操作及顯示結果。'},
  {name:'實作',command:'build',title:'先完成一條完整流程',description:'將需求拆成小範圍實作。AI Agent 協助程式與文件，人負責目標、架構取捨與品質把關；角色分工不等於不同人員已完成審查。'},
  {name:'測試',command:'test',title:'確認正常流程，也驗證失敗情境',description:'檢查重送、多人同時操作與交易回滾等邊界。測試數量不能代替功能成果；只記錄實際執行的指令、版本與結果。'},
  {name:'審查與交付',command:'review',title:'以證據交接，由人工確認',description:'整理修改差異、驗證結果、風險與未完成項目。人工核准後才合併或發布，通過本機測試不代表已正式上線。'},
];

export const workflow = [
  {name:'需求與驗收',command:'define',title:'需求與驗收條件',description:'從實際使用情境出發，寫下使用者、問題與可觀察的完成條件。以 FlowERP 為例：網路重送入庫請求時，同一筆資料只能入帳一次。'},
  {name:'架構設計',command:'design',title:'資料與系統邊界',description:'先確認資料由誰負責、錯誤怎麼處理，再選擇需要的工具。FlowERP 由後端控管交易與庫存，前端負責操作及顯示結果。'},
  {name:'實作',command:'build',title:'功能實作與整合',description:'從規格拆解到程式實作，由我決定架構與整合方式，AI Agent 協助程式、測試及文件。'},
  {name:'測試',command:'test',title:'正常與失敗情境驗證',description:'檢查重送、多人同時操作與交易回滾等邊界，透過單元、整合與瀏覽器測試確認結果。'},
  {name:'審查與交付',command:'review',title:'程式審查與版本交付',description:'整理修改差異、測試結果及已知限制，完成程式審查後再交付版本。'},
];

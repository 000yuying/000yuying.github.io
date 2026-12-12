// 首頁「我與 AI Agent 的分工」：三個階段，文字由本人提供
export const workflow = [
  {title:'需求與架構',role:'共同討論，我做決策',owner:'me',text:'需求、功能方向與取捨由我決定；架構設計和任務拆分則先與 AI 討論，再由我確認。'},
  {title:'實作與技術驗收',role:'AI Agent 負責',owner:'agent',text:'AI Agent 負責撰寫程式，並執行測試、檢查程式差異及實際操作功能，確認實作結果。'},
  {title:'人工驗收與發布',role:'我負責',owner:'me',text:'我根據驗收結果和實際畫面確認功能是否符合需求；符合後才合併與發布，不符合就退回修改。'},
];

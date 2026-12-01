// 基準類・規格の改訂状況に関する注記（採用基準と現行基準で通用するかのみを記載）
const obsoleteSystemManagementH16 = {
  status: "obsolete",
  badge: "旧基準（改訂で変更）",
  beforeNote: "システム管理基準（平成16年）に基づく問題です。令和5年改訂により体系が大きく変更されたため、現行基準ではそのまま通用しません。",
  afterNote: "令和5年改訂「システム管理基準」では、旧来の細目区分が廃止・再整理されています。",
};

const validSystemManagementH16 = {
  status: "valid",
  badge: "現行基準でも通用",
  beforeNote: "システム管理基準（平成16年）に基づく問題ですが、令和5年改訂後の現在でも通用します。",
};

const validSystemManagementH30 = {
  status: "valid",
  badge: "現行基準でも通用",
  beforeNote: "システム管理基準（平成30年）に基づく問題ですが、令和5年改訂後の現在でも通用します。",
};

const validJicpa86 = {
  status: "valid",
  badge: "現行基準でも通用",
  beforeNote: "実務指針第86号（現・保証業務実務指針3402）に基づく問題で、現在でも通用します。",
};

const validInternalControl = {
  status: "valid",
  badge: "現行基準でも通用",
  beforeNote: "財務報告に係る内部統制の評価及び監査の基準に基づく問題で、令和5年改訂後の現在でも通用します。",
};

const validJis27001 = {
  status: "valid",
  badge: "現行基準でも通用",
  beforeNote: "JIS Q 27001:2006に基づく問題ですが、現行規格でも通用します。",
};

const validJis27002 = {
  status: "valid",
  badge: "現行基準でも通用",
  beforeNote: "JIS Q 27002:2014に基づく問題ですが、現行規格でも通用します。",
};

const validJis15001 = {
  status: "valid",
  badge: "現行基準でも通用",
  beforeNote: "JIS Q 15001:2006に基づく問題ですが、現行規格でも通用します。",
};

export const morningStandardNotes = new Map([
  ["2010h/1", obsoleteSystemManagementH16],
  ["2010h/7", obsoleteSystemManagementH16],
  ["2012h/6", obsoleteSystemManagementH16],
  ["2014h/2", obsoleteSystemManagementH16],
  ["2011s/9", validSystemManagementH16],
  ["2013h/7", validSystemManagementH16],
  ["2018h/6", validSystemManagementH16],
  ["2010h/23", validSystemManagementH16],
  ["2012h/21", validSystemManagementH16],
  ["2015h/20", validSystemManagementH16],
  ["2019h/1", validSystemManagementH30],
  ["2021a/1", validSystemManagementH30],
  ["2019h/3", validSystemManagementH30],
  ["2022a/8", validSystemManagementH30],
  ["2019h/5", validSystemManagementH30],
  ["2021a/3", validSystemManagementH30],
  ["2013h/5", validJicpa86],
  ["2014h/9", validJicpa86],
  ["2016h/6", validJicpa86],
  ["2019h/4", validJicpa86],
  ["2010h/13", validInternalControl],
  ["2019h/8", validInternalControl],
  ["2022a/9", validInternalControl],
  ["2024a/6", validInternalControl],
  ["2011s/10", validInternalControl],
  ["2014h/10", validInternalControl],
  ["2016h/9", validInternalControl],
  ["2020o/10", validInternalControl],
  ["2010h/3", validJis27001],
  ["2012h/4", validJis27001],
  ["2022a/7", validJis27002],
  ["2011s/7", validJis15001],
  ["2014h/8", validJis15001],
  ["2017h/19", validJis15001],
]);

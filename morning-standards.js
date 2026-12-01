// 基準類・規格の改訂状況に関する注記（解く前の注意表示・解答後の補足）
const obsoleteSystemManagementTest = {
  status: "obsolete",
  badge: "旧基準（改訂で変更）",
  beforeNote: "旧「システム管理基準（平成16年）」の細目に基づく問題です。令和5年改訂で体系が大きく変更されたため、現行基準ではそのまま通用しません。",
  afterNote: "令和5年改訂「システム管理基準」では、旧来の開発工程別（総合テスト等）の細目ではなく、ITガバナンス・マネジメントの観点からテスト・検証・リリース管理の統制目標が整理されています。",
};

const obsoleteSystemManagementOps = {
  status: "obsolete",
  badge: "旧基準（改訂で変更）",
  beforeNote: "旧「システム管理基準（平成16年）」の細目区分を問う問題です。令和5年改訂で体系が大きく変更されたため、現行基準ではそのまま通用しません。",
  afterNote: "令和5年改訂「システム管理基準」では、旧版の「運用業務におけるソフトウェア管理」という区分自体は廃止され、構成管理・変更管理・ソフトウェアライセンス管理等のコントロールとして再整理されています。",
};

const validSystemManagementPurpose = {
  status: "valid",
  badge: "現行基準でも通用",
  beforeNote: "基準の年度表記は旧版ですが、システム管理基準の本質的な目的は改訂後（令和5年版）の現在でも通用します。",
};

const validSystemManagementDesc = {
  status: "valid",
  badge: "現行基準でも通用",
  beforeNote: "基準の改訂後も、システム管理基準の基本的な位置づけは現在でも通用します。",
};

const validSystemManagementEdm = {
  status: "valid",
  badge: "現行基準でも通用",
  beforeNote: "平成30年版の表記ですが、EDMモデルの考え方は改訂後（令和5年版）の現在でも通用します。",
};

const validSystemManagementPrinciples = {
  status: "valid",
  badge: "現行基準でも通用",
  beforeNote: "平成30年版の表記ですが、ITガバナンスの6原則は改訂後（令和5年版）の現在でも通用します。",
};

const validSystemManagementAgile = {
  status: "valid",
  badge: "現行基準でも通用",
  beforeNote: "平成30年版の表記ですが、アジャイル開発における留意事項の考え方は改訂後（令和5年版）の現在でも通用します。",
};

const validJicpa86 = {
  status: "valid",
  badge: "現行基準でも通用",
  beforeNote: "「実務指針第86号」は現在「保証業務実務指針3402」へ移行していますが、問題の内容・枠組みは現在でも通用します。",
};

const validInternalControl = {
  status: "valid",
  badge: "現行基準でも通用",
  beforeNote: "基準の年度表記が異なりますが、令和5年改訂後の現在でもそのまま通用する問題です。",
};

const validJis27001 = {
  status: "valid",
  badge: "現行基準でも通用",
  beforeNote: "旧規格（JIS Q 27001:2006）の表記ですが、物理的セキュリティ対策の監査手続として現在でも通用します。",
};

const validJis27002 = {
  status: "valid",
  badge: "現行基準でも通用",
  beforeNote: "旧規格（JIS Q 27002:2014）の表記ですが、現行規格（8.34 監査テスト中の情報システムの保護）でも同様の管理策が規定されており現在でも通用します。",
};

const validJis15001 = {
  status: "valid",
  badge: "現行基準でも通用",
  beforeNote: "旧規格（JIS Q 15001:2006）の表記ですが、個人情報取得時の基本原則は現在でも通用します。",
};

export const morningStandardNotes = new Map([
  ["2010h/1", obsoleteSystemManagementTest],
  ["2010h/7", obsoleteSystemManagementOps],
  ["2012h/6", obsoleteSystemManagementOps],
  ["2014h/2", obsoleteSystemManagementOps],
  ["2011s/9", validSystemManagementPurpose],
  ["2013h/7", validSystemManagementPurpose],
  ["2018h/6", validSystemManagementPurpose],
  ["2010h/23", validSystemManagementDesc],
  ["2012h/21", validSystemManagementDesc],
  ["2015h/20", validSystemManagementDesc],
  ["2019h/1", validSystemManagementEdm],
  ["2021a/1", validSystemManagementEdm],
  ["2019h/3", validSystemManagementPrinciples],
  ["2022a/8", validSystemManagementPrinciples],
  ["2019h/5", validSystemManagementAgile],
  ["2021a/3", validSystemManagementAgile],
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

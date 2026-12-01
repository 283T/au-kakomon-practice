export const field = (id, label, max, min) => ({ id, label, max, min });
export const group = (label, ...fields) => ({ label, fields });
export const numbered = (number, max) => group(`設問${number}`, field(String(number), `設問${number}の解答`, max));
export const essay = minimumA => [
  group("業務概要",
    { ...field("department", "所属部門"), short: true },
    { ...field("work", "担当した業務の名称"), short: true },
    field("overview", "対象システム・業務と自分の役割")),
  group("論述本文",
    { ...field("a", "設問ア", 800, minimumA), rows: 8 },
    field("i", "設問イ", 1400, 700),
    field("u", "設問ウ", 1400, 700)),
];

export const scanPages = (...numbers) => numbers.map(number => [number, 1725]);
export const question = (title, pages, groups, answerPage = 1, commentPage = 1) => ({ title, pages, groups, answerPage, commentPage });
export const numberedFields = (...limits) => limits.map((limit, index) => numbered(index + 1, limit));

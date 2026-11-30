import { pageHeights } from "./paper-images.js";
export { morning } from "./paper-images.js";

export const year = "令和7年度 秋期";
const names = { am2: "午前Ⅱ", pm1: "午後Ⅰ", pm2: "午後Ⅱ" };
const base = "https://www.ipa.go.jp/shiken/mondai-kaiotu/nl10bi0000009lh8-att/2025r07a_au_";

export function official(section, type, page) {
  return `${base}${section}_${type}.pdf${page ? `#page=${page}` : ""}`;
}

export function sourceLabel(section, number) {
  return `出典：${year} システム監査技術者試験 ${names[section]} 問${number}`;
}

const field = (id, label, max, min) => ({ id, label, max, min });
const group = (label, ...fields) => ({ label, fields });
const numbered = (number, max) => group(`設問${number}`, field(String(number), `設問${number}の解答`, max));
const pages = (section, ...numbers) => numbers.map(number => [number, pageHeights[section][number]]);
const essay = [
  group("業務概要",
    { ...field("department", "所属部門"), short: true },
    { ...field("work", "担当した業務の名称"), short: true },
    field("overview", "対象システム・業務と自分の役割")),
  group("論述本文",
    field("a", "設問ア", 800, 400),
    field("i", "設問イ", 1400, 700),
    field("u", "設問ウ", 1400, 700)),
];

export const papers = {
  pm1: [
    {
      title: "オープンAPI態勢の監査",
      pages: pages("pm1", 2, 3, 4, 5),
      answerPage: 1,
      commentPage: 1,
      groups: [
        numbered(1, 30),
        group("設問2", field("2-i", "設問2 (i)", 30), field("2-ii-1", "設問2 (ii) ①", 30), field("2-ii-2", "設問2 (ii) ②", 30)),
        numbered(3, 45),
        numbered(4, 50),
      ],
    },
    {
      title: "クラウドサービスを利用したシステムの監査",
      pages: pages("pm1", 6, 7, 8, 9),
      answerPage: 1,
      commentPage: 1,
      groups: [
        group("設問1", field("1-1", "設問1 ①", 40), field("1-2", "設問1 ②", 40)),
        numbered(2, 35),
        numbered(3, 30),
        numbered(4, 45),
        numbered(5, 35),
      ],
    },
    {
      title: "IT投資計画の監査",
      pages: pages("pm1", 10, 11, 12, 13),
      answerPage: 2,
      commentPage: 1,
      groups: [numbered(1, 45), numbered(2, 50), numbered(3, 35), numbered(4, 40), numbered(5, 35)],
    },
  ],
  pm2: [
    {
      title: "情報システム導入の決定過程におけるリスク評価に関する監査",
      pages: pages("pm2", 4),
      answerPage: 1,
      commentPage: 1,
      groups: essay,
    },
    {
      title: "災害を想定した情報システムの業務継続計画の監査",
      pages: pages("pm2", 6),
      answerPage: 1,
      commentPage: 1,
      groups: essay,
    },
  ],
};

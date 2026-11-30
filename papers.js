import { field, group, numbered, essay } from "./paper-fields.js";
import { morning, pageHeights } from "./paper-images.js";
import { morning2024, papers2024 } from "./papers-2024.js";
import { morning2023, papers2023 } from "./papers-2023.js";

const pages = (section, ...numbers) => numbers.map(number => [number, pageHeights[section][number]]);

const papers = {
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
      groups: essay(400),
    },
    {
      title: "災害を想定した情報システムの業務継続計画の監査",
      pages: pages("pm2", 6),
      answerPage: 1,
      commentPage: 1,
      groups: essay(400),
    },
  ],
};

export const defaultEdition = "2025a";
const ipaArchive = "https://www.ipa.go.jp/shiken/mondai-kaiotu/";

export const editions = [
  { id: defaultEdition, label: "令和7年度 秋期", archive: "2025r07", pdfFolder: "nl10bi0000009lh8-att", assets: "assets", overviewPage: 3, morning, papers },
  { id: "2024a", label: "令和6年度 秋期", archive: "2024r06", pdfFolder: "m42obm000000afqx-att", assets: "assets/2024a", overviewPage: 3, morning: morning2024, papers: papers2024 },
  { id: "2023a", label: "令和5年度 秋期", archive: "2023r05", pdfFolder: "ps6vr70000010d6y-att", assets: "assets/2023a", overviewPage: 2, morning: morning2023, papers: papers2023 },
].map(item => ({
  ...item,
  archiveUrl: ipaArchive + item.archive + ".html",
  pdfBase: ipaArchive + item.pdfFolder + "/" + item.archive + "a_au_",
}));

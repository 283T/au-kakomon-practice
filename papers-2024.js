import { field, group, numbered, essay, scanPages } from "./paper-fields.js";

export const morning2024 = [
  { number: 1, answer: 1, width: 1207, height: 389 },
  { number: 2, answer: 0, width: 1207, height: 388 },
  { number: 3, answer: 1, width: 1207, height: 613 },
  { number: 4, answer: 1, width: 1207, height: 662 },
  { number: 5, answer: 3, width: 1207, height: 495 },
  { number: 6, answer: 0, width: 1207, height: 610 },
  { number: 7, answer: 1, width: 1207, height: 611 },
  { number: 8, answer: 2, width: 1207, height: 497 },
  { number: 9, answer: 2, width: 1207, height: 552 },
  { number: 10, answer: 1, width: 1207, height: 273 },
  { number: 11, answer: 1, width: 1207, height: 613 },
  { number: 12, answer: 3, width: 1207, height: 725 },
  { number: 13, answer: 1, width: 1207, height: 440 },
  { number: 14, answer: 2, width: 1207, height: 332 },
  { number: 15, answer: 2, width: 1207, height: 725 },
  { number: 16, answer: 3, width: 1207, height: 554 },
  { number: 17, answer: 2, width: 1207, height: 333 },
  { number: 18, answer: 1, width: 1207, height: 668 },
  { number: 19, answer: 0, width: 1207, height: 553 },
  { number: 20, answer: 0, width: 1207, height: 334 },
  { number: 21, answer: 3, width: 1207, height: 939 },
  { number: 22, answer: 3, width: 1207, height: 217 },
  { number: 23, answer: 1, width: 1207, height: 613 },
  { number: 24, answer: 2, width: 1207, height: 611 },
  { number: 25, answer: 1, width: 1207, height: 552 },
];

export const papers2024 = {
  pm1: [
    {
      title: "DevOpsを適用したシステム開発・運用の監査",
      pages: scanPages(2, 3, 4, 5),
      answerPage: 1,
      commentPage: 1,
      groups: [
        group("設問1", field("1-i", "設問1 (i)", 15), field("1-ii", "設問1 (ii)", 40), field("1-iii", "設問1 (iii)", 45)),
        numbered(2, 30),
        numbered(3, 30),
        numbered(4, 45),
      ],
    },
    {
      title: "システム監査報告書の作成",
      pages: scanPages(6, 7, 8, 9),
      answerPage: 1,
      commentPage: 1,
      groups: [numbered(1, 35), numbered(2, 50), numbered(3, 50), numbered(4, 25), numbered(5, 45)],
    },
    {
      title: "ITサービス管理システムの監査",
      pages: scanPages(10, 11, 12, 13),
      answerPage: 2,
      commentPage: 1,
      groups: [numbered(1, 45), numbered(2, 45), numbered(3, 25), numbered(4, 25), numbered(5, 35), numbered(6, 45)],
    },
  ],
  pm2: [
    {
      title: "IT投資のガバナンスに関する監査",
      pages: scanPages(4),
      answerPage: 1,
      commentPage: 1,
      groups: essay(),
    },
    {
      title: "情報システムの外部サービスを活用した運用プロセスの監査",
      pages: scanPages(6),
      answerPage: 1,
      commentPage: 1,
      groups: essay(),
    },
  ],
};

import { field, group, numbered, essay, scanPages } from "./paper-fields.js";

export const morning2023 = [
  { number: 1, answer: 3, width: 1207, height: 668 },
  { number: 2, answer: 1, width: 1207, height: 555 },
  { number: 3, answer: 3, width: 1207, height: 440 },
  { number: 4, answer: 0, width: 1207, height: 607 },
  { number: 5, answer: 3, width: 1207, height: 556 },
  { number: 6, answer: 3, width: 1207, height: 611 },
  { number: 7, answer: 3, width: 1207, height: 606 },
  { number: 8, answer: 0, width: 1207, height: 553 },
  { number: 9, answer: 2, width: 1207, height: 445 },
  { number: 10, answer: 3, width: 1207, height: 331 },
  { number: 11, answer: 0, width: 1207, height: 274 },
  { number: 12, answer: 2, width: 1207, height: 656 },
  { number: 13, answer: 3, width: 1207, height: 555 },
  { number: 14, answer: 3, width: 1207, height: 726 },
  { number: 15, answer: 1, width: 1207, height: 778 },
  { number: 16, answer: 0, width: 1207, height: 276 },
  { number: 17, answer: 2, width: 1207, height: 443 },
  { number: 18, answer: 1, width: 1207, height: 443 },
  { number: 19, answer: 1, width: 1207, height: 451 },
  { number: 20, answer: 0, width: 1207, height: 556 },
  { number: 21, answer: 2, width: 1207, height: 1076 },
  { number: 22, answer: 3, width: 1207, height: 279 },
  { number: 23, answer: 3, width: 1207, height: 858 },
  { number: 24, answer: 1, width: 1207, height: 645 },
  { number: 25, answer: 2, width: 1207, height: 1413 },
];

export const papers2023 = {
  pm1: [
    {
      title: "クレジットカード情報保護の監査",
      pages: scanPages(3, 4, 5, 6, 7),
      answerPage: 1,
      commentPage: 1,
      groups: [
        numbered(1, 35),
        group("設問2", field("2-i", "設問2 (i)", 10), field("2-ii", "設問2 (ii)", 50)),
        numbered(3, 50),
        numbered(4, 50),
      ],
    },
    {
      title: "ローコード／ノーコード開発ツールを利用したシステム開発の監査",
      pages: scanPages(8, 9, 10, 11),
      answerPage: 1,
      commentPage: 1,
      groups: [numbered(1, 35), numbered(2), numbered(3, 25), numbered(4, 35), numbered(5, 45), numbered(6, 30)],
    },
    {
      title: "人材管理システムの監査",
      pages: scanPages(12, 13, 14, 15),
      answerPage: 2,
      commentPage: 1,
      groups: [numbered(1, 35), numbered(2, 35), numbered(3, 35), numbered(4, 40), numbered(5, 40), numbered(6, 30)],
    },
  ],
  pm2: [
    {
      title: "データ利活用基盤の構築に関するシステム監査",
      pages: scanPages(3),
      answerPage: 1,
      commentPage: 1,
      groups: essay(),
    },
    {
      title: "サイバーセキュリティ管理態勢に関するシステム監査",
      pages: scanPages(4),
      answerPage: 1,
      commentPage: 1,
      groups: essay(),
    },
  ],
};

import { field, group, numbered, essay, scanPages, question, numberedFields } from "./paper-fields.js?v=2";

export const morning2019 = [
  { number: 1, answer: 0, width: 1207, height: 278 },
  { number: 2, answer: 1, width: 1207, height: 723 },
  { number: 3, answer: 3, width: 1207, height: 446 },
  { number: 4, answer: 2, width: 1207, height: 632 },
  { number: 5, answer: 3, width: 1207, height: 608 },
  { number: 6, answer: 0, width: 1207, height: 611 },
  { number: 7, answer: 0, width: 1207, height: 554 },
  { number: 8, answer: 0, width: 1207, height: 610 },
  { number: 9, answer: 1, width: 1207, height: 330 },
  { number: 10, answer: 1, width: 1207, height: 673 },
  { number: 11, answer: 2, width: 1207, height: 390 },
  { number: 12, answer: 0, width: 1207, height: 498 },
  { number: 13, answer: 1, width: 1207, height: 443 },
  { number: 14, answer: 2, width: 1207, height: 332 },
  { number: 15, answer: 2, width: 1207, height: 668 },
  { number: 16, answer: 1, width: 1207, height: 552 },
  { number: 17, answer: 2, width: 1207, height: 498 },
  { number: 18, answer: 2, width: 1207, height: 385 },
  { number: 19, answer: 1, width: 1207, height: 274 },
  { number: 20, answer: 3, width: 1207, height: 610 },
  { number: 21, answer: 3, width: 1207, height: 610 },
  { number: 22, answer: 0, width: 1207, height: 611 },
  { number: 23, answer: 1, width: 1207, height: 555 },
  { number: 24, answer: 3, width: 1207, height: 443 },
  { number: 25, answer: 3, width: 1207, height: 612 },
];

export const morning2018 = [
  { number: 1, answer: 1, width: 1207, height: 389 },
  { number: 2, answer: 1, width: 1207, height: 666 },
  { number: 3, answer: 0, width: 1207, height: 442 },
  { number: 4, answer: 1, width: 1207, height: 665 },
  { number: 5, answer: 1, width: 1207, height: 275 },
  { number: 6, answer: 1, width: 1207, height: 554 },
  { number: 7, answer: 3, width: 1207, height: 499 },
  { number: 8, answer: 1, width: 1207, height: 609 },
  { number: 9, answer: 2, width: 1207, height: 443 },
  { number: 10, answer: 1, width: 1207, height: 445 },
  { number: 11, answer: 3, width: 1207, height: 610 },
  { number: 12, answer: 2, width: 1207, height: 608 },
  { number: 13, answer: 2, width: 1207, height: 386 },
  { number: 14, answer: 0, width: 1207, height: 611 },
  { number: 15, answer: 3, width: 1207, height: 387 },
  { number: 16, answer: 3, width: 1207, height: 277 },
  { number: 17, answer: 3, width: 1207, height: 610 },
  { number: 18, answer: 0, width: 1207, height: 610 },
  { number: 19, answer: 1, width: 1207, height: 498 },
  { number: 20, answer: 3, width: 1207, height: 610 },
  { number: 21, answer: 3, width: 1207, height: 665 },
  { number: 22, answer: 0, width: 1207, height: 553 },
  { number: 23, answer: 3, width: 1207, height: 500 },
  { number: 24, answer: 3, width: 1207, height: 553 },
  { number: 25, answer: 3, width: 1207, height: 609 },
];

export const morning2017 = [
  { number: 1, answer: 0, width: 1207, height: 500 },
  { number: 2, answer: 1, width: 1207, height: 554 },
  { number: 3, answer: 0, width: 1207, height: 561 },
  { number: 4, answer: 1, width: 1207, height: 727 },
  { number: 5, answer: 1, width: 1207, height: 612 },
  { number: 6, answer: 1, width: 1207, height: 387 },
  { number: 7, answer: 1, width: 1207, height: 385 },
  { number: 8, answer: 0, width: 1207, height: 335 },
  { number: 9, answer: 0, width: 1207, height: 555 },
  { number: 10, answer: 1, width: 1207, height: 555 },
  { number: 11, answer: 2, width: 1207, height: 555 },
  { number: 12, answer: 1, width: 1207, height: 555 },
  { number: 13, answer: 3, width: 1207, height: 391 },
  { number: 14, answer: 2, width: 1207, height: 502 },
  { number: 15, answer: 2, width: 1207, height: 334 },
  { number: 16, answer: 0, width: 1207, height: 278 },
  { number: 17, answer: 1, width: 1207, height: 970 },
  { number: 18, answer: 1, width: 1207, height: 221 },
  { number: 19, answer: 1, width: 1207, height: 612 },
  { number: 20, answer: 1, width: 1207, height: 385 },
  { number: 21, answer: 3, width: 1207, height: 387 },
  { number: 22, answer: 0, width: 1207, height: 723 },
  { number: 23, answer: 0, width: 1207, height: 1078 },
  { number: 24, answer: 0, width: 1207, height: 556 },
  { number: 25, answer: 0, width: 1207, height: 332 },
];

export const papers2019 = {
  pm1: [
    question("RPAシステムの監査", scanPages(2, 3, 4, 5), numberedFields(40, 45, 45, 45, 40)),
    question("システムの開発計画の監査", scanPages(6, 7, 8, 9), numberedFields(50, 40, 45, 35, 45)),
    question("基幹システムのオープン化の監査", scanPages(10, 11, 12, 13), numberedFields(40, 45, 50, 45, 40), 2),
  ],
  pm2: [
    question("IoTシステムの企画段階における監査", scanPages(3), essay()),
    question("情報セキュリティ関連規程の見直しに関するシステム監査", scanPages(4), essay()),
  ],
};

export const papers2018 = {
  pm1: [
    question("システムの投資対効果の検証制度を対象とした監査", scanPages(2, 3, 4, 5), [
      numbered(1, 40),
      group("設問2", field("2-i", "設問2 (i)", 15), field("2-ii", "設問2 (ii)", 45)),
      numbered(3, 30),
      numbered(4, 40),
      numbered(5, 30),
    ]),
    question("データ分析システムの監査", scanPages(6, 7, 8, 9), numberedFields(45, 45, 40, 50, 40)),
    question("販売管理システムの監査", scanPages(10, 11, 12, 13), [
      group("設問1", field("1-a", "設問1 a", 30)),
      group("設問2", field("2-b", "設問2 (1) b", 10), field("2-c", "設問2 (1) c", 10), field("2-d", "設問2 (2) d", 40)),
      group("設問3", field("3-e", "設問3 e", 40), field("3-f", "設問3 f", 40)),
      group("設問4", field("4-g", "設問4 g", 45)),
    ], 2),
  ],
  pm2: [
    question("アジャイル型開発に関するシステム監査", scanPages(3), essay()),
    question("リスク評価の結果を利用したシステム監査計画の策定", scanPages(4), essay()),
  ],
};

export const papers2017 = {
  pm1: [
    question("在庫管理システム統合計画の監査", scanPages(2, 3, 4, 5, 6), numberedFields(50, 40, 40, 45, 45)),
    question("システム開発における品質管理の適切性の監査", scanPages(7, 8, 9, 10), [
      numbered(1, 50),
      numbered(2, 40),
      group("設問3", field("3-1", "設問3 (1)", 40), field("3-2", "設問3 (2)", 45)),
      numbered(4, 45),
    ]),
    question("制御ネットワーク及び制御システムの監査", scanPages(11, 12, 13, 14), [
      numbered(1, 40),
      numbered(2, 50),
      group("設問3", field("3-1-1", "設問3 (1) ①", 20), field("3-1-2", "設問3 (1) ②", 20), field("3-2", "設問3 (2)", 20)),
      numbered(4, 50),
    ], 2),
  ],
  pm2: [
    question("情報システムに関する内部不正対策の監査", scanPages(3), essay()),
    question("情報システムの運用段階における情報セキュリティに関する監査", scanPages(4), essay()),
  ],
};

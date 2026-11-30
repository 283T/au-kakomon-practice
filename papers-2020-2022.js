import { field, group, numbered, essay, scanPages } from "./paper-fields.js";

const question = (title, pages, groups, answerPage = 1) => ({ title, pages, groups, answerPage, commentPage: 1 });
const numberedFields = (...limits) => limits.map((limit, index) => numbered(index + 1, limit));

export const morning2022 = [
  { number: 1, answer: 0, width: 1207, height: 390 },
  { number: 2, answer: 3, width: 1207, height: 501 },
  { number: 3, answer: 2, width: 1207, height: 614 },
  { number: 4, answer: 2, width: 1207, height: 599 },
  { number: 5, answer: 0, width: 1207, height: 444 },
  { number: 6, answer: 3, width: 1207, height: 611 },
  { number: 7, answer: 3, width: 1207, height: 663 },
  { number: 8, answer: 3, width: 1207, height: 442 },
  { number: 9, answer: 0, width: 1207, height: 613 },
  { number: 10, answer: 1, width: 1207, height: 559 },
  { number: 11, answer: 0, width: 1207, height: 334 },
  { number: 12, answer: 3, width: 1207, height: 613 },
  { number: 13, answer: 2, width: 1207, height: 1301 },
  { number: 14, answer: 2, width: 1207, height: 288 },
  { number: 15, answer: 2, width: 1207, height: 334 },
  { number: 16, answer: 0, width: 1207, height: 552 },
  { number: 17, answer: 0, width: 1207, height: 332 },
  { number: 18, answer: 1, width: 1207, height: 241 },
  { number: 19, answer: 3, width: 1207, height: 613 },
  { number: 20, answer: 3, width: 1207, height: 664 },
  { number: 21, answer: 3, width: 1207, height: 612 },
  { number: 22, answer: 3, width: 1207, height: 332 },
  { number: 23, answer: 0, width: 1207, height: 1115 },
  { number: 24, answer: 0, width: 1207, height: 226 },
  { number: 25, answer: 1, width: 1207, height: 335 },
];

export const morning2021 = [
  { number: 1, answer: 0, width: 1207, height: 281 },
  { number: 2, answer: 3, width: 1207, height: 396 },
  { number: 3, answer: 3, width: 1207, height: 620 },
  { number: 4, answer: 1, width: 1207, height: 332 },
  { number: 5, answer: 1, width: 1207, height: 723 },
  { number: 6, answer: 3, width: 1207, height: 553 },
  { number: 7, answer: 2, width: 1207, height: 633 },
  { number: 8, answer: 3, width: 1207, height: 607 },
  { number: 9, answer: 2, width: 1207, height: 608 },
  { number: 10, answer: 0, width: 1207, height: 554 },
  { number: 11, answer: 2, width: 1207, height: 610 },
  { number: 12, answer: 2, width: 1207, height: 609 },
  { number: 13, answer: 0, width: 1207, height: 663 },
  { number: 14, answer: 2, width: 1207, height: 501 },
  { number: 15, answer: 1, width: 1207, height: 721 },
  { number: 16, answer: 1, width: 1207, height: 626 },
  { number: 17, answer: 2, width: 1207, height: 274 },
  { number: 18, answer: 1, width: 1207, height: 219 },
  { number: 19, answer: 1, width: 1207, height: 780 },
  { number: 20, answer: 3, width: 1207, height: 610 },
  { number: 21, answer: 0, width: 1207, height: 443 },
  { number: 22, answer: 2, width: 1207, height: 553 },
  { number: 23, answer: 1, width: 1207, height: 332 },
  { number: 24, answer: 1, width: 1207, height: 553 },
  { number: 25, answer: 1, width: 1207, height: 498 },
];

export const morning2020 = [
  { number: 1, answer: 1, width: 1207, height: 664 },
  { number: 2, answer: 2, width: 1207, height: 610 },
  { number: 3, answer: 3, width: 1207, height: 498 },
  { number: 4, answer: 3, width: 1207, height: 442 },
  { number: 5, answer: 3, width: 1207, height: 553 },
  { number: 6, answer: 0, width: 1207, height: 388 },
  { number: 7, answer: 3, width: 1207, height: 616 },
  { number: 8, answer: 1, width: 1207, height: 394 },
  { number: 9, answer: 0, width: 1207, height: 551 },
  { number: 10, answer: 3, width: 1207, height: 386 },
  { number: 11, answer: 0, width: 1207, height: 330 },
  { number: 12, answer: 1, width: 1207, height: 556 },
  { number: 13, answer: 3, width: 1207, height: 776 },
  { number: 14, answer: 1, width: 1207, height: 498 },
  { number: 15, answer: 0, width: 1207, height: 609 },
  { number: 16, answer: 2, width: 1207, height: 277 },
  { number: 17, answer: 0, width: 1207, height: 330 },
  { number: 18, answer: 3, width: 1207, height: 222 },
  { number: 19, answer: 2, width: 1207, height: 443 },
  { number: 20, answer: 1, width: 1207, height: 776 },
  { number: 21, answer: 1, width: 1207, height: 553 },
  { number: 22, answer: 3, width: 1207, height: 607 },
  { number: 23, answer: 3, width: 1207, height: 607 },
  { number: 24, answer: 1, width: 1207, height: 607 },
  { number: 25, answer: 3, width: 1207, height: 275 },
];

export const papers2022 = {
  pm1: [
    question("個人情報保護の監査", scanPages(2, 3, 4, 5, 6), [
      group("設問1", field("1-i", "設問1 (i)", 35), field("1-ii", "設問1 (ii)", 20)),
      group("設問2", field("2-evidence", "設問2 監査証拠", 15), field("2-check", "設問2 確認事項", 20)),
      group("設問3", field("3-1", "設問3 ①"), field("3-2", "設問3 ②")),
      group("設問4", field("4-i", "設問4 (i)", 45), field("4-ii", "設問4 (ii)", 45)),
    ]),
    question("ワークフローに関わるシステムの監査", scanPages(7, 8, 9, 10), [
      numbered(1, 40),
      group("設問2", field("2-5", "設問2 項番5", 25), field("2-6", "設問2 項番6", 25)),
      numbered(3, 40),
      numbered(4, 40),
      numbered(5, 40),
    ]),
    question("システム運用業務の監査", scanPages(11, 12, 13, 14), [
      numbered(1, 40),
      group("設問2", field("2-i", "設問2 (i)", 40),
        field("2-ii-data", "設問2 (ii) 抽出すべきデータ", 10),
        field("2-ii-check", "設問2 (ii) 確認すべき内容", 30)),
      numbered(3, 40),
      numbered(4, 40),
    ], 2),
  ],
  pm2: [
    question("情報システムの個別監査計画と監査手続", scanPages(3), essay()),
    question("システム障害管理態勢に関する監査", scanPages(4), essay()),
  ],
};

export const papers2021 = {
  pm1: [
    question("チャットボット開発の企画段階における監査", scanPages(2, 3, 4, 5), [
      numbered(1, 50),
      group("設問2", field("2-i", "設問2 イ", 45), field("2-u", "設問2 ウ", 45)),
      numbered(3, 30),
      numbered(4, 40),
    ]),
    question("システム再構築プロジェクトの企画段階の監査", scanPages(6, 7, 8, 9), [
      numbered(1, 50),
      numbered(2, 40),
      group("設問3", field("3-i", "設問3 (i)", 40), field("3-ii", "設問3 (ii)", 40)),
      numbered(4, 35),
    ]),
    question("結合テストの監査", scanPages(10, 11, 12, 13), numberedFields(30, 50, 35, 50, 45), 2),
  ],
  pm2: [
    question("RPAツールを利用した業務処理の自動化に関する監査", scanPages(3), essay()),
    question("他の監査や評価として実施された手続とその結果を利用したシステム監査の計画", scanPages(4), essay()),
  ],
};

export const papers2020 = {
  pm1: [
    question("デジタルトランスフォーメーション推進プロジェクトの監査", scanPages(2, 3, 4, 5), numberedFields(40, 45, 45, 35, 45)),
    question("システム監査計画", scanPages(6, 7, 8, 9), [
      numbered(1, 30),
      group("設問2", field("2-i", "設問2 (i)", 40), field("2-ii", "設問2 (ii)", 40)),
      numbered(3, 40),
      numbered(4, 35),
      numbered(5, 35),
    ]),
    question("システムの有効性の監査", scanPages(10, 11, 12, 13), [
      numbered(1, 50),
      numbered(2, 40),
      group("設問3", field("3-1", "設問3 ①", 25), field("3-2", "設問3 ②", 25)),
      numbered(4, 35),
      numbered(5, 35),
    ], 2),
  ],
  pm2: [
    question("AI技術を利用したシステムの企画・開発に関する監査", scanPages(3), essay()),
    question("IT組織の役割・責任に関するシステム監査", scanPages(4), essay()),
  ],
};

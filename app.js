import { syncProgress } from "./progress-sync.js?v=2";
import { firebaseConfig } from "./firebase-config.js";
import { defaultEdition, editions } from "./papers.js?v=4";
import { repeatedMorningQuestions } from "./morning-repeats.js";
import { morningStandardNotes } from "./morning-standards.js";
import { pm1References } from "./pm1-review.js?v=5";

import { problemToolbar, problemPages, bindProblem, bindDivider, calculatorMarkup, bindCalculator, bindFloatingPanel } from "./cbt-tools.js?v=2";

const cbtGuide = "https://cbt-s.com/examinee/files/examination/17907371381.pdf";
const app = document.querySelector("#app");
const dialog = document.querySelector("#confirm-dialog");
const letters = ["ア", "イ", "ウ", "エ"];
const editionById = new Map(editions.map(item => [item.id, item]));
let edition = editionById.get(defaultEdition);
const sectionNames = { am2: "午前Ⅱ", pm1: "午後Ⅰ", pm2: "午後Ⅱ" };
const subtitles = { am2: "科目A-2", pm1: "科目B-1", pm2: "科目B-2" };
const morningCatalog = editions.flatMap(item => item.morning.map(question => ({ item, question })))
  .filter(({ item, question }) => {
    const matches = repeatedMorningQuestions.get(`${item.id}/${question.number}`);
    return !matches || matches.at(-1) === `${item.id}/${question.number}`;
  })
  .map(entry => ({
    ...entry,
    count: repeatedMorningQuestions.get(`${entry.item.id}/${entry.question.number}`)?.length ?? 1,
  }))
  .sort((a, b) => b.count - a.count);
const frequentNumbers = morningCatalog.flatMap(({ count }, index) => count >= 2 ? [index + 1] : []);
const memory = new Map();
const graphemes = new Intl.Segmenter("ja", { granularity: "grapheme" });
let screenCleanup = () => {};
let storageFailed = false;

function load(section, editionId = edition.id) {
  const key = `au-practice:${editionId}:${section}`;
  if (memory.has(key)) return memory.get(key);
  try {
    const value = JSON.parse(localStorage.getItem(key));
    if (value) memory.set(key, value);
    return value;
  } catch {
    storageFailed = true;
    return null;
  }
}

function answeredQuestions(section, session) {
  if (section === "am2") return Object.keys(session?.answers ?? {}).map(Number);
  return Object.entries(session?.answers ?? {}).filter(([, value]) => value.trim())
    .map(([key]) => Number(key.split("-")[0]) + 1);
}

function completedQuestions(section, editionId, ...sessions) {
  const key = `au-practice:${editionId}:${section}:completed`;
  const questions = new Set();
  try {
    for (const number of JSON.parse(localStorage.getItem(key)) ?? []) questions.add(number);
  } catch {
    // The current session still supplies progress when browser storage is unavailable.
  }
  for (const session of sessions) {
    if (section !== "am2" && !session?.done) continue;
    for (const number of answeredQuestions(section, session)) {
      if (section === "am2" || session.questions.includes(number - 1)) questions.add(number);
    }
  }
  return { key, questions };
}

function progressKey(item, section, number, status) {
  return `${item.id}_${section}_${number}_${status}`;
}

function sessionProgress(item, section, session) {
  if (!session) return [];
  if (session.frequent) return answeredQuestions("am2", session).flatMap(number => {
    const entry = morningItem(session, number);
    if (!entry) return [];
    const key = `${entry.item.id}/${entry.question.number}`;
    return (repeatedMorningQuestions.get(key) ?? [key]).map(match => {
      const [id, question] = match.split("/");
      return progressKey(editionById.get(id), "am2", question, "done");
    });
  });
  return answeredQuestions(section, session).map(number => progressKey(item, section, number,
    section === "am2" || session.done && session.questions.includes(number - 1) ? "done" : "started"));
}

function correctProgress(item, session) {
  return answeredQuestions("am2", session).flatMap(number => {
    const entry = session.frequent ? morningCatalog[number - 1] : { item, question: item.morning[number - 1] };
    if (!entry?.question || session.answers[number] !== entry.question.answer) return [];
    const key = `${entry.item.id}/${entry.question.number}`;
    return (repeatedMorningQuestions.get(key) ?? [key]).map(match => {
      const [id, question] = match.split("/");
      return progressKey(editionById.get(id), "am2", question, "correct");
    });
  });
}

function afternoonAnswers(item, section, session) {
  return item.papers[section].flatMap((question, index) => {
    const fields = question.groups.flatMap(group => group.fields).flatMap(field => {
      const value = session?.answers?.[answerKey(index, field)];
      return typeof value === "string" ? [[field.id, value]] : [];
    });
    if (!fields.length) return [];
    return [[progressKey(item, section, index + 1, "answer"), JSON.stringify(Object.fromEntries(fields))]];
  });
}

function savedHistory(key) {
  try { return localStorage.getItem(`au-practice-history:${key}`); }
  catch { return null; }
}

function recordHistory(section, session) {
  const entries = section.startsWith("am2")
    ? correctProgress(edition, session).map(key => [key, true])
    : afternoonAnswers(edition, section, session);
  const changed = entries.filter(([key, value]) => savedHistory(key) !== String(value));
  for (const [key, value] of changed) {
    try { localStorage.setItem(`au-practice-history:${key}`, String(value)); }
    catch { storageFailed = true; }
  }
  if (cloud.active) cloud.write(changed);
}

function save(section, value) {
  const previous = load(section);
  const progress = !value.frequent && (section === "am2" || value.done || previous !== value)
    ? completedQuestions(section, edition.id, previous, value) : null;
  const key = `au-practice:${edition.id}:${section}`;
  memory.set(key, value);
  try {
    localStorage.setItem(key, JSON.stringify(value));
    if (progress?.questions.size) localStorage.setItem(progress.key, JSON.stringify([...progress.questions]));
  } catch {
    storageFailed = true;
  }
  recordHistory(section, value);
  if (cloud.active) cloud.add(sessionProgress(edition, section, value));
}

function importBrowserProgress() {
  const keys = editions.flatMap(item => Object.keys(sectionNames).flatMap(section => {
    const session = load(section, item.id);
    const saved = completedQuestions(section, item.id, session).questions;
    return [
      ...sessionProgress(item, section, session),
      ...[...saved].map(number => progressKey(item, section, number, "done")),
    ];
  }));
  cloud.add([...keys, ...sessionProgress(editionById.get(defaultEdition), "am2", load("am2-frequent", defaultEdition))]);
  const entries = editions.flatMap(item => Object.keys(sectionNames).flatMap(section => {
    const session = load(section, item.id);
    if (section === "am2") return item.morning.flatMap(question => {
      const key = progressKey(item, section, question.number, "correct");
      return savedHistory(key) === "true" || session?.answers?.[question.number] === question.answer ? [[key, true]] : [];
    });
    const current = new Map(afternoonAnswers(item, section, session));
    return item.papers[section].flatMap((_, index) => {
      const key = progressKey(item, section, index + 1, "answer");
      const value = savedHistory(key) ?? current.get(key);
      return value && !cloud.get(key) ? [[key, value]] : [];
    });
  }));
  const frequent = load("am2-frequent", defaultEdition);
  if (frequent) entries.push(...correctProgress(editionById.get(defaultEdition), frequent).map(key => [key, true]));
  cloud.write(entries);
}

function escape(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function external(url, label, style = "") {
  return `<a class="${style}" href="${url}" target="_blank" rel="noopener">${label}</a>`;
}

function official(section, type, page, item = edition) {
  return `${item.pdfBase}${section}_${type}.pdf${page ? `#page=${page}` : ""}`;
}

function source(section, number, item = edition) {
  return external(official(section, "qs", undefined, item), `出典：${item.label} システム監査技術者試験 ${sectionNames[section]} 問${number}`);
}

function routeHash(path = "", id = edition.id) {
  return "#" + (id === defaultEdition ? path : path ? `${id}/${path}` : id);
}

function restoreNote() {
  return storageFailed ? "このブラウザでは端末への保存が利用できません。" : "学習履歴と答案は年度・科目ごとにこのブラウザに保存されます。";
}

function show(html, focus = true) {
  screenCleanup();
  screenCleanup = () => {};
  app.innerHTML = html;
  if (focus) {
    app.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function heading(section, description) {
  return `<a href="#years/${section}">年度を選び直す</a><div class="screen-heading">
    <div class="eyebrow">${edition.label} · ${subtitles[section]}</div>
    <h1>${sectionNames[section]}</h1><p>${description}</p></div>`;
}

function choose(title, message, [cancel, confirm] = ["戻る", "確定"]) {
  dialog.querySelector('[value="cancel"]').textContent = cancel;
  dialog.querySelector('[value="confirm"]').textContent = confirm;
  dialog.querySelector("#dialog-title").textContent = title;
  dialog.querySelector("#dialog-message").textContent = message;
  dialog.returnValue = "";
  dialog.showModal();
  return new Promise(resolve => {
    dialog.addEventListener("close", () => resolve(dialog.returnValue === "confirm"), { once: true });
  });
}

function home() {
  const descriptions = {
    am2: ["四択 · 25問", "ア〜エを選んですぐに答え合わせ。間違えた問題を繰り返し練習できます。"],
    pm1: ["記述 · 45分 / 90分", "問題文と解答欄を並べて、字数を確認しながら記述。1問演習と本番形式を選べます。"],
    pm2: ["論述 · 120分", "1問を選び、設問ごとの字数を確認しながら論述。終了後は採点講評で振り返れます。"],
  };
  show(`<section class="hero"><div class="wrap">
    <h1>システム監査技術者試験<br>過去問演習</h1>
    <p>午前Ⅱの答え合わせから、午後Ⅰ・ⅡのCBT形式の練習まで。</p>
    </div></section>
    <section class="wrap subjects"><h2 class="section-title">科目を選ぶ</h2>
    <div class="card-grid">${Object.entries(descriptions).map(([id, [meta, detail]]) => `
      <article class="card"><div><div class="card-meta">${meta}</div><h3>${sectionNames[id]}</h3></div>
      <p>${detail}</p><a class="button primary" href="#years/${id}">${sectionNames[id]}を開く</a></article>
    `).join("")}</div><p class="note">${restoreNote()}</p></section>`);
}

function morningStandardBadge(id, number) {
  const info = morningStandardNotes.get(`${id}/${number}`);
  if (!info) return "";
  return `<small class="standard-badge standard-${info.status}">${escape(info.badge)}</small>`;
}

function morningStandardBefore(id, number) {
  const info = morningStandardNotes.get(`${id}/${number}`);
  if (!info) return "";
  return `<p class="standard-note standard-${info.status}">${escape(info.beforeNote)}</p>`;
}

function morningStandardAfter(id, number) {
  const info = morningStandardNotes.get(`${id}/${number}`);
  if (!info?.afterNote) return "";
  return `<p class="standard-note standard-after">${escape(info.afterNote)}</p>`;
}

function morningOccurrences(id, number) {
  const matches = repeatedMorningQuestions.get(`${id}/${number}`);
  if (!matches) return "<small>出題 1回</small>";
  const entries = matches.map(match => {
    const [year, question] = match.split("/");
    return `${editionById.get(year).label} 問${question}`;
  });
  return `<details class="morning-occurrences">
    <summary>出題 ${matches.length}回</summary><p>${entries.join("、")}</p></details>`;
}

function isMorningCorrect(item, question, session = load("am2", item.id)) {
  const key = progressKey(item, "am2", question.number, "correct");
  return cloud.has(key) || savedHistory(key) === "true" || session?.answers?.[question.number] === question.answer;
}

function answerHistory(item, section, question, number, session) {
  const key = progressKey(item, section, number, "answer");
  const raw = cloud.get(key) ?? savedHistory(key) ?? new Map(afternoonAnswers(item, section, session)).get(key);
  if (!raw) return "";
  let answers;
  try { answers = JSON.parse(raw); } catch { return ""; }
  const rows = question.groups.flatMap(group => group.fields).map(field => {
    const value = answers?.[field.id];
    return typeof value === "string" && value.trim()
      ? `<dt>${escape(field.label)}</dt><dd>${escape(value)}</dd>` : "";
  }).join("");
  return rows ? `<details class="answer-history"><summary>保存した答案を見る</summary><dl>${rows}</dl></details>` : "";
}

function editionRows(section, item) {
  const session = load(section, item.id);
  const { questions: completed } = completedQuestions(section, item.id, session);
  const inProgress = new Set(session?.done ? [] : answeredQuestions(section, session));
  const questions = section === "am2" ? item.morning : item.papers[section];
  for (const [index] of questions.entries()) {
    if (cloud.has(progressKey(item, section, index + 1, "done"))) completed.add(index + 1);
    if (cloud.has(progressKey(item, section, index + 1, "started"))) inProgress.add(index + 1);
  }
  const rows = questions.map((question, index) => {
    const number = index + 1;
    const correct = section === "am2" && isMorningCorrect(item, question, session);
    const status = section === "am2" ? correct ? "正解済み" : "正解記録なし" : completed.has(number) ? "演習済み" : inProgress.has(number) ? "途中" : "未演習";
    const label = `問${number}`;
    const link = routeHash(`${section}/q/${number}`, item.id);
    const theme = question.title ? `<a href="${link}">${escape(question.title)}</a>${answerHistory(item, section, question, number, session)}` : `<details>
      <summary>問題文を見る</summary>
      <img class="question-image" src="${item.assets}/am2-${number}.webp" width="${question.width}" height="${question.height}" loading="lazy" alt="${label}の問題文と選択肢">
    </details>${morningOccurrences(item.id, number)}${morningStandardBadge(item.id, number)}`;
    return `<li><a class="edition-question-number" href="${link}">${label}</a><div>${theme}</div><span class="edition-status" data-completed="${section === "am2" ? correct : completed.has(number)}">${status}</span></li>`;
  }).join("");
  return `<section class="surface edition-summary">
    <header><h2>${item.label}</h2><a class="button primary" href="${routeHash(section, item.id)}" aria-label="${item.label}の演習を開く">演習を開く</a></header>
    ${section === "am2"
      ? `<details><summary>全${questions.length}問（演習済み ${completed.size}問）</summary><ul class="edition-questions">${rows}</ul></details>`
      : `<ul class="edition-questions">${rows}</ul>`}
  </section>`;
}

function chooseEdition(section) {
  show(`<div class="narrow screen">
    <a href="#">科目一覧</a>
    <div class="screen-heading"><h1>${sectionNames[section]}の年度を選ぶ</h1>
      <p>${section === "am2"
        ? "保存された履歴で一度でも正解した問題を「正解済み」と表示します。"
        : "各問の最新の答案を「保存した答案を見る」から確認できます。"}
        ログインすると別のブラウザでも確認できます。</p>
      ${section === "am2" ? "<p>出題回数は収録した17回分のうち、問題文・図表・選択肢が同じものを集計しています。</p>" : ""}</div>
    ${section === "am2" ? '<p><a class="button primary" href="#frequent/am2">出題回数順・頻出問題の演習</a></p>' : ""}
    <div class="edition-list">${editions.map(item => editionRows(section, item)).join("")}</div>
  </div>`);
}

const frequentStorage = "am2-frequent";

function morningItem(session, number) {
  return session.frequent ? morningCatalog[number - 1] : { item: edition, question: edition.morning[number - 1] };
}

function frequentSetup() {
  const session = load(frequentStorage);
  const rows = entries => entries.map(({ item, question }) => `<li>
    <div><a href="${routeHash(`am2/q/${question.number}`, item.id)}">${item.label} 問${question.number}</a>
      <small>${isMorningCorrect(item, question) ? "正解済み" : "正解記録なし"}</small>
      ${morningOccurrences(item.id, question.number)}${morningStandardBadge(item.id, question.number)}
      <details><summary>問題文を見る</summary>
        <img class="question-image" src="${item.assets}/am2-${question.number}.webp" width="${question.width}" height="${question.height}" loading="lazy" alt="問${question.number}の問題文と選択肢">
      </details></div></li>`).join("");
  show(`<div class="narrow screen">
    <a href="#years/am2">午前Ⅱの年度一覧</a>
    <div class="screen-heading"><h1>午前Ⅱの出題回数順</h1>
      <p>同じ問題を1件にまとめ、収録17回分の出題回数で並べています。</p></div>
    <section class="surface"><h2>2回以上出題された問題</h2>
      <div class="actions"><button class="primary" id="start-frequent">頻出${frequentNumbers.length}問を始める</button>
        ${session ? `<button id="resume-frequent">${session.done ? "前回の結果" : "続きから解く"}</button>` : ""}</div>
      <ol class="frequent-questions">${rows(morningCatalog.slice(0, frequentNumbers.length))}</ol>
      <details><summary>出題1回の問題（${morningCatalog.length - frequentNumbers.length}問）</summary>
        <ul class="frequent-questions">${rows(morningCatalog.slice(frequentNumbers.length))}</ul></details>
    </section></div>`);
  document.querySelector("#start-frequent").onclick = async () => {
    if (!session || session.done || await choose("最初から解きますか？", "途中の解答は新しい演習に置き換わります。")) {
      newMorning(frequentNumbers, true);
    }
  };
  document.querySelector("#resume-frequent")?.addEventListener("click", () => session.done ? morningReview(session) : runMorning(session));
}

function newMorning(numbers = edition.morning.map(question => question.number), frequent = false) {
  const session = { numbers, answers: {}, index: 0, done: false, frequent };
  save(frequent ? frequentStorage : "am2", session);
  runMorning(session);
}

function morningSetup() {
  const session = load("am2");
  show(`<div class="narrow screen">${heading("am2", "四択問題25問。回答を選ぶと正誤を表示します。")}
    <section class="surface"><h2>問題を解く</h2>
    <div class="actions"><button class="primary" id="start-am">25問を始める</button>
    ${session ? `<button id="resume-am">${session.done ? "前回の結果" : "続きから解く"}</button>` : ""}
    </div><p class="source">${external(official("am2", "qs"), "IPA 問題冊子")}</p></section></div>`);
  document.querySelector("#start-am").onclick = async () => {
    if (!session || session.done || await choose("最初から解きますか？", "途中の解答は新しい演習に置き換わります。")) newMorning();
  };
  document.querySelector("#resume-am")?.addEventListener("click", () => session.done ? morningReview(session) : runMorning(session));
}

function morningNumbers(session, active) {
  return session.numbers.map(number => {
    const answer = session.answers[number];
    const solved = answer !== undefined;
    const correct = solved && morningItem(session, number).question.answer === answer;
    return `<button data-number="${number}" ${number === active ? 'aria-current="step"' : ""}
      class="${solved ? (correct ? "correct" : "incorrect") : ""}"
      aria-label="問${number} ${solved ? (correct ? "正解" : "不正解") : "未解答"}">${number}</button>`;
  }).join("");
}

function runMorning(session, focus = true) {
  const number = session.numbers[session.index];
  const { item, question } = morningItem(session, number);
  const answer = session.answers[number];
  const hasAnswer = answer !== undefined;
  const correct = answer === question.answer;
  const solved = Object.keys(session.answers).length;
  show(`<div class="narrow screen">
    <div class="actions"><a href="${session.frequent ? "#frequent/am2" : routeHash("am2")}" id="leave-am">${session.frequent ? "頻出問題の一覧" : "午前Ⅱのメニュー"}</a></div>
    <div class="screen-heading"><div class="eyebrow">${item.label}${session.frequent ? ` 問${question.number}` : ""}</div><h1>${session.frequent ? "午前Ⅱの頻出問題" : "午前Ⅱ"}</h1></div>
    <section class="surface" aria-labelledby="question-title">
      <div class="morning-status"><h2 id="question-title">問${number}</h2><span>${solved} / ${session.numbers.length} 問解答済み</span></div>
      ${morningOccurrences(item.id, question.number)}
      ${morningStandardBefore(item.id, question.number)}
      <progress value="${solved}" max="${session.numbers.length}" aria-label="解答の進捗"></progress>
      <img class="question-image" src="${item.assets}/am2-${question.number}.webp" width="${question.width}" height="${question.height}" alt="問${question.number}の問題文と選択肢">
      <p class="source">${external(`${item.assets}/am2-${question.number}.webp`, "問題画像を拡大")}</p>
      <div class="answer-choices" role="group" aria-label="四択の解答">${letters.map((letter, index) => `
        <button data-answer="${index}" ${hasAnswer ? "disabled" : ""}
          class="${hasAnswer && index === question.answer ? "correct" : hasAnswer && index === answer ? "incorrect" : ""}">${letter}</button>`).join("")}</div>
      <p class="feedback ${correct ? "good" : "bad"}" tabindex="-1">${hasAnswer ? `${correct ? "正解" : "不正解"}　正解は「${letters[question.answer]}」。` : ""}</p>
      ${hasAnswer ? morningStandardAfter(item.id, question.number) : ""}
      <div class="actions">
        <button id="previous" ${session.index === 0 ? "disabled" : ""}>前の問題</button>
        <button id="next" class="primary">${session.index < session.numbers.length - 1 ? "次の問題" : "結果を見る"}</button>
        ${session.index < session.numbers.length - 1 ? '<button id="finish-am">結果を見る</button>' : ""}
      </div>
      <p class="source">${source("am2", question.number, item)} · 問題冊子から該当箇所を切り出して掲載</p>
      <details><summary>問題一覧</summary><div class="number-grid">${morningNumbers(session, number)}</div></details>
    </section></div>`, focus);
  const jump = index => {
    session.index = index;
    save(session.frequent ? frequentStorage : "am2", session);
    runMorning(session);
  };
  const finish = async () => {
    if (solved < session.numbers.length && !await choose("結果を表示しますか？", `未解答が${session.numbers.length - solved}問あります。`)) return;
    session.done = true;
    save(session.frequent ? frequentStorage : "am2", session);
    morningReview(session);
  };
  document.querySelector("#leave-am").onclick = event => { event.preventDefault(); if (session.frequent) frequentSetup(); else morningSetup(); };
  app.querySelectorAll("[data-answer]").forEach(button => {
    button.onclick = () => {
      session.answers[number] = Number(button.dataset.answer);
      save(session.frequent ? frequentStorage : "am2", session);
      runMorning(session, false);
      app.querySelector(".feedback").focus({ preventScroll: true });
    };
  });
  app.querySelectorAll("[data-number]").forEach(button => {
    button.onclick = () => jump(session.numbers.indexOf(Number(button.dataset.number)));
  });
  document.querySelector("#previous").onclick = () => jump(session.index - 1);
  document.querySelector("#next").onclick = () => session.index < session.numbers.length - 1 ? jump(session.index + 1) : finish();
  document.querySelector("#finish-am")?.addEventListener("click", finish);
}

function morningReview(session) {
  const correct = session.numbers.filter(number => session.answers[number] === morningItem(session, number).question.answer);
  const retry = session.numbers.filter(number => !correct.includes(number));
  show(`<div class="narrow screen">${session.frequent ? '<a href="#frequent/am2" id="frequent-back">頻出問題の一覧</a><div class="screen-heading"><h1>頻出問題の演習結果</h1></div>' : heading("am2", "演習結果")}
    <section class="surface"><h2>${correct.length} / ${session.numbers.length} 問正解</h2>
    <div class="actions">${retry.length ? `<button class="primary" id="retry">不正解・未解答 ${retry.length}問を解き直す</button>` : ""}
    <button id="restart">${session.frequent ? `頻出${frequentNumbers.length}問` : "25問"}をもう一度</button></div>
    <div class="number-grid">${morningNumbers(session)}</div><p class="note">問番号を選ぶと解答を確認できます。</p>
    ${session.frequent ? "" : `<p class="source">${external(official("am2", "ans"), "IPA 公式解答")}</p>`}</section>
    <div id="am-review-question"></div></div>`);
  document.querySelector("#retry")?.addEventListener("click", () => newMorning(retry, session.frequent));
  document.querySelector("#restart").onclick = () => session.frequent ? newMorning(frequentNumbers, true) : newMorning();
  document.querySelector("#frequent-back")?.addEventListener("click", event => { event.preventDefault(); frequentSetup(); });
  app.querySelectorAll("[data-number]").forEach(button => {
    button.onclick = () => {
      const number = Number(button.dataset.number);
      const { item, question } = morningItem(session, number);
      const choice = session.answers[number];
      const pane = document.querySelector("#am-review-question");
      pane.innerHTML = `<section class="surface" tabindex="-1"><h2>問${number}</h2>
        <p>あなたの解答 ${choice === undefined ? "未解答" : letters[choice]}　正解 ${letters[question.answer]}</p>
        ${session.frequent ? `<p>${external(official("am2", "ans", undefined, item), "IPA 公式解答")}</p>` : ""}
        <img class="question-image" src="${item.assets}/am2-${question.number}.webp" width="${question.width}" height="${question.height}" alt="問${question.number}の問題文と選択肢">
        <p class="source">${source("am2", question.number, item)}</p></section>`;
      pane.firstElementChild.focus({ preventScroll: true });
      pane.scrollIntoView({ block: "start" });
    };
  });
}

function newAfternoon(section, minutes, index) {
  const next = {
    questions: index === undefined ? [] : [index],
    minutes, deadline: Date.now() + minutes * 60_000,
    active: index ?? 0, answers: {}, done: false,
  };
  save(section, next);
  exam(section, next, examView(), { select: index === undefined });
}

async function openQuestion(section, number) {
  const isMorning = section === "am2";
  const index = number - 1;
  const questions = isMorning ? edition.morning : edition.papers[section];
  if (!questions[index]) return chooseEdition(section);
  const session = load(section);
  const sameQuestion = !session?.done && (isMorning
    ? session?.numbers.length === 1 && session.numbers[0] === number
    : session?.questions.length === 1 && session.questions[0] === index && Date.now() < session.deadline);
  const target = location.hash;
  const hasSavedAnswers = Object.keys(session?.answers ?? {}).length > 0;
  if (!sameQuestion && hasSavedAnswers) {
    const confirmed = await choose(`問${number}を演習しますか？`, "この年度・科目の前回の答案は新しい演習に置き換わります。");
    if (location.hash !== target) return;
    if (!confirmed) {
      location.replace(`#years/${section}`);
      return;
    }
  }
  history.replaceState(null, "", routeHash(section));
  if (sameQuestion) {
    if (isMorning) runMorning(session);
    else {
      session.active = index;
      save(section, session);
      exam(section, session);
    }
  } else if (isMorning) {
    newMorning([number]);
  } else {
    newAfternoon(section, section === "pm1" ? 45 : 120, index);
  }
}

function afternoonSetup(section) {
  const session = load(section);
  const isPm1 = section === "pm1";
  show(`<div class="narrow screen">${heading(section, isPm1 ? "設問ごとの字数を確認しながら、記述式問題を解きます。" : "業務概要と設問ア・イ・ウを入力して、論述式問題を解きます。")}
    <form class="surface" id="exam-setup">
    ${isPm1 ? `<fieldset><legend>演習の形式</legend>
      <div class="options">
        <label class="option"><input type="radio" name="mode" value="45" checked><span><strong>1問演習 · 45分</strong><small>${edition.papers.pm1.length}問から1問を選択</small></span></label>
        <label class="option"><input type="radio" name="mode" value="90"><span><strong>本番形式 · 90分</strong><small>${edition.papers.pm1.length}問から2問を選択</small></span></label>
      </div></fieldset>` : '<p class="eyebrow">本番形式 · 120分</p>'}
    <p>演習を始めるとタイマーが動き、問題選択画面が開きます。</p>
    <div class="actions setup-actions"><button class="primary" type="submit">演習を始める</button>
      ${session ? `<button type="button" id="resume-pm">${session.done ? "前回の答案を見る" : "続きから解く"}</button>` : ""}
    </div>
    <p class="source">${restoreNote()}</p>
    </form></div>`);
  const form = document.querySelector("#exam-setup");
  form.onsubmit = async event => {
    event.preventDefault();
    const minutes = isPm1 ? Number(form.elements.mode.value) : 120;
    if (session && !await choose("新しい演習を始めますか？", "この科目に保存した前回の答案は新しい演習に置き換わります。")) return;
    newAfternoon(section, minutes);
  };
  document.querySelector("#resume-pm")?.addEventListener("click", () => session.done
    ? afternoonReview(section, session) : exam(section, session, examView(), { select: !session.questions.length }));
}

function characters(value) {
  return Array.from(graphemes.segment(value.replace(/\n/g, "")), part => part.segment);
}

function fieldStatus(field, value) {
  const count = characters(value).length;
  const warning = (field.max && count > field.max) || (field.min && count > 0 && count < field.min);
  const limit = field.max ? ` / ${field.max}字` : "字";
  const minimum = field.min ? `（下限 ${field.min}字）` : "";
  return { count, warning, text: `${count}${limit}${minimum}` };
}

function answerKey(number, field) {
  return `${number}-${field.id}`;
}

function transferBar(target) {
  return `<div class="transfer" role="group" aria-label="練習用クリップボード">
    ${[["cut", "カット"], ["copy", "コピー"], ["paste", "ペースト"]].map(([action, label]) =>
      `<button type="button" data-transfer="${action}" data-target="${target}">${label}</button>`).join("")}
  </div>`;
}

function answerFields(question, index, session) {
  return question.groups.map(group => `<fieldset><legend>${group.label}</legend>${group.fields.map(field => {
    const key = answerKey(index, field);
    const value = session.answers[key] || "";
    const status = fieldStatus(field, value);
    const control = field.short ? `<input type="text" value="${escape(value)}"` : `<textarea rows="${field.rows ?? (field.min ? 8 : 3)}"`;
    return `<div class="field" id="field-${key}">
      <div class="field-head"><label for="answer-${key}">${field.label}</label>
      <label class="review-check"><input type="checkbox" data-review="${key}" aria-label="${field.label}を後で見直す" ${session.flags[key] ? "checked" : ""}>見直す</label></div>
      ${field.short ? "" : transferBar("answer-" + key)}
      ${control} id="answer-${key}" data-field="${key}" aria-describedby="count-${key}"
      spellcheck="false" autocomplete="off">${field.short ? "" : `\n${escape(value)}</textarea>`}
      <span class="field-count note ${status.warning ? "warning" : ""}" id="count-${key}">${status.text}</span></div>`;
  }).join("")}</fieldset>`).join("");
}

function examView() {
  return {
    mobile: "question", zoom: 100, split: 50, inverted: false, scroll: new Map(),
    calculator: { entry: "0", left: null, op: null, replace: true }, clipboard: "",
    separateProblem: { zoom: 100, marks: {} },
  };
}

function panelMarkup(id, label, body) {
  return `<section class="floating-panel" id="${id}" aria-labelledby="${id}-title" hidden>
    <header class="floating-head"><h2 id="${id}-title">${label}</h2><button type="button" data-close-panel>閉じる</button></header>
    <div class="floating-body">${body}</div>
  </section>`;
}

function showExamDialog(popup, title, body) {
  popup.innerHTML = `<h2 id="cbt-dialog-title">${title}</h2>${body}`;
  popup.showModal();
}

function problemViewer(section, index, zoom, id = "problem") {
  const question = edition.papers[section][index];
  return `${problemToolbar(zoom, id)}
    <div class="pane-body problem-content" id="${id}-content" tabindex="0" data-panel-focus style="--zoom: ${zoom}%">
      ${problemPages(edition.assets, section, index, question.pages)}
      ${section === "pm2" ? `<p class="source">${external(official(section, "qs", edition.overviewPage), "IPA 業務概要の記入方法")}</p>` : ""}
      <p class="source">${source(section, index + 1)} · 問題冊子から該当ページを切り出して掲載</p>
    </div>`;
}

function exam(section, session, view = examView(), { select = false, fieldKey } = {}) {
  if (Date.now() >= session.deadline && !session.done) return finishExam(section, session, true);
  const paper = edition.papers[section];
  const index = session.active;
  const question = paper[index];
  const required = session.minutes === 90 ? 2 : 1;
  const reviewed = session.flags ||= {};
  const fields = question.groups.flatMap(group => group.fields);

  show(`<div class="exam cbt-workspace ${view.inverted ? "cbt-inverted" : ""}">
    <header class="exam-top">
      <div><p class="note">${edition.label} · ${subtitles[section]} · ${session.minutes}分</p><h1>${sectionNames[section]} CBT演習</h1></div>
      <div class="exam-tools">
        <span class="note" id="time-label">残り時間</span><span class="timer" role="timer" aria-labelledby="time-label"></span>
        <button type="button" id="problem-select">問題選択</button>
        <button type="button" id="memo-toggle" aria-controls="memo-panel" aria-expanded="false">メモ</button>
        <button type="button" id="cbt-help">注意事項</button>
        <button type="button" id="invert" aria-pressed="${view.inverted}">白黒反転</button>
        <button type="button" class="primary" id="submit-pm">試験終了</button>
      </div>
    </header>
    <div class="cbt-position">
      <span><strong>問${index + 1}</strong> / ${paper.length}問</span>
      <span class="note" id="selection-status">${session.questions.length ? "解答対象 " + session.questions.map(id => `問${id + 1}`).join("・") : "解答対象が未確定"}</span>
      <span class="note draft-status" id="draft-status">${storageFailed ? restoreNote() : "この端末に自動保存"}</span>
    </div>
    <div class="mobile-tabs" aria-label="表示切替">
      <button type="button" data-view-select="question" aria-pressed="${view.mobile === "question"}">問題文</button>
      <button type="button" data-view-select="answer" aria-pressed="${view.mobile === "answer"}">解答用紙</button>
    </div>
    <div class="exam-columns" data-view="${view.mobile}" style="--split: ${view.split}%">
      <section class="pane question-pane" aria-labelledby="question-pane-title">
        <header class="pane-head"><h2 id="question-pane-title">問題文 · 問${index + 1}</h2></header>
        ${problemViewer(section, index, view.zoom)}
      </section>
      <div class="splitter" role="separator" tabindex="0" aria-label="問題文と解答用紙の表示幅"
        aria-orientation="vertical" aria-valuemin="25" aria-valuemax="75" aria-valuenow="${view.split}"></div>
      <section class="pane answer-pane" aria-labelledby="answer-pane-title">
        <header class="pane-head"><h2 id="answer-pane-title">解答用紙 · 問${index + 1}</h2><span class="note">改行を除いて計数</span></header>
        <div class="pane-body" id="answer-content" tabindex="0">
          ${section === "pm2" ? '<p class="note essay-note">業務概要は練習用の入力欄です。</p>' : ""}
          ${answerFields(question, index, session)}
        </div>
      </section>
    </div>
    <footer class="cbt-footer">
      <div class="actions"><button type="button" id="answer-status">解答状況</button>
        <button type="button" id="calculator-toggle" aria-controls="calculator-panel" aria-expanded="false">電卓</button>
        <button type="button" id="separate-problem" aria-controls="problem-panel" aria-expanded="false">問題（別画面）</button></div>
      <div class="actions"><button type="button" id="review-question">後で見直す</button>
        <button type="button" id="previous-pm" ${index === 0 ? "disabled" : ""}>前の問題</button>
        <button type="button" id="next-pm" ${index === paper.length - 1 ? "disabled" : ""}>次の問題</button>
        <button type="button" id="leave-pm">メニュー</button></div>
    </footer>
    <dialog id="cbt-dialog" aria-labelledby="cbt-dialog-title"></dialog>
    ${panelMarkup("memo-panel", "メモ", `<div class="memo-toolbar">${transferBar("memo-input")}
      <label class="review-check"><input type="checkbox" id="memo-transparent">半透明</label></div>
      <div class="memo-find"><label for="memo-search">検索</label><input id="memo-search" type="text" autocomplete="off">
      <button type="button" data-find="-1">前へ</button><button type="button" data-find="1">次へ</button>
      <output id="find-status" aria-live="polite"></output></div>
      <label class="visually-hidden" for="memo-input">メモの内容</label><textarea id="memo-input" rows="8" data-panel-focus></textarea>`)}
    ${panelMarkup("problem-panel", `問題（別画面） · 問${index + 1}`, "")}
    ${panelMarkup("calculator-panel", "電卓", `<div tabindex="-1" data-panel-focus>${calculatorMarkup()}</div>`)}
    <span class="visually-hidden" id="transfer-status" role="status"></span>
  </div>`);

  const root = app.querySelector(".exam");
  const get = selector => root.querySelector(selector);
  const persist = () => {
    save(section, session);
    if (storageFailed) get("#draft-status").textContent = restoreNote();
  };
  const timer = get(".timer");
  const tick = () => {
    const remaining = Math.max(0, Math.ceil((session.deadline - Date.now()) / 1000));
    const hours = Math.floor(remaining / 3600);
    const minutes = Math.floor(remaining / 60) % 60;
    const seconds = remaining % 60;
    timer.textContent = [hours, minutes, seconds].map(unit => String(unit).padStart(2, "0")).join(":");
    timer.classList.toggle("urgent", remaining <= 300);
    if (remaining === 0) finishExam(section, session, true);
  };
  const interval = setInterval(tick, 250);
  document.addEventListener("visibilitychange", tick);
  screenCleanup = () => {
    clearInterval(interval);
    document.removeEventListener("visibilitychange", tick);
    view.scroll.set(index, [get("#problem-content").scrollTop, get("#answer-content").scrollTop]);
  };
  tick();
  if (session.done) return;

  const positions = view.scroll.get(index);
  if (positions) {
    get("#problem-content").scrollTop = positions[0];
    get("#answer-content").scrollTop = positions[1];
  }
  const marks = session.marks ||= {};
  bindProblem(get(".question-pane"), marks, persist, value => { view.zoom = value; });
  const columns = get(".exam-columns");
  bindDivider(columns, value => { view.split = value; });
  const showPane = pane => {
    view.mobile = pane;
    columns.dataset.view = pane;
    root.querySelectorAll("[data-view-select]").forEach(button =>
      button.setAttribute("aria-pressed", button.dataset.viewSelect === pane));
  };
  root.querySelectorAll("[data-view-select]").forEach(button => {
    button.onclick = () => showPane(button.dataset.viewSelect);
  });
  get("#invert").onclick = event => {
    view.inverted = !view.inverted;
    root.classList.toggle("cbt-inverted", view.inverted);
    event.currentTarget.setAttribute("aria-pressed", view.inverted);
  };
  const popup = get("#cbt-dialog");
  const changeQuestion = (selected, key) => {
    if (key && selected === index) {
      popup.close();
      showPane("answer");
      const input = get(`#answer-${key}`);
      input.focus({ preventScroll: true });
      input.closest(".field").scrollIntoView({ block: "nearest" });
      return;
    }
    if (selected === index) return;
    session.active = selected;
    if (key) view.mobile = "answer";
    persist();
    exam(section, session, view, { fieldKey: key });
  };

  const openSelection = () => {
    showExamDialog(popup, "問題選択", `<form id="select-questions">
      <p>${paper.length}問から${required}問を選び、「選択」で確定してください。試験終了まで選び直せます。</p>
      <p id="select-count" class="note" role="status"></p>
      <div class="options">${paper.map((item, id) => `<label class="option">
        <input type="${required === 1 ? "radio" : "checkbox"}" name="question" value="${id}" ${session.questions.includes(id) ? "checked" : ""}>
        <span><strong>問${id + 1}</strong><small>${item.title}</small></span></label>`).join("")}</div>
      <div class="actions end"><button type="button" id="cancel-select">閉じる</button><button class="primary" type="submit">選択</button></div></form>`);
    const form = popup.querySelector("form");
    const choices = () => new FormData(form).getAll("question").map(Number);
    const update = () => {
      const count = choices().length;
      popup.querySelector("#select-count").textContent = `選択中 ${count} / ${required}問${count > required ? "（選択数を超えています）" : ""}`;
      form.querySelector('[type="submit"]').disabled = count !== required;
    };
    form.onchange = update;
    popup.querySelector("#cancel-select").onclick = () => popup.close();
    form.onsubmit = event => {
      event.preventDefault();
      const selected = choices();
      if (selected.length !== required || session.done) return;
      session.questions = selected;
      popup.close();
      persist();
      if (!selected.includes(index)) changeQuestion(selected[0]);
      else get("#selection-status").textContent = "解答対象 " + selected.map(id => `問${id + 1}`).join("・");
    };
    update();
  };
  get("#problem-select").onclick = openSelection;
  get("#previous-pm").onclick = () => changeQuestion(index - 1);
  get("#next-pm").onclick = () => changeQuestion(index + 1);

  get("#answer-status").onclick = () => {
    const activeKey = view.activeField;
    showExamDialog(popup, "解答状況", `<div class="status-list">${paper.map((item, id) => `<section>
      <h3>問${id + 1} <small>${session.questions.includes(id) ? "解答対象" : "選択外"}${id === index ? " · 表示中" : ""}</small></h3>
      <div class="status-fields">${item.groups.flatMap(group => group.fields.map(field => {
        const key = answerKey(id, field);
        const answered = Boolean(session.answers[key]?.trim());
        const flagged = Boolean(reviewed[key]);
        const active = id === index && key === activeKey;
        return `<button type="button" data-jump="${key}" data-question="${id}"
          class="${answered ? "has-answer" : ""} ${flagged ? "is-flagged" : ""}" ${active ? 'aria-current="true"' : ""}>
          <strong>${field.label}</strong><small>${answered ? "解答済み" : "未解答"}${flagged ? " · 見直し" : ""}${active ? " · 解答中" : ""}</small></button>`;
      })).join("")}</div></section>`).join("")}</div>
      <form method="dialog" class="actions end"><button>閉じる</button></form>`);
    popup.querySelectorAll("[data-jump]").forEach(button => {
      button.onclick = () => changeQuestion(Number(button.dataset.question), button.dataset.jump);
    });
  };

  get("#cbt-help").onclick = () => showExamDialog(popup, "注意事項", `
    <ul class="cbt-help-list">
      <li>問題選択で解答対象を確定します。試験終了後の振り返りには、確定した問題が表示されます。</li>
      <li>解答状況から設問に直接移動できます。迷った設問は「見直す」にチェックします。</li>
      <li>問題文はスライダーで拡大でき、左右の境目をドラッグして表示幅を変えられます。</li>
      <li>解答欄とメモのカット・コピー・ペーストボタンは、演習画面内で内容を共有します。</li>
      <li>残り時間がなくなると演習は自動で終了します。</li>
    </ul>
    <p>${external(cbtGuide, "CBT-Solutionsの試験画面操作説明（PDF）")}</p>
    <form method="dialog" class="actions end"><button>閉じる</button></form>`);
  get("#leave-pm").onclick = async () => {
    if (await choose("メニューへ戻りますか？", "答案は保存され、残り時間の経過は続きます。") && !session.done) afternoonSetup(section);
  };
  get("#submit-pm").onclick = async () => {
    const incomplete = session.questions.flatMap(id => paper[id].groups.flatMap(group => group.fields)
      .filter(field => characters(session.answers[answerKey(id, field)] || "").length < (field.min || 1))).length;
    const message = session.questions.length !== required ? "解答対象が確定していません。問題選択から確定できます。このまま終了しますか？"
      : incomplete ? `未入力または下限字数に達していない欄が${incomplete}件あります。`
      : "現在の答案を保存して、振り返り画面を表示します。";
    if (await choose("試験を終了しますか？", message, ["いいえ", "はい"]) && !session.done) finishExam(section, session, false);
  };

  const markQuestion = get("#review-question");
  const syncReviewButton = () => {
    const all = fields.every(field => reviewed[answerKey(index, field)]);
    markQuestion.setAttribute("aria-pressed", all);
    markQuestion.textContent = all ? "見直しを解除" : "後で見直す";
  };
  syncReviewButton();
  markQuestion.onclick = () => {
    const mark = markQuestion.getAttribute("aria-pressed") !== "true";
    root.querySelectorAll("[data-review]").forEach(input => {
      input.checked = mark;
      reviewed[input.dataset.review] = mark;
    });
    persist();
    syncReviewButton();
  };
  root.querySelectorAll("[data-review]").forEach(input => {
    input.onchange = () => {
      reviewed[input.dataset.review] = input.checked;
      persist();
      syncReviewButton();
    };
  });

  for (const field of fields) {
    const key = answerKey(index, field);
    const input = get(`#answer-${key}`);
    const counter = get(`#count-${key}`);
    input.onfocus = () => { view.activeField = key; };
    const storeAnswer = isComposing => {
      if (session.done || Date.now() >= session.deadline) return;
      if (!isComposing && field.max) {
        const parts = characters(input.value);
        if (parts.length > field.max) {
          let count = 0;
          let truncated = "";
          for (const { segment } of graphemes.segment(input.value)) {
            if (segment !== "\n" && ++count > field.max) break;
            truncated += segment;
          }
          input.value = truncated;
        }
      }
      const status = fieldStatus(field, input.value);
      counter.textContent = status.text;
      counter.classList.toggle("warning", Boolean(status.warning));
      if (!isComposing) {
        session.answers[key] = input.value;
        persist();
      }
    };
    input.oninput = event => storeAnswer(event.isComposing);
    input.oncompositionend = () => storeAnswer(false);
  }

  const memo = get("#memo-input");
  memo.value = session.memo || "";
  memo.oninput = event => {
    if (event.isComposing) return;
    session.memo = memo.value;
    persist();
  };
  memo.oncompositionend = () => { session.memo = memo.value; persist(); };
  const memoPanel = get("#memo-panel");
  const transparent = get("#memo-transparent");
  transparent.checked = Boolean(view.transparentMemo);
  memoPanel.classList.toggle("see-through", transparent.checked);
  transparent.onchange = () => {
    view.transparentMemo = transparent.checked;
    memoPanel.classList.toggle("see-through", transparent.checked);
  };
  const findStatus = get("#find-status");
  const search = get("#memo-search");
  const find = direction => {
    const term = search.value;
    const matches = [];
    if (term) for (let start = memo.value.indexOf(term); start !== -1; start = memo.value.indexOf(term, start + term.length)) matches.push(start);
    if (!matches.length) {
      findStatus.value = term ? "一致なし" : "";
      return;
    }
    const offset = direction === 1 ? matches.findIndex(start => start >= memo.selectionEnd) : matches.findLastIndex(start => start < memo.selectionStart);
    const current = offset === -1 ? (direction === 1 ? 0 : matches.length - 1) : offset;
    memo.focus();
    memo.setSelectionRange(matches[current], matches[current] + term.length);
    findStatus.value = `${current + 1} / ${matches.length}件`;
  };
  search.oninput = () => { findStatus.value = ""; };
  search.onkeydown = event => { if (event.key === "Enter") find(event.shiftKey ? -1 : 1); };
  root.querySelectorAll("[data-find]").forEach(button => { button.onclick = () => find(Number(button.dataset.find)); });
  const problemPanel = get("#problem-panel");
  bindFloatingPanel(problemPanel, get("#separate-problem"), () => {
    const content = problemPanel.querySelector(".floating-body");
    if (content.firstElementChild) return;
    const reader = view.separateProblem;
    content.innerHTML = problemViewer(section, index, reader.zoom, "separate-problem");
    bindProblem(content, reader.marks, () => {}, value => { reader.zoom = value; });
  });
  bindFloatingPanel(memoPanel, get("#memo-toggle"));
  bindCalculator(get("#calculator-panel"), view.calculator);
  bindFloatingPanel(get("#calculator-panel"), get("#calculator-toggle"));
  root.querySelectorAll("[data-transfer]").forEach(button => {
    button.onmousedown = event => event.preventDefault();
    button.onclick = () => {
      const input = get("#" + button.dataset.target);
      const { selectionStart: start, selectionEnd: end } = input;
      const action = button.dataset.transfer;
      const selected = input.value.slice(start, end);
      if (action !== "paste" && selected) view.clipboard = selected;
      if (action === "cut" && selected || action === "paste" && view.clipboard) {
        input.setRangeText(action === "paste" ? view.clipboard : "", start, end, "end");
        input.dispatchEvent(new Event("input"));
      }
      input.focus({ preventScroll: true });
      get("#transfer-status").textContent = action === "paste" ? (view.clipboard ? "貼り付けました" : "貼り付ける内容がありません")
        : selected ? "演習画面内のクリップボードに保存しました" : "文字を選択してください";
    };
  });
  if (fieldKey) {
    const input = get(`#answer-${fieldKey}`);
    input.focus({ preventScroll: true });
    input.closest(".field").scrollIntoView({ block: "nearest" });
  }
  if (select) openSelection();
}

function problemReader(section, index, inverted) {
  const question = edition.papers[section]?.[index];
  if (!question) return home();
  show(`<div class="problem-reader cbt-workspace ${inverted ? "cbt-inverted" : ""}">
    <header class="exam-top"><div><p class="note">${edition.label}</p><h1>${sectionNames[section]} · 問${index + 1} 問題文</h1></div></header>
    ${problemViewer(section, index, 100)}
  </div>`);
  bindProblem(app.querySelector(".problem-reader"), {}, () => {});
}

function finishExam(section, session, expired) {
  if (session.done) return;
  if (dialog.open) dialog.close("expired");
  session.done = true;
  session.expired = expired;
  save(section, session);
  afternoonReview(section, session);
}

function pm1Review(session) {
  const questions = session.questions;
  const description = session.expired ? "制限時間に達しました。確定した問題の答案を確認できます。" : "設問ごとに答案とIPAの「解答例・解答の要点」を見比べられます。";
  show(`<div class="wrap screen">${heading("pm1", description)}
    ${questions.length > 1 ? `<div class="actions review-switch" role="group" aria-label="振り返る問題">
      ${questions.map(index => `<button type="button" data-review-question="${index}" aria-pressed="false">問${index + 1}</button>`).join("")}
    </div>` : ""}
    <div id="pm1-review-question">${questions.length ? "" : '<p class="surface">解答対象が確定していませんでした。</p>'}</div>
    <button id="back-pm">科目メニューに戻る</button></div>`);

  const renderQuestion = index => {
    const question = edition.papers.pm1[index];
    const reference = pm1References[edition.id][index];
    const fields = question.groups.flatMap(group => group.fields);
    app.querySelectorAll("[data-review-question]").forEach(button => {
      button.setAttribute("aria-pressed", Number(button.dataset.reviewQuestion) === index);
    });
    document.querySelector("#pm1-review-question").innerHTML = `<section class="surface comparison" aria-labelledby="pm1-review-title">
      <header><h2 id="pm1-review-title">問${index + 1} · ${question.title}</h2></header>
      ${fields.map(field => {
        const value = session.answers[answerKey(index, field)] || "";
        const note = reference.notes?.[field.id];
        return `<article class="comparison-item"><h3>${field.label}</h3>
          <div class="comparison-grid">
            <div class="comparison-cell"><div class="comparison-label"><h4>あなたの答案</h4><span class="note">${fieldStatus(field, value).text}</span></div>
              <p class="comparison-answer">${value ? escape(value) : "未入力"}</p></div>
            <div class="comparison-cell comparison-reference"><h4>IPAの解答例・解答の要点</h4>
              <p>${escape(reference.answers[field.id])}</p>
              ${note ? `<p class="note">${escape(note)}</p>` : ""}
            </div>
          </div></article>`;
      }).join("")}
      <footer class="comparison-sources">
        <p class="note">出典：${edition.label} システム監査技術者試験 午後Ⅰ 問${index + 1}</p>
        <div class="actions">
          ${external(official("pm1", "ans", question.answerPage), "IPA 解答例・出題趣旨（PDF）")}
          ${external(official("pm1", "cmnt", question.commentPage), "IPA 採点講評（PDF）")}
          ${external(official("pm1", "qs", question.pages[0][0]), "IPA 問題冊子（PDF）")}
        </div>
      </footer>
    </section>`;
  };

  app.querySelectorAll("[data-review-question]").forEach(button => {
    button.onclick = () => renderQuestion(Number(button.dataset.reviewQuestion));
  });
  if (questions.length) renderQuestion(questions[0]);
  document.querySelector("#back-pm").onclick = () => afternoonSetup("pm1");
}

function afternoonReview(section, session) {
  if (section === "pm1") return pm1Review(session);
  const paper = edition.papers[section];
  show(`<div class="wrap screen">${heading(section, session.expired ? "制限時間に達したため、保存済みの答案を表示しています。" : "演習を終了しました。自分の答案とIPAの資料を照らし合わせて確認できます。")}
    <div class="review-panel">
      <section class="surface"><h2>あなたの答案</h2>
      ${session.questions.length ? "" : "<p>解答対象が確定していませんでした。</p>"}
      ${session.questions.map(index => `<h3>問${index + 1} · ${paper[index].title}</h3>
        ${paper[index].groups.flatMap(group => group.fields.map(field => {
          const value = session.answers[answerKey(index, field)] || "";
          const status = fieldStatus(field, value);
          return `<div class="review-item"><strong>${field.label}</strong> <span class="note">${status.text}</span>
            <p>${value ? escape(value) : "未入力"}</p></div>`;
        })).join("")}
      `).join("")}</section>
      <aside class="surface"><h2>IPAの公表資料</h2><div class="review-links">
      ${(session.questions.length ? session.questions : paper.map((_, id) => id)).map(index => `<section><h3>問${index + 1}</h3><p>
        ${external(official(section, "ans", paper[index].answerPage), "出題趣旨")} ·
        ${external(official(section, "cmnt", paper[index].commentPage), "採点講評")}</p>
        <p>${external(official(section, "qs", paper[index].pages[0][0]), "問題冊子")}</p></section>`).join("")}
      </div><p class="source">PDFが別タブで開きます。</p></aside>
    </div><button id="back-pm">科目メニューに戻る</button></div>`);
  document.querySelector("#back-pm").onclick = () => afternoonSetup(section);
}

function route() {
  const path = location.hash.slice(1).split("/");
  edition = editionById.get(path[0]) || editionById.get(defaultEdition);
  if (editionById.has(path[0])) path.shift();
  const section = path.join("/");

  if (dialog.open) dialog.close("route");
  const selection = /^years\/(am2|pm1|pm2)$/.exec(section);
  const direct = /^(am2|pm1|pm2)\/q\/([1-9]\d*)$/.exec(section);
  const isFrequent = section === "frequent/am2";
  const activeSection = isFrequent ? "am2" : selection?.[1] ?? direct?.[1] ?? section;
  document.querySelector("#ipa-archive").href = (Object.hasOwn(sectionNames, activeSection) && !selection && !isFrequent) || section.startsWith("problem/")
    ? edition.archiveUrl : "https://www.ipa.go.jp/shiken/mondai-kaiotu/";
  document.querySelectorAll(".site-header nav a").forEach(link => {
    if (link.dataset.section === activeSection) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  if (isFrequent) return frequentSetup();
  if (selection) return chooseEdition(activeSection);
  if (direct) return openQuestion(activeSection, Number(direct[2]));
  const reader = /^problem\/(pm[12])\/([0-3])(\/inverted)?$/.exec(section);
  if (reader) return problemReader(reader[1], Number(reader[2]), Boolean(reader[3]));
  if (section === "am2") morningSetup();
  else if (section === "pm1" || section === "pm2") afternoonSetup(section);
  else home();
}

document.querySelector(".skip").onclick = event => {
  event.preventDefault();
  app.focus();
};
window.addEventListener("hashchange", route);
window.addEventListener("pageshow", event => { if (event.persisted) route(); });
const importButton = document.querySelector("#sync-import");
const cloud = syncProgress(firebaseConfig, {
  button: document.querySelector("#sync-login"),
  status: document.querySelector("#sync-status"),
  onChange() {
    importButton.hidden = !cloud.ready;
    if ((location.hash.startsWith("#years/") || app.querySelector("#start-frequent")) && !dialog.open) {
      const expanded = [...app.querySelectorAll("details")].map(details => details.open);
      const top = window.scrollY;
      route();
      app.querySelectorAll("details").forEach((details, index) => { details.open = expanded[index]; });
      window.scrollTo(0, top);
    }
  },
});
importButton.onclick = async () => {
  if (await choose("このブラウザの履歴を取り込みますか？",
    "このブラウザに保存された進捗と午後Ⅰ・Ⅱの答案を、ログイン中のアカウントに取り込みます。")) importBrowserProgress();
};
route();

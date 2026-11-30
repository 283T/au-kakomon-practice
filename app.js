import { morning, papers, official, year, sourceLabel } from "./papers.js";

const app = document.querySelector("#app");
const dialog = document.querySelector("#confirm-dialog");
const letters = ["ア", "イ", "ウ", "エ"];
const storagePrefix = "au-practice:2025a:";
const sectionNames = { am2: "午前Ⅱ", pm1: "午後Ⅰ", pm2: "午後Ⅱ" };
const subtitles = { am2: "科目A-2", pm1: "科目B-1", pm2: "科目B-2" };
const memory = new Map();
const graphemes = new Intl.Segmenter("ja", { granularity: "grapheme" });
let screenCleanup = () => {};
let storageFailed = false;

function load(key) {
  if (memory.has(key)) return memory.get(key);
  try {
    const value = JSON.parse(localStorage.getItem(storagePrefix + key));
    if (value) memory.set(key, value);
    return value;
  } catch {
    storageFailed = true;
    return null;
  }
}

function save(key, value) {
  memory.set(key, value);
  try {
    localStorage.setItem(storagePrefix + key, JSON.stringify(value));
  } catch {
    storageFailed = true;
  }
}

function escape(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function external(url, label, style = "") {
  return `<a class="${style}" href="${url}" target="_blank" rel="noopener">${label}</a>`;
}

function source(section, number) {
  return external(official(section, "qs"), sourceLabel(section, number));
}

function restoreNote() {
  return storageFailed ? "このブラウザでは端末への保存が利用できません。" : "学習履歴と答案はこのブラウザに保存されます。";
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
  return `<a href="#">科目一覧</a><div class="screen-heading">
    <div class="eyebrow">${year} · ${subtitles[section]}</div>
    <h1>${sectionNames[section]}</h1><p>${description}</p></div>`;
}

function choose(title, message) {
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
    pm2: ["論述 · 120分", "2問から1問選び、設問ごとの字数を確認しながら論述。終了後は採点講評で振り返れます。"],
  };
  show(`<section class="hero"><div class="wrap">
    <div class="eyebrow">${year}</div><h1>システム監査技術者試験<br>過去問演習</h1>
    <p>午前Ⅱの答え合わせから、午後Ⅰ・ⅡのCBT形式の練習まで。</p>
    </div></section>
    <section class="wrap subjects"><h2 class="section-title">科目を選ぶ</h2>
    <div class="card-grid">${Object.entries(descriptions).map(([id, [meta, detail]]) => `
      <article class="card"><div><div class="card-meta">${meta}</div><h3>${sectionNames[id]}</h3></div>
      <p>${detail}</p><a class="button primary" href="#${id}">${sectionNames[id]}を開く</a></article>
    `).join("")}</div><p class="note">${restoreNote()}</p></section>`);
}

function newMorning(numbers = morning.map(question => question.number)) {
  const session = { numbers, answers: {}, index: 0, done: false };
  save("am2", session);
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
    const correct = solved && morning[number - 1].answer === answer;
    return `<button data-number="${number}" ${number === active ? 'aria-current="step"' : ""}
      class="${solved ? (correct ? "correct" : "incorrect") : ""}"
      aria-label="問${number} ${solved ? (correct ? "正解" : "不正解") : "未解答"}">${number}</button>`;
  }).join("");
}

function runMorning(session, focus = true) {
  const number = session.numbers[session.index];
  const question = morning[number - 1];
  const answer = session.answers[number];
  const hasAnswer = answer !== undefined;
  const correct = answer === question.answer;
  const solved = Object.keys(session.answers).length;
  show(`<div class="narrow screen">
    <div class="actions"><a href="#am2" id="leave-am">午前Ⅱのメニュー</a></div>
    <div class="screen-heading"><div class="eyebrow">${year}</div><h1>午前Ⅱ</h1></div>
    <section class="surface" aria-labelledby="question-title">
      <div class="morning-status"><h2 id="question-title">問${number}</h2><span>${solved} / ${session.numbers.length} 問解答済み</span></div>
      <progress value="${solved}" max="${session.numbers.length}" aria-label="解答の進捗"></progress>
      <img class="question-image" src="assets/am2-${number}.webp" width="${question.width}" height="${question.height}" alt="問${number}の問題文と選択肢">
      <p class="source">${external(`assets/am2-${number}.webp`, "問題画像を拡大")}</p>
      <div class="answer-choices" role="group" aria-label="四択の解答">${letters.map((letter, index) => `
        <button data-answer="${index}" ${hasAnswer ? "disabled" : ""}
          class="${hasAnswer && index === question.answer ? "correct" : hasAnswer && index === answer ? "incorrect" : ""}">${letter}</button>`).join("")}</div>
      <p class="feedback ${correct ? "good" : "bad"}" tabindex="-1">${hasAnswer ? `${correct ? "正解" : "不正解"}　正解は「${letters[question.answer]}」。` : ""}</p>
      <div class="actions">
        <button id="previous" ${session.index === 0 ? "disabled" : ""}>前の問題</button>
        <button id="next" class="primary">${session.index < session.numbers.length - 1 ? "次の問題" : "結果を見る"}</button>
        ${session.index < session.numbers.length - 1 ? '<button id="finish-am">結果を見る</button>' : ""}
      </div>
      <p class="source">${source("am2", number)} · 問題冊子から該当箇所を切り出して掲載</p>
      <details><summary>問題一覧</summary><div class="number-grid">${morningNumbers(session, number)}</div></details>
    </section></div>`, focus);
  const jump = index => {
    session.index = index;
    save("am2", session);
    runMorning(session);
  };
  const finish = async () => {
    if (solved < session.numbers.length && !await choose("結果を表示しますか？", `未解答が${session.numbers.length - solved}問あります。`)) return;
    session.done = true;
    save("am2", session);
    morningReview(session);
  };
  document.querySelector("#leave-am").onclick = event => { event.preventDefault(); morningSetup(); };
  app.querySelectorAll("[data-answer]").forEach(button => {
    button.onclick = () => {
      session.answers[number] = Number(button.dataset.answer);
      save("am2", session);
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
  const correct = session.numbers.filter(number => session.answers[number] === morning[number - 1].answer);
  const retry = session.numbers.filter(number => !correct.includes(number));
  show(`<div class="narrow screen">${heading("am2", "演習結果")}
    <section class="surface"><h2>${correct.length} / ${session.numbers.length} 問正解</h2>
    <div class="actions">${retry.length ? `<button class="primary" id="retry">不正解・未解答 ${retry.length}問を解き直す</button>` : ""}
    <button id="restart">25問をもう一度</button></div>
    <div class="number-grid">${morningNumbers(session)}</div><p class="note">問番号を選ぶと解答を確認できます。</p>
    <p class="source">${external(official("am2", "ans"), "IPA 公式解答")}</p></section>
    <div id="am-review-question"></div></div>`);
  document.querySelector("#retry")?.addEventListener("click", () => newMorning(retry));
  document.querySelector("#restart").onclick = () => newMorning();
  app.querySelectorAll("[data-number]").forEach(button => {
    button.onclick = () => {
      const number = Number(button.dataset.number);
      const question = morning[number - 1];
      const choice = session.answers[number];
      const pane = document.querySelector("#am-review-question");
      pane.innerHTML = `<section class="surface" tabindex="-1"><h2>問${number}</h2>
        <p>あなたの解答 ${choice === undefined ? "未解答" : letters[choice]}　正解 ${letters[question.answer]}</p>
        <img class="question-image" src="assets/am2-${number}.webp" width="${question.width}" height="${question.height}" alt="問${number}の問題文と選択肢">
        <p class="source">${source("am2", number)}</p></section>`;
      pane.firstElementChild.focus({ preventScroll: true });
      pane.scrollIntoView({ block: "start" });
    };
  });
}

function afternoonSetup(section) {
  const session = load(section);
  const paper = papers[section];
  const isPm1 = section === "pm1";
  show(`<div class="narrow screen">${heading(section, isPm1 ? "設問ごとの字数を確認しながら、記述式問題を解きます。" : "業務概要と設問ア・イ・ウを入力して、論述式問題を解きます。")}
    <form class="surface" id="exam-setup">
    ${isPm1 ? `<fieldset><legend>演習の形式</legend>
      <div class="options">
        <label class="option"><input type="radio" name="mode" value="45" checked><span><strong>1問演習 · 45分</strong><small>3問から1問を選択</small></span></label>
        <label class="option"><input type="radio" name="mode" value="90"><span><strong>本番形式 · 90分</strong><small>3問から2問を選択</small></span></label>
      </div></fieldset>` : '<p class="eyebrow">本番形式 · 120分</p>'}
    <fieldset><legend>問題を選ぶ</legend><p id="select-hint" class="note"></p>
    <div class="options" id="exam-options"></div></fieldset>
    <div class="actions"><button class="primary" id="start-pm" type="submit" disabled>演習を始める</button>
      ${session ? `<button type="button" id="resume-pm">${session.done ? "前回の答案を見る" : "続きから解く"}</button>` : ""}
    </div>
    <p class="source" id="storage-note">${restoreNote()}</p>
    </form></div>`);
  const form = document.querySelector("#exam-setup");
  let required = 1;
  let minutes = isPm1 ? 45 : 120;
  const update = () => {
    minutes = isPm1 ? Number(form.elements.mode.value) : 120;
    required = minutes === 90 ? 2 : 1;
    document.querySelector("#select-hint").textContent = `${paper.length}問から${required}問を選択してください。開始すると残り時間を表示します。`;
    document.querySelector("#exam-options").innerHTML = paper.map((question, index) =>
      `<label class="option"><input type="${required === 1 ? "radio" : "checkbox"}" name="question" value="${index}">
      <span><strong>問${index + 1}</strong><small>${question.title}</small></span></label>`).join("");
    document.querySelector("#start-pm").disabled = true;
  };
  const selected = () => new FormData(form).getAll("question").map(Number);
  form.onchange = event => {
    if (event.target.name === "mode") update();
    document.querySelector("#start-pm").disabled = selected().length !== required;
  };
  form.onsubmit = async event => {
    event.preventDefault();
    const questions = selected();
    if (questions.length !== required) return;
    if (session && !await choose("新しい演習を始めますか？", "この科目に保存した前回の答案は新しい演習に置き換わります。")) return;
    const next = { questions, minutes, deadline: Date.now() + minutes * 60_000, active: questions[0], answers: {}, done: false };
    save(section, next);
    exam(section, next);
  };
  document.querySelector("#resume-pm")?.addEventListener("click", () => session.done ? afternoonReview(section, session) : exam(section, session));
  update();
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

function answerFields(question, index, answers) {
  return question.groups.map(group => `<fieldset><legend>${group.label}</legend>${group.fields.map(field => {
    const key = answerKey(index, field);
    const value = answers[key] || "";
    const status = fieldStatus(field, value);
    const control = field.short ? `<input type="text" value="${escape(value)}"` : `<textarea rows="${field.min ? 8 : 3}"`;
    return `<div class="field"><label for="answer-${key}">${field.label}</label>${control}
      id="answer-${key}" data-field="${key}" aria-describedby="count-${key}"
      spellcheck="false" autocomplete="off">${field.short ? "" : `\n${escape(value)}</textarea>`}
      <span class="field-count note ${status.warning ? "warning" : ""}" id="count-${key}">${status.text}</span></div>`;
  }).join("")}</fieldset>`).join("");
}

function exam(section, session, mobileView = "question", zoom = 100) {
  if (Date.now() >= session.deadline && !session.done) return finishExam(section, session, true);
  const index = session.active;
  const question = papers[section][index];
  show(`<div class="exam">
    <header class="exam-top"><div><p class="note">${year} · ${subtitles[section]}</p><h1>${sectionNames[section]} · ${session.minutes}分</h1></div>
    <div class="exam-tools"><span class="note" id="time-label">残り時間</span><span class="timer" role="timer" aria-labelledby="time-label"></span>
    <button id="leave-pm">メニュー</button><button class="primary" id="submit-pm">解答を終了</button></div></header>
    <nav class="exam-tabs" aria-label="選択した問題">${session.questions.map(questionIndex => `
      <button data-exam-question="${questionIndex}" aria-pressed="${questionIndex === index}">問${questionIndex + 1}</button>`).join("")}
      <span class="note" id="draft-status">${storageFailed ? restoreNote() : "この端末に自動保存"}</span></nav>
    <div class="mobile-tabs" aria-label="表示切替">
      <button data-view-select="question" aria-pressed="${mobileView === "question"}">問題文</button>
      <button data-view-select="answer" aria-pressed="${mobileView === "answer"}">解答用紙</button></div>
    <div class="exam-columns" data-view="${mobileView}">
      <section class="pane question-pane" aria-labelledby="question-pane-title">
        <header class="pane-head"><h2 id="question-pane-title">問題文 · 問${index + 1}</h2>
          <button id="zoom">問題文の拡大 ${zoom}%</button></header>
        <div class="pane-body" id="problem-content" tabindex="0" style="--zoom: ${zoom}%">
        ${question.pages.map(([page, height]) => `<img class="exam-page" src="assets/${section}-p${page}.webp"
          width="1200" height="${height}" alt="問${index + 1}の問題冊子 ${page}ページ">`).join("")}
        ${section === "pm2" ? `<p class="source">${external(official(section, "qs", 3), "IPA 業務概要の記入方法")}</p>` : ""}
        <p class="source">${source(section, index + 1)} · 問題冊子から該当ページを切り出して掲載</p>
        </div>
      </section>
      <section class="pane answer-pane" aria-labelledby="answer-pane-title">
        <header class="pane-head"><h2 id="answer-pane-title">解答用紙 · 問${index + 1}</h2><span class="note">改行を除いて計数</span></header>
        <div class="pane-body">${section === "pm2" ? '<p class="note essay-note">業務概要は練習用の入力欄です。</p>' : ""}${answerFields(question, index, session.answers)}</div>
      </section>
    </div></div>`);
  const timer = app.querySelector(".timer");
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
  };
  tick();
  if (session.done) return;

  for (const field of question.groups.flatMap(group => group.fields)) {
    const key = answerKey(index, field);
    const input = document.querySelector(`#answer-${key}`);
    const counter = document.querySelector(`#count-${key}`);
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
      if (isComposing) return;
      session.answers[key] = input.value;
      save(section, session);
      if (storageFailed) document.querySelector("#draft-status").textContent = restoreNote();
    };
    input.addEventListener("input", event => storeAnswer(event.isComposing));
    input.addEventListener("compositionend", () => storeAnswer(false));
  }

  app.querySelectorAll("[data-exam-question]").forEach(button => {
    button.onclick = () => {
      const selected = Number(button.dataset.examQuestion);
      if (selected === index) return;
      session.active = selected;
      save(section, session);
      exam(section, session, mobileView, zoom);
      app.querySelector(`[data-exam-question="${selected}"]`).focus();
    };
  });
  app.querySelectorAll("[data-view-select]").forEach(button => {
    button.onclick = () => {
      mobileView = button.dataset.viewSelect;
      app.querySelector(".exam-columns").dataset.view = mobileView;
      app.querySelectorAll("[data-view-select]").forEach(toggle => toggle.setAttribute("aria-pressed", toggle === button));
    };
  });
  document.querySelector("#zoom").onclick = event => {
    zoom = zoom === 160 ? 100 : zoom + 30;
    document.querySelector("#problem-content").style.setProperty("--zoom", `${zoom}%`);
    event.currentTarget.textContent = `問題文の拡大 ${zoom}%`;
  };
  document.querySelector("#leave-pm").onclick = async () => {
    if (await choose("メニューへ戻りますか？", "答案は保存され、残り時間の経過は続きます。") && !session.done) afternoonSetup(section);
  };
  document.querySelector("#submit-pm").onclick = async () => {
    const incomplete = session.questions.flatMap(id => papers[section][id].groups.flatMap(group => group.fields)
      .filter(field => characters(session.answers[answerKey(id, field)] || "").length < (field.min || 1))).length;
    const message = incomplete ? `未入力または下限字数に達していない欄が${incomplete}件あります。` : "現在の答案を保存して、振り返り画面を表示します。";
    if (await choose("解答を終了しますか？", message) && !session.done) finishExam(section, session, false);
  };
}

function finishExam(section, session, expired) {
  if (session.done) return;
  if (dialog.open) dialog.close("expired");
  session.done = true;
  session.expired = expired;
  save(section, session);
  afternoonReview(section, session);
}

function afternoonReview(section, session) {
  const paper = papers[section];
  show(`<div class="wrap screen">${heading(section, session.expired ? "制限時間に達したため、保存済みの答案を表示しています。" : "演習を終了しました。自分の答案とIPAの資料を照らし合わせて確認できます。")}
    <div class="review-panel">
      <section class="surface"><h2>あなたの答案</h2>
      ${session.questions.map(index => `<h3>問${index + 1} · ${paper[index].title}</h3>
        ${paper[index].groups.flatMap(group => group.fields.map(field => {
          const value = session.answers[answerKey(index, field)] || "";
          const status = fieldStatus(field, value);
          return `<div class="review-item"><strong>${field.label}</strong> <span class="note">${status.text}</span>
            <p>${value ? escape(value) : "未入力"}</p></div>`;
        })).join("")}
      `).join("")}</section>
      <aside class="surface"><h2>IPAの公表資料</h2><div class="review-links">
      ${session.questions.map(index => `<section><h3>問${index + 1}</h3><p>
        ${external(official(section, "ans", paper[index].answerPage), section === "pm1" ? "解答例・出題趣旨" : "出題趣旨")} ·
        ${external(official(section, "cmnt", paper[index].commentPage), "採点講評")}</p>
        <p>${external(official(section, "qs", paper[index].pages[0][0]), "問題冊子")}</p></section>`).join("")}
      </div><p class="source">PDFが別タブで開きます。</p></aside>
    </div><button id="back-pm">科目メニューに戻る</button></div>`);
  document.querySelector("#back-pm").onclick = () => afternoonSetup(section);
}

function route() {
  const section = location.hash.slice(1);
  document.querySelectorAll(".site-header nav a").forEach(link => {
    if (link.hash === location.hash) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
    link.onclick = () => { if (link.hash === location.hash) route(); };
  });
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
route();

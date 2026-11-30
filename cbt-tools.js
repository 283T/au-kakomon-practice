const markerColors = { red: "#e34e60", blue: "#4594ef", yellow: "#ffd627" };

export function problemToolbar(zoom, id) {
  return `<div class="problem-tools" aria-label="問題文の表示とマーカー">
    <label for="${id}-zoom">拡大・縮小</label>
    <input id="${id}-zoom" data-problem-zoom type="range" min="70" max="210" step="5" value="${zoom}">
    <output class="zoom-value" for="${id}-zoom">${zoom}%</output>
    <div class="marker-controls" role="group" aria-label="マーカー">
      <button type="button" data-marker="pointer" aria-pressed="true">ポインター</button>
      ${Object.keys(markerColors).map((color, index) =>
        `<button type="button" class="marker-color" data-marker="${color}" aria-pressed="false" aria-label="${["赤", "青", "黄"][index]}のマーカー"><span></span></button>`).join("")}
      <button type="button" data-marker="eraser" aria-pressed="false">消しゴム</button>
      <label for="${id}-marker-width">太さ</label>
      <input id="${id}-marker-width" data-marker-width type="range" min="8" max="48" step="4" value="24">
      <button type="button" data-clear-marks>クリア</button>
    </div>
  </div>`;
}

export function problemPages(assets, section, index, pages) {
  return pages.map(([page, height]) => `<div class="problem-page">
    <img src="${assets}/${section}-p${page}.webp" width="1200" height="${height}" draggable="false"
      alt="問${index + 1}の問題冊子 ${page}ページ">
    <canvas data-page="${page}" width="1200" height="${height}" aria-hidden="true"></canvas>
  </div>`).join("");
}

export function bindProblem(root, marks, onSave, onZoom = () => {}) {
  const area = root.querySelector(".problem-content");
  const zoom = root.querySelector("[data-problem-zoom]");
  const output = root.querySelector(".zoom-value");
  const brush = root.querySelector("[data-marker-width]");
  const tools = root.querySelectorAll("[data-marker]");
  const canvases = Array.from(root.querySelectorAll("canvas[data-page]"));
  let mode = "pointer";

  zoom.oninput = () => {
    area.style.setProperty("--zoom", zoom.value + "%");
    output.value = zoom.value + "%";
    onZoom(Number(zoom.value));
  };
  tools.forEach(tool => {
    tool.onclick = () => {
      mode = tool.dataset.marker;
      area.dataset.markerMode = mode;
      tools.forEach(button => button.setAttribute("aria-pressed", button === tool));
    };
  });

  const redraw = (canvas, preview) => {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalAlpha = .4;
    for (const stroke of [...(marks[canvas.dataset.page] || []), ...(preview ? [preview] : [])]) {
      const [first, ...rest] = stroke.points;
      ctx.strokeStyle = markerColors[stroke.color];
      ctx.lineWidth = stroke.width;
      ctx.beginPath();
      ctx.moveTo(...first);
      for (const point of rest) ctx.lineTo(...point);
      if (!rest.length) ctx.lineTo(first[0] + .01, first[1]);
      ctx.stroke();
    }
  };
  root.querySelector("[data-clear-marks]").onclick = () => {
    for (const canvas of canvases) {
      delete marks[canvas.dataset.page];
      redraw(canvas);
    }
    onSave();
  };

  const coordinate = (event, canvas) => {
    const rect = canvas.getBoundingClientRect();
    return [
      Math.round(Math.max(0, Math.min(canvas.width, (event.clientX - rect.left) * canvas.width / rect.width))),
      Math.round(Math.max(0, Math.min(canvas.height, (event.clientY - rect.top) * canvas.height / rect.height))),
    ];
  };
  const distance = ([x, y], [ax, ay], [bx, by]) => {
    const dx = bx - ax;
    const dy = by - ay;
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / lengthSquared)) : 0;
    return Math.hypot(x - ax - t * dx, y - ay - t * dy);
  };
  for (const canvas of canvases) {
    const page = canvas.dataset.page;
    let stroke;
    let pointer;
    let erased = false;
    const erase = point => {
      const lines = marks[page] || [];
      const remaining = lines.filter(line => !line.points.some((end, i) =>
        distance(point, line.points[Math.max(0, i - 1)], end) <= (line.width + Number(brush.value)) / 2));
      if (lines.length === remaining.length) return;
      marks[page] = remaining;
      erased = true;
      redraw(canvas);
    };
    redraw(canvas);
    canvas.onpointerdown = event => {
      if (mode === "pointer" || event.button !== 0 || pointer !== undefined) return;
      pointer = event.pointerId;
      canvas.setPointerCapture(pointer);
      const point = coordinate(event, canvas);
      if (mode === "eraser") erase(point);
      else {
        stroke = { color: mode, width: Number(brush.value), points: [point] };
        redraw(canvas, stroke);
      }
    };
    canvas.onpointermove = event => {
      if (event.pointerId !== pointer) return;
      const point = coordinate(event, canvas);
      if (!stroke) return erase(point);
      if (stroke.points.length < 600 && distance(point, stroke.points.at(-1), stroke.points.at(-1)) >= 4) {
        stroke.points.push(point);
        redraw(canvas, stroke);
      }
    };
    const finish = event => {
      if (event.pointerId !== pointer) return;
      if (stroke) {
        const lines = marks[page] ||= [];
        if (lines.length < 150) lines.push(stroke);
        onSave();
      } else if (erased) onSave();
      pointer = undefined;
      stroke = undefined;
      erased = false;
      redraw(canvas);
    };
    canvas.onpointerup = finish;
    canvas.onpointercancel = finish;
    canvas.onlostpointercapture = finish;
  }
}

export function bindDivider(columns, onChange) {
  const divider = columns.querySelector(".splitter");
  let pointer;
  const set = raw => {
    const ratio = Math.min(75, Math.max(25, Math.round(raw)));
    columns.style.setProperty("--split", ratio + "%");
    divider.setAttribute("aria-valuenow", ratio);
    onChange(ratio);
  };
  divider.onkeydown = event => {
    const offsets = { ArrowLeft: -3, ArrowRight: 3, Home: -100, End: 100 };
    if (!(event.key in offsets)) return;
    event.preventDefault();
    set(Number(divider.getAttribute("aria-valuenow")) + offsets[event.key]);
  };
  divider.onpointerdown = event => {
    if (event.button !== 0) return;
    pointer = event.pointerId;
    divider.setPointerCapture(pointer);
  };
  divider.onpointermove = event => {
    if (event.pointerId !== pointer) return;
    const rect = columns.getBoundingClientRect();
    set((event.clientX - rect.left) * 100 / rect.width);
  };
  divider.onlostpointercapture = () => { pointer = undefined; };
}

export function calculatorMarkup() {
  return `<output class="calculator-output" aria-live="polite">0</output><div class="calculator-keys">
    ${["AC", "±", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "0", ".", "⌫", "="]
      .map(key => `<button type="button" data-calc="${key}" ${key === "⌫" ? 'aria-label="1文字削除"' : ""}>${key}</button>`).join("")}
  </div>`;
}

export function bindCalculator(panel, state) {
  const output = panel.querySelector(".calculator-output");
  const operations = { "+": (a, b) => a + b, "−": (a, b) => a - b, "×": (a, b) => a * b, "÷": (a, b) => a / b };
  const reset = () => Object.assign(state, { entry: "0", left: null, op: null, replace: true });
  const setNumber = number => {
    state.entry = Number.isFinite(number) ? String(Number(number.toPrecision(12))) : "エラー";
  };
  panel.onclick = event => {
    const key = event.target.closest("[data-calc]")?.dataset.calc;
    if (!key) return;
    if (key === "AC" || state.entry === "エラー") reset();
    if (/^[0-9.]$/.test(key)) {
      if (state.replace || state.entry === "0" && key !== ".") state.entry = key === "." ? "0." : key;
      else if (state.entry.length < 14 && (key !== "." || !state.entry.includes("."))) state.entry += key;
      state.replace = false;
    } else if (key === "⌫" && !state.replace) {
      state.entry = state.entry.slice(0, -1);
      if (!state.entry || state.entry === "-") state.entry = "0";
    } else if (key === "±" || key === "%") {
      setNumber(Number(state.entry) * (key === "±" ? -1 : .01));
    } else if (key === "=" || operations[key]) {
      if (state.op && !state.replace) setNumber(operations[state.op](state.left, Number(state.entry)));
      state.left = Number(state.entry);
      state.op = key === "=" ? null : key;
      state.replace = true;
    }
    output.value = state.entry;
  };
  output.value = state.entry;
}

export function bindFloatingPanel(panel, trigger, prepare) {
  const close = () => {
    panel.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    trigger.focus();
  };
  trigger.onclick = () => {
    if (!panel.hidden) return close();
    prepare?.();
    panel.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    panel.querySelector("[data-panel-focus]").focus();
  };
  panel.querySelector("[data-close-panel]").onclick = close;
  panel.onkeydown = event => {
    if (event.key === "Escape") close();
  };
  const handle = panel.querySelector(".floating-head");
  let drag;
  handle.onpointerdown = event => {
    if (event.button !== 0 || event.target.closest("button") || window.innerWidth <= 720) return;
    const rect = panel.getBoundingClientRect();
    drag = { id: event.pointerId, offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
    handle.setPointerCapture(drag.id);
  };
  handle.onpointermove = event => {
    if (drag?.id !== event.pointerId) return;
    panel.style.left = Math.max(0, Math.min(window.innerWidth - panel.offsetWidth, event.clientX - drag.offsetX)) + "px";
    panel.style.top = Math.max(0, Math.min(window.innerHeight - handle.offsetHeight, event.clientY - drag.offsetY)) + "px";
    panel.style.right = "auto";
  };
  handle.onlostpointercapture = () => { drag = undefined; };
}

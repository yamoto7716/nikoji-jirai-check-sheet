const STORAGE_KEY = "sokosoko-jirai-checksheet-v2";
const CHOICES = ["◎", "○", "△", "×"];

const sheets = [
  {
    number: 1,
    title: "そこそこ細かい地雷チェックシート①",
    rows: [
      "自PCが殺人を犯す",
      "他PCが殺人を犯す",
      "NPCが殺人を犯す",
      "自PCが殺人を強要される",
      "他PCが殺人を強要される",
      "自PCが殺人以外の犯罪行為をする",
      "他PCが殺人以外の犯罪行為をする",
      "NPCが殺人以外の犯罪行為をする",
      "自PCが殺人以外の犯罪行為を強要される",
      "他PCが殺人以外の犯罪行為を強要される",
      "自PCがペットになり得る動物（犬猫など）を殺す",
      "他PCがペットになり得る動物（犬猫など）を殺す",
      "NPCがペットになり得る動物（犬猫など）を殺す",
      "自PCがペットになりにくい動物（熊鹿など）を殺す",
      "他PCがペットになりにくい動物（熊鹿など）を殺す",
      "NPCがペットになりにくい動物（熊鹿など）を殺す",
      "自PCがカニバリズムをする",
      "他PCがカニバリズムをする",
      "NPCがカニバリズムをする",
      "自PCの感情を指定される",
      "自PCが責め立てられる",
      "他PCが責め立てられる",
      "NPCが責め立てられる",
      "自PCが裏切る",
      "他PCが裏切る",
      "NPCが裏切る",
      "自PCの四肢欠損",
      "他PCの四肢欠損",
      "NPCの四肢欠損",
      "自PCが偽物と入れ替わる",
      "他PCが偽物と入れ替わる",
      "NPCが偽物と入れ替わる"
    ]
  },
  {
    number: 2,
    title: "そこそこ細かい地雷チェックシート②",
    rows: [
      "自PCが実は人外である",
      "他PCが実は人外である",
      "NPCが実は人外である",
      "自PCの人外化",
      "他PCの人外化",
      "NPCの人外化",
      "自PCの男装",
      "他PCの男装",
      "NPCの男装",
      "自PCの女装",
      "他PCの女装",
      "NPCの女装",
      "自PCが性別を偽る",
      "他PCが性別を偽る",
      "NPCが性別を偽る",
      "自PCが男体化する",
      "他PCが男体化する",
      "NPCが男体化する",
      "自PCが女体化する",
      "他PCが女体化する",
      "NPCが女体化する",
      "__GAP__",
      "PCの確定ロスト",
      "NPCの確定ロスト",
      "出目によるロスト"
    ]
  },
  {
    number: 3,
    title: "そこそこ細かい地雷チェックシート③",
    rows: [
      "自PCから他PCへの恋愛感情を事前に指定される",
      "他PCから自PCへの恋愛感情を事前に指定される",
      "自PCからNPCへの恋愛感情を事前に指定される",
      "NPCから自PCへの恋愛感情を事前に指定される",
      "PC同士のHL",
      "NPC同士のHL",
      "PCとNPCのHL",
      "PC同士のBL",
      "NPC同士のBL",
      "PCとNPCのBL",
      "PC同士のGL",
      "NPC同士のGL",
      "PCとNPCのGL",
      "__GAP__",
      "実在する事件を扱う内容",
      "実在の病気（身体に関するもの）を扱う内容",
      "実在の病気（精神疾患）を扱う内容",
      "架空の病気を扱う内容",
      "人形の描写",
      "虫の描写"
    ],
    freeSpace: true
  }
];

const defaultState = {
  respondentName: "",
  pcName: "",
  freeText: "",
  answers: {}
};

let state = loadState();

const pagesContainer = document.getElementById("pagesContainer");
const respondentName = document.getElementById("respondentName");
const pcName = document.getElementById("pcName");
const answeredCount = document.getElementById("answeredCount");
const unansweredCount = document.getElementById("unansweredCount");
const exportButton = document.getElementById("exportButton");
const resetButton = document.getElementById("resetButton");

init();

function init() {
  respondentName.value = state.respondentName;
  pcName.value = state.pcName;

  respondentName.addEventListener("input", () => {
    state.respondentName = respondentName.value;
    saveState();
    updateSheetNames();
  });

  pcName.addEventListener("input", () => {
    state.pcName = pcName.value;
    saveState();
    updateSheetNames();
  });

  exportButton.addEventListener("click", exportResultImage);
  resetButton.addEventListener("click", resetAll);

  renderSheets();
  updateStatus();
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return structuredCloneSafe(defaultState);

    const parsed = JSON.parse(saved);

    return {
      respondentName: parsed.respondentName || "",
      pcName: parsed.pcName || "",
      freeText: parsed.freeText || "",
      answers: parsed.answers || {}
    };
  } catch (error) {
    console.warn("保存データを読み込めませんでした。", error);
    return structuredCloneSafe(defaultState);
  }
}

function structuredCloneSafe(value) {
  return JSON.parse(JSON.stringify(value));
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function makeKey(sheetNumber, rowText) {
  return `${sheetNumber}::${rowText}`;
}

function questionKeys() {
  const result = [];

  for (const sheet of sheets) {
    for (const row of sheet.rows) {
      if (row !== "__GAP__") {
        result.push(makeKey(sheet.number, row));
      }
    }
  }

  return result;
}

function renderSheets() {
  pagesContainer.innerHTML = "";

  for (const sheet of sheets) {
    const page = document.createElement("section");
    page.className = "sheet-page";
    page.dataset.sheetNumber = String(sheet.number);

    const nameLine = document.createElement("div");
    nameLine.className = "sheet-name-line";
    nameLine.innerHTML = `
      <span class="sheet-respondent-name"></span>
      <span class="sheet-pc-name"></span>
    `;
    page.appendChild(nameLine);

    const title = document.createElement("h2");
    title.className = "sheet-title";
    title.textContent = sheet.title;
    page.appendChild(title);

    const table = document.createElement("div");
    table.className = "sheet-table";

    const head = document.createElement("div");
    head.className = "table-head";
    head.innerHTML = `
      <div></div>
      <div class="head-options" aria-hidden="true">
        <span>◎</span>
        <span>○</span>
        <span>△</span>
        <span>×</span>
      </div>
    `;
    table.appendChild(head);

    let hasVisibleRow = false;

    for (const rowText of sheet.rows) {
      if (rowText === "__GAP__") {
        const gap = document.createElement("div");
        gap.className = "section-gap";
        table.appendChild(gap);
        hasVisibleRow = false;
        continue;
      }

      const key = makeKey(sheet.number, rowText);
      const selected = state.answers[key] || "";

      const row = document.createElement("div");
      row.className = `check-row${selected ? "" : " is-unanswered"}`;

      if (!hasVisibleRow) {
        row.style.borderTop = "1px solid var(--line)";
        hasVisibleRow = true;
      }

      const label = document.createElement("div");
      label.className = "row-label";
      label.textContent = rowText;

      if (!selected) {
        const unanswered = document.createElement("span");
        unanswered.className = "unanswered-text";
        unanswered.textContent = "未選択";
        label.appendChild(unanswered);
      }

      const optionGroup = document.createElement("div");
      optionGroup.className = "option-group";

      for (const choice of CHOICES) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `option-button${selected === choice ? " selected" : ""}`;
        button.setAttribute("aria-label", `${rowText}：${choice}`);
        button.title = choice;

        button.addEventListener("click", () => {
          state.answers[key] = choice;
          saveState();
          renderSheets();
          updateStatus();
        });

        optionGroup.appendChild(button);
      }

      row.appendChild(label);
      row.appendChild(optionGroup);
      table.appendChild(row);
    }

    page.appendChild(table);

    if (sheet.freeSpace) {
      const freeSpace = document.createElement("div");
      freeSpace.className = "free-space";

      const freeSpaceTitle = document.createElement("h3");
      freeSpaceTitle.className = "free-space-title";
      freeSpaceTitle.textContent = "フリースペース";

      const textarea = document.createElement("textarea");
      textarea.value = state.freeText;
      textarea.placeholder = "自由に記入してください";
      textarea.setAttribute("aria-label", "フリースペース");

      textarea.addEventListener("input", () => {
        state.freeText = textarea.value;
        saveState();
      });

      freeSpace.appendChild(freeSpaceTitle);
      freeSpace.appendChild(textarea);
      page.appendChild(freeSpace);
    }

    const credit = document.createElement("div");
    credit.className = "sheet-credit";
    credit.innerHTML = `<strong>くらげダイス / cpd</strong>　@c_p_d_trpg`;
    page.appendChild(credit);

    pagesContainer.appendChild(page);
  }

  updateSheetNames();
}

function updateSheetNames() {
  const displayRespondent = state.respondentName.trim() || "未記入";
  const displayPc = state.pcName.trim() || "未記入";

  document.querySelectorAll(".sheet-respondent-name").forEach((el) => {
    el.textContent = `回答者名：${displayRespondent}`;
  });

  document.querySelectorAll(".sheet-pc-name").forEach((el) => {
    el.textContent = `PC名：${displayPc}`;
  });
}

function updateStatus() {
  const keys = questionKeys();
  const answered = keys.filter((key) => Boolean(state.answers[key])).length;
  const total = keys.length;

  answeredCount.textContent = `${answered} / ${total}`;
  unansweredCount.textContent = String(total - answered);
}

function getUnansweredRows() {
  const result = [];

  for (const sheet of sheets) {
    for (const rowText of sheet.rows) {
      if (rowText === "__GAP__") continue;

      const key = makeKey(sheet.number, rowText);

      if (!state.answers[key]) {
        result.push({
          sheet: sheet.number,
          text: rowText
        });
      }
    }
  }

  return result;
}

function resetAll() {
  const ok = window.confirm(
    "回答者名・PC名・チェック内容・フリースペースをすべて消します。\nよろしいですか？"
  );

  if (!ok) return;

  state = structuredCloneSafe(defaultState);
  localStorage.removeItem(STORAGE_KEY);

  respondentName.value = "";
  pcName.value = "";

  renderSheets();
  updateStatus();
}

async function exportResultImage() {
  const unanswered = getUnansweredRows();

  let message = "";

  if (unanswered.length > 0) {
    message =
      `未選択の項目が ${unanswered.length} 件あります。\n` +
      "未選択の項目は、結果画像では空欄のまま出力されます。\n\n" +
      "このまま結果画像を出力しますか？";
  } else {
    message = "すべての項目に回答済みです。\n結果画像を出力しますか？";
  }

  if (!window.confirm(message)) {
    return;
  }

  exportButton.disabled = true;
  exportButton.textContent = "画像を作成中…";

  try {
    await document.fonts.ready;

    const canvas = createResultCanvas();
    const blob = await canvasToBlob(canvas);

    if (!blob) {
      throw new Error("PNGの生成に失敗しました。");
    }

    downloadBlob(blob, makeFileName());
  } catch (error) {
    console.error(error);
    window.alert(
      "画像の作成に失敗しました。\nブラウザを再読み込みして、もう一度お試しください。"
    );
  } finally {
    exportButton.disabled = false;
    exportButton.textContent = "結果画像を出力";
  }
}

function createResultCanvas() {
  const PAGE_WIDTH = 1448;
  const PAGE_HEIGHT = 2048;

  // フリースペースの文章を、③に入る分と続きページ分に分割する
  const tempCanvas = document.createElement("canvas");
  const tempCtx = tempCanvas.getContext("2d");

  const FREE_FONT =
    '22px "Yu Gothic", "YuGothic", "Hiragino Sans", "Noto Sans JP", sans-serif';
  const FREE_LINE_HEIGHT = 32;

  tempCtx.font = FREE_FONT;

  // ③のフリースペース枠
  const firstBoxInnerWidth = (1296 - 110) - 36;
  const firstBoxInnerHeight = 438 - 36;

  // ④以降の「続き」ページの大きなフリースペース枠
  const continuationInnerWidth = (1296 - 110) - 36;
  const continuationInnerHeight = 1580 - 36;

  const wrappedLines = wrapJapaneseLines(
    tempCtx,
    state.freeText || "",
    firstBoxInnerWidth
  );

  const firstCapacity = Math.max(
    1,
    Math.floor(firstBoxInnerHeight / FREE_LINE_HEIGHT)
  );

  const continuationCapacity = Math.max(
    1,
    Math.floor(continuationInnerHeight / FREE_LINE_HEIGHT)
  );

  const firstPageLines = wrappedLines.slice(0, firstCapacity);
  const remainingLines = wrappedLines.slice(firstCapacity);

  const continuationPages = [];

  for (let i = 0; i < remainingLines.length; i += continuationCapacity) {
    continuationPages.push(
      remainingLines.slice(i, i + continuationCapacity)
    );
  }

  // 通常は①②③の3ページ。
  // フリースペースが③に収まらない場合だけ④（必要なら⑤以降）を右側へ追加する。
  const totalPages = sheets.length + continuationPages.length;

  const canvas = document.createElement("canvas");
  canvas.width = PAGE_WIDTH * totalPages;
  canvas.height = PAGE_HEIGHT;

  const ctx = canvas.getContext("2d");

  // ①②③を横並びで描画
  for (let i = 0; i < sheets.length; i++) {
    ctx.save();
    ctx.translate(i * PAGE_WIDTH, 0);

    const freeLines =
      sheets[i].freeSpace ? firstPageLines : null;

    drawSheetPage(
      ctx,
      sheets[i],
      PAGE_WIDTH,
      PAGE_HEIGHT,
      freeLines
    );

    ctx.restore();
  }

  // フリースペースが長い場合は④以降を右へ追加
  continuationPages.forEach((lines, index) => {
    ctx.save();
    ctx.translate((sheets.length + index) * PAGE_WIDTH, 0);

    drawFreeSpaceContinuationPage(
      ctx,
      lines,
      4 + index,
      PAGE_WIDTH,
      PAGE_HEIGHT
    );

    ctx.restore();
  });

  return canvas;
}

function drawSheetPage(
  ctx,
  sheet,
  pageWidth,
  pageHeight,
  freeTextLines = null
) {
  ctx.save();

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, pageWidth, pageHeight);

  const tableLeft = 110;
  const tableRight = 1296;

  // 名前欄
  drawExportNames(ctx, tableLeft);

  // タイトル
  ctx.fillStyle = "#111111";
  ctx.font =
    '38px "Yu Gothic", "YuGothic", "Hiragino Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(sheet.title, pageWidth / 2, 142);

  // 選択肢見出し
  const optionCenters = [1087, 1147, 1207, 1267];

  ctx.font =
    '29px "Yu Gothic", "YuGothic", "Hiragino Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = "center";
  ctx.fillStyle = "#222222";

  CHOICES.forEach((choice, index) => {
    ctx.fillText(choice, optionCenters[index], 198);
  });

  // 行
  const startY = 226;
  const rowHeight = sheet.number === 1 ? 37.0 : 36.5;
  const gapHeight = 40;

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font =
    '24px "Yu Gothic", "YuGothic", "Hiragino Sans", "Noto Sans JP", sans-serif';

  let y = startY;
  let groupStart = true;

  for (const rowText of sheet.rows) {
    if (rowText === "__GAP__") {
      y += gapHeight;
      groupStart = true;
      continue;
    }

    if (groupStart) {
      drawLine(ctx, tableLeft, y, tableRight, y, "#b7b7b7", 1.5);
      groupStart = false;
    }

    const centerY = y + rowHeight / 2;

    ctx.fillStyle = "#171717";
    ctx.fillText(rowText, tableLeft + 10, centerY + 1);

    const key = makeKey(sheet.number, rowText);
    const selected = state.answers[key] || "";

    for (let i = 0; i < CHOICES.length; i++) {
      drawChoiceBox(
        ctx,
        optionCenters[i],
        centerY,
        selected === CHOICES[i]
      );
    }

    y += rowHeight;
    drawLine(ctx, tableLeft, y, tableRight, y, "#b7b7b7", 1.5);
  }

  // フリースペース
  if (sheet.freeSpace) {
    const freeTitleY = 1090;
    const freeBoxX = tableLeft;
    const freeBoxY = 1118;
    const freeBoxW = tableRight - tableLeft;
    const freeBoxH = 438;

    ctx.fillStyle = "#171717";
    ctx.font =
      '24px "Yu Gothic", "YuGothic", "Hiragino Sans", "Noto Sans JP", sans-serif';
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("フリースペース", tableLeft + 8, freeTitleY);

    ctx.strokeStyle = "#b7b7b7";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(freeBoxX, freeBoxY, freeBoxW, freeBoxH);

    const lines =
      freeTextLines !== null
        ? freeTextLines
        : wrapFreeTextForExport(ctx, state.freeText || "", freeBoxW - 36);

    if (lines.length > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(freeBoxX + 12, freeBoxY + 12, freeBoxW - 24, freeBoxH - 24);
      ctx.clip();

      ctx.fillStyle = "#222222";
      ctx.font =
        '22px "Yu Gothic", "YuGothic", "Hiragino Sans", "Noto Sans JP", sans-serif';
      ctx.textAlign = "left";
      ctx.textBaseline = "top";

      drawWrappedLines(
        ctx,
        lines,
        freeBoxX + 18,
        freeBoxY + 18,
        32,
        freeBoxH - 36
      );

      ctx.restore();
    }
  }

  drawExportCredit(ctx);
  ctx.restore();
}

function drawFreeSpaceContinuationPage(
  ctx,
  lines,
  pageNumber,
  pageWidth,
  pageHeight
) {
  ctx.save();

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, pageWidth, pageHeight);

  const tableLeft = 110;
  const tableRight = 1296;

  drawExportNames(ctx, tableLeft);

  ctx.fillStyle = "#111111";
  ctx.font =
    '38px "Yu Gothic", "YuGothic", "Hiragino Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(
    `そこそこ細かい地雷チェックシート${toCircledNumber(pageNumber)}`,
    pageWidth / 2,
    142
  );

  ctx.fillStyle = "#171717";
  ctx.font =
    '24px "Yu Gothic", "YuGothic", "Hiragino Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = "left";
  ctx.fillText("フリースペース（続き）", tableLeft + 8, 204);

  const boxX = tableLeft;
  const boxY = 230;
  const boxW = tableRight - tableLeft;
  const boxH = 1580;

  ctx.strokeStyle = "#b7b7b7";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.save();
  ctx.beginPath();
  ctx.rect(boxX + 12, boxY + 12, boxW - 24, boxH - 24);
  ctx.clip();

  ctx.fillStyle = "#222222";
  ctx.font =
    '22px "Yu Gothic", "YuGothic", "Hiragino Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  drawWrappedLines(
    ctx,
    lines,
    boxX + 18,
    boxY + 18,
    32,
    boxH - 36
  );

  ctx.restore();

  drawExportCredit(ctx);
  ctx.restore();
}

function drawExportNames(ctx, tableLeft) {
  ctx.fillStyle = "#666666";
  ctx.font =
    '18px "Yu Gothic", "YuGothic", "Hiragino Sans", "Noto Sans JP", sans-serif';
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  const respondentText = state.respondentName.trim() || "未記入";
  const pcText = state.pcName.trim() || "未記入";

  ctx.fillText(`回答者名：${respondentText}`, tableLeft, 62);
  ctx.fillText(`PC名：${pcText}`, 520, 62);
}

function drawExportCredit(ctx) {
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  ctx.fillStyle = "#222222";
  ctx.font =
    '23px "Yu Gothic", "YuGothic", "Hiragino Sans", "Noto Sans JP", sans-serif';
  ctx.fillText("くらげダイス / cpd", 850, 1968);

  ctx.fillStyle = "#aaaaaa";
  ctx.fillText("@c_p_d_trpg", 1117, 1968);
}

function toCircledNumber(number) {
  const circled = {
    1: "①",
    2: "②",
    3: "③",
    4: "④",
    5: "⑤",
    6: "⑥",
    7: "⑦",
    8: "⑧",
    9: "⑨",
    10: "⑩"
  };

  return circled[number] || `(${number})`;
}

function wrapFreeTextForExport(ctx, text, maxWidth) {
  const oldFont = ctx.font;

  ctx.font =
    '22px "Yu Gothic", "YuGothic", "Hiragino Sans", "Noto Sans JP", sans-serif';

  const lines = wrapJapaneseLines(ctx, text, maxWidth);

  ctx.font = oldFont;
  return lines;
}

function wrapJapaneseLines(ctx, text, maxWidth) {
  if (!text) return [];

  const paragraphs = text.replace(/\r\n/g, "\n").split("\n");
  const lines = [];

  for (const paragraph of paragraphs) {
    if (paragraph === "") {
      lines.push("");
      continue;
    }

    let line = "";

    for (const char of paragraph) {
      const testLine = line + char;

      if (line && ctx.measureText(testLine).width > maxWidth) {
        lines.push(line);
        line = char;
      } else {
        line = testLine;
      }
    }

    if (line) {
      lines.push(line);
    }
  }

  return lines;
}

function drawWrappedLines(
  ctx,
  lines,
  x,
  y,
  lineHeight,
  maxHeight
) {
  const maxLines = Math.max(1, Math.floor(maxHeight / lineHeight));

  lines.slice(0, maxLines).forEach((line, index) => {
    ctx.fillText(line, x, y + index * lineHeight);
  });
}

function drawLine(ctx, x1, y1, x2, y2, color, width) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

function drawChoiceBox(ctx, centerX, centerY, selected) {
  const size = 21;
  const x = centerX - size / 2;
  const y = centerY - size / 2;

  ctx.save();

  if (selected) {
    ctx.fillStyle = "#202020";
    ctx.fillRect(x, y, size, size);
    ctx.strokeStyle = "#202020";
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x, y, size, size);
    ctx.strokeStyle = "#c6c6c6";
  }

  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, size, size);
  ctx.restore();
}

function canvasToBlob(canvas) {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, "image/png");
  });
}

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

function makeFileName() {
  const clean = (text) =>
    text
      .trim()
      .replace(/[\\/:*?"<>|]/g, "_")
      .replace(/\s+/g, "_")
      .slice(0, 30);

  const respondent = clean(state.respondentName);
  const pc = clean(state.pcName);

  if (respondent && pc) {
    return `地雷チェックシート_${respondent}_${pc}.png`;
  }

  if (respondent) {
    return `地雷チェックシート_${respondent}.png`;
  }

  if (pc) {
    return `地雷チェックシート_${pc}.png`;
  }

  return "地雷チェックシート.png";
}

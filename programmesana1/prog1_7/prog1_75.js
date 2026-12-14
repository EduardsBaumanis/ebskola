"use strict";

// 7.5 piemērs: izklājlapa "7.5 Aptauja" ar lapām Atbildes un Kopsavilkums, pielāgotā funkcija
// =PUNKTI() kolonnā E un gatavais Code.gs. Izvēlne ebSkola → Apkopot dara to pašu, ko apkopot():
// nolasa getDataRange() (līdz pēdējai rindai, kurā kaut kas ir, arī SUM rindai), skaita atbildes
// un ar appendRow raksta lapā Kopsavilkums. Koda pogas maina Code.gs, datu pogas maina lapu Atbildes.
const p75Sheet = document.getElementById("p75-sheet");

if (p75Sheet) {
  const grid = document.getElementById("p75-grid");
  const fx = document.getElementById("p75-fx");
  const menuButton = document.getElementById("p75-menu-btn");
  const menu = document.getElementById("p75-menu");
  const tabAnswers = document.getElementById("p75-tab-atbildes");
  const tabSummary = document.getElementById("p75-tab-kops");
  const codeView = document.getElementById("p75-code");
  const log = document.getElementById("p75-log");
  const dataButtons = document.querySelectorAll("[data-p75-data]");
  const setButtons = document.querySelectorAll("[data-p75-set]");
  const runButtons = document.querySelectorAll("[data-p75-run]");

  const START = [
    ["2026-11-20 10:01", "Anna", "Ļoti patīk", "Vairāk līmeņu"],
    ["2026-11-20 10:03", "Jānis", "Patīk", "Ātrāks taimeris"],
    ["2026-11-20 10:04", "Marta", "Ļoti patīk", "Labs dizains"],
    ["2026-11-20 10:06", "Pēteris", "Nepatīk", "Pārāk grūti"],
    ["2026-11-20 10:07", "Līga", "Patīk", "Pievienot skaņu"],
    ["2026-11-20 10:09", "Kārlis", "Ļoti patīk", "Vairāk jautājumu"],
    ["2026-11-20 10:10", "Elza", "Patīk", "Lielāki burti"],
    ["2026-11-20 10:12", "Roberts", "Nepatīk", "Garlaicīgi"]
  ];
  const ATBILDES = ["Ļoti patīk", "Patīk", "Nepatīk"];

  const state = {
    clear: "ja",     // lapa.clear() pirms appendRow
    tukss: "ja",     // if (atbilde === '') continue;
    atbildes: "ja"   // ATBILDES saraksts un 'Cits'
  };
  // Lapas Atbildes rindas 2.–…: [laiks, vārds, atbilde, ieteikums, irFormula]; irFormula = E šūnā ir =PUNKTI(Cn).
  let rows = [];
  let summary = null;     // lapa Kopsavilkums: rindu saraksts vai null, ja tās vēl nav
  let tab = "atbildes";

  function startRows(withIlze) {
    rows = START.map(function (row) { return row.concat([true]); });
    if (withIlze) { rows.splice(3, 0, ["", "Ilze", "patīk", "", false]); }
  }

  function code() {
    const lines = [
      "function PUNKTI(atbilde) {",
      "  if (atbilde === 'Ļoti patīk') {",
      "    return 3;",
      "  }",
      "  if (atbilde === 'Patīk') {",
      "    return 2;",
      "  }",
      "  if (atbilde === 'Nepatīk') {",
      "    return 1;",
      "  }",
      "  return 0;",
      "}",
      "",
      "const KOLONNA = 2;   // 0 = A, 1 = B, 2 = C"
    ];
    if (state.atbildes === "ja") { lines.push("const ATBILDES = ['Ļoti patīk', 'Patīk', 'Nepatīk'];"); }
    lines.push(
      "",
      "function apkopot() {",
      "  const tabula = SpreadsheetApp.getActiveSpreadsheet();",
      "  const dati = tabula.getSheetByName('Atbildes').getDataRange().getValues();",
      "  let skaits = {};",
      "  for (let i = 1; i < dati.length; i++) {",
      "    let atbilde = dati[i][KOLONNA];"
    );
    if (state.tukss === "ja") { lines.push("    if (atbilde === '') {", "      continue;", "    }"); }
    if (state.atbildes === "ja") { lines.push("    if (!ATBILDES.includes(atbilde)) {", "      atbilde = 'Cits';", "    }"); }
    lines.push(
      "    if (skaits[atbilde] === undefined) {",
      "      skaits[atbilde] = 0;",
      "    }",
      "    skaits[atbilde] += 1;",
      "  }",
      "  let lapa = tabula.getSheetByName('Kopsavilkums');",
      "  if (lapa === null) {",
      "    lapa = tabula.insertSheet('Kopsavilkums');",
      "  }"
    );
    if (state.clear === "ja") { lines.push("  lapa.clear();"); }
    lines.push(
      "  lapa.appendRow(['Atbilde', 'Skaits']);",
      "  for (let atbilde in skaits) {",
      "    lapa.appendRow([atbilde, skaits[atbilde]]);",
      "  }",
      "}",
      "",
      "function onOpen() {",
      "  SpreadsheetApp.getUi()",
      "    .createMenu('ebSkola')",
      "    .addItem('Apkopot', 'apkopot')",
      "    .addToUi();",
      "}"
    );
    return lines;
  }

  function punkti(atbilde) {
    if (atbilde === "Ļoti patīk") { return 3; }
    if (atbilde === "Patīk") { return 2; }
    if (atbilde === "Nepatīk") { return 1; }
    return 0;
  }

  // Tas pats, ko getDataRange().getValues() kolonnai C: visas rindas līdz pēdējai, kurā kaut kas ir.
  // SUM rinda zem atbildēm arī ir diapazonā, un tās C šūna ir ''.
  function columnC() {
    return rows.map(function (row) { return row[2]; }).concat([""]);
  }

  // Ja šūnā ierakstīts skaitlis, Sheets to glabā kā skaitli, un atslēga ir skaitļa teksts.
  function sheetValue(text) {
    return /^\s*-?\d+(\.\d+)?\s*$/.test(text) ? String(Number(text)) : text;
  }

  // apkopot(): skaits ir objekts. for…in vispirms dod veselu skaitļu atslēgas augošā secībā,
  // pārējās - to pievienošanas secībā.
  function apkopot() {
    const order = [];
    const skaits = {};
    columnC().forEach(function (value) {
      let atbilde = sheetValue(value);
      if (state.tukss === "ja" && atbilde === "") { return; }
      if (state.atbildes === "ja" && ATBILDES.indexOf(atbilde) === -1) { atbilde = "Cits"; }
      if (!Object.prototype.hasOwnProperty.call(skaits, atbilde)) {
        skaits[atbilde] = 0;
        order.push(atbilde);
      }
      skaits[atbilde] += 1;
    });
    const isIndex = function (key) { return /^(0|[1-9]\d*)$/.test(key) && Number(key) < 4294967295; };
    const keys = order.filter(isIndex).sort(function (a, b) { return Number(a) - Number(b); })
      .concat(order.filter(function (key) { return !isIndex(key); }));
    if (summary === null || state.clear === "ja") { summary = []; }
    summary.push(["Atbilde", "Skaits"]);
    keys.forEach(function (atbilde) { summary.push([atbilde, skaits[atbilde]]); });
  }

  function cell(tag, text, className) {
    const element = document.createElement(tag);
    if (text !== undefined) { element.textContent = text; }
    if (className) { element.className = className; }
    return element;
  }

  function header(columns) {
    const thead = document.createElement("thead");
    const tr = document.createElement("tr");
    tr.appendChild(cell("th", ""));
    columns.forEach(function (letter) { tr.appendChild(cell("th", letter)); });
    thead.appendChild(tr);
    return thead;
  }

  function emptyRow(nr, count) {
    const tr = document.createElement("tr");
    tr.appendChild(cell("th", String(nr)));
    for (let k = 0; k < count; k += 1) { tr.appendChild(cell("td", "")); }
    return tr;
  }

  function sumValue() {
    return rows.reduce(function (total, row) { return total + (row[4] ? punkti(row[2]) : 0); }, 0);
  }

  // E šūna: rāda vērtību, bet uzklikšķinot formulu joslā redzama formula.
  function formulaCell(text, formula) {
    const td = cell("td", text, "sheet-number");
    td.tabIndex = 0;
    const show = function () { fx.textContent = formula; };
    td.addEventListener("click", show);
    td.addEventListener("focus", show);
    return td;
  }

  function drawAnswers() {
    const table = document.createElement("table");
    table.appendChild(header(["A", "B", "C", "D", "E"]));
    const tbody = document.createElement("tbody");
    const head = cell("tr", undefined, "sheet-head");
    head.appendChild(cell("th", "1"));
    ["Laikspiedols", "Vārds", "Vai tev patīk spēle?", "Ieteikums", "Punkti"].forEach(function (text) { head.appendChild(cell("td", text)); });
    tbody.appendChild(head);
    const eCells = [];
    rows.forEach(function (row, index) {
      const nr = index + 2;
      const tr = document.createElement("tr");
      tr.appendChild(cell("th", String(nr)));
      tr.appendChild(cell("td", row[0]));
      tr.appendChild(cell("td", row[1]));
      const td = document.createElement("td");
      const field = document.createElement("input");
      field.type = "text";
      field.value = row[2];
      field.setAttribute("aria-label", "C" + nr + ": " + (row[1] || "tukša rinda") + " atbilde");
      field.addEventListener("change", function () {
        row[2] = field.value;
        eCells.forEach(function (item) { item[0].textContent = String(punkti(item[1][2])); });
        sumCell.textContent = String(sumValue());
      });
      td.appendChild(field);
      tr.appendChild(td);
      tr.appendChild(cell("td", row[3]));
      if (row[4]) {
        const e = formulaCell(String(punkti(row[2])), "=PUNKTI(C" + nr + ")");
        eCells.push([e, row]);
        tr.appendChild(e);
      } else {
        tr.appendChild(cell("td", ""));
      }
      tbody.appendChild(tr);
    });
    const sumNr = rows.length + 2;
    const sumRow = document.createElement("tr");
    sumRow.appendChild(cell("th", String(sumNr)));
    for (let k = 0; k < 4; k += 1) { sumRow.appendChild(cell("td", "")); }
    const sumCell = formulaCell(String(sumValue()), "=SUM(E2:E" + (sumNr - 1) + ")");
    sumRow.appendChild(sumCell);
    tbody.appendChild(sumRow);
    for (let nr = sumNr + 1; nr <= 12; nr += 1) { tbody.appendChild(emptyRow(nr, 5)); }
    table.appendChild(tbody);
    return table;
  }

  function drawSummary() {
    const table = document.createElement("table");
    table.appendChild(header(["A", "B"]));
    const tbody = document.createElement("tbody");
    summary.forEach(function (row, index) {
      const tr = cell("tr", undefined, row[0] === "Atbilde" && row[1] === "Skaits" ? "sheet-head" : "");
      tr.appendChild(cell("th", String(index + 1)));
      tr.appendChild(cell("td", row[0]));
      tr.appendChild(cell("td", String(row[1]), typeof row[1] === "number" ? "sheet-number" : ""));
      tbody.appendChild(tr);
    });
    for (let nr = summary.length + 1; nr <= Math.max(8, summary.length + 2); nr += 1) { tbody.appendChild(emptyRow(nr, 2)); }
    table.appendChild(tbody);
    return table;
  }

  function draw() {
    if (tab === "kops" && summary === null) { tab = "atbildes"; }
    grid.textContent = "";
    grid.appendChild(tab === "atbildes" ? drawAnswers() : drawSummary());
    fx.textContent = "";
    tabSummary.hidden = summary === null;
    tabAnswers.setAttribute("aria-selected", String(tab === "atbildes"));
    tabSummary.setAttribute("aria-selected", String(tab === "kops"));
  }

  function showCode() {
    codeView.textContent = code().join("\n");
  }

  function addLog(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    log.appendChild(line);
    log.scrollTop = log.scrollHeight;
  }

  function time() {
    const now = new Date();
    return [now.getHours(), now.getMinutes(), now.getSeconds()].map(function (n) { return String(n).padStart(2, "0"); }).join(":");
  }

  // Skripts jau ir atļauts (2. uzdevuma 5. solis), tāpēc palaišana notiek uzreiz.
  function run(fromEditor) {
    if (fromEditor) { addLog(time() + "  Notice  Execution started", "duel-terminal-note"); }
    apkopot();
    if (fromEditor) {
      addLog(time() + "  Notice  Execution completed", "duel-terminal-result");
    } else {
      addLog("# ebSkola → Apkopot: Finished script. Lapā Kopsavilkums tagad ir " + summary.length + " rindas.", "duel-terminal-note");
    }
    tab = "kops";
    draw();
  }

  menuButton.addEventListener("click", function () {
    const open = menu.hidden;
    menu.hidden = !open;
    menuButton.setAttribute("aria-expanded", String(open));
  });

  menu.querySelectorAll("button").forEach(function (button) {
    button.addEventListener("click", function () {
      menu.hidden = true;
      menuButton.setAttribute("aria-expanded", "false");
      run(false);
    });
  });

  tabAnswers.addEventListener("click", function () { tab = "atbildes"; draw(); });
  tabSummary.addEventListener("click", function () { tab = "kops"; draw(); });

  runButtons.forEach(function (button) {
    button.addEventListener("click", function () { run(true); });
  });

  dataButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const what = button.dataset.p75Data;
      if (what === "sakums") {
        startRows(false);
      } else if (what === "tuksa") {
        if (rows.length === START.length) { rows.splice(3, 0, ["", "", "", "", false]); } else { rows[3] = ["", "", "", "", false]; }
      } else if (what === "ilze") {
        if (rows.length === START.length) { rows.splice(3, 0, ["", "Ilze", "patīk", "", false]); } else { rows[3] = ["", "Ilze", "patīk", "", false]; }
      }
      tab = "atbildes";
      draw();
    });
  });

  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const at = button.dataset.p75Set.indexOf("=");
      const key = button.dataset.p75Set.slice(0, at);
      state[key] = button.dataset.p75Set.slice(at + 1);
      setButtons.forEach(function (other) {
        if (other.dataset.p75Set.slice(0, other.dataset.p75Set.indexOf("=")) === key) {
          other.setAttribute("aria-pressed", String(other === button));
        }
      });
      showCode();
      addLog("# Code.gs saglabāts (Ctrl+S). Palaid: ebSkola → Apkopot", "duel-terminal-note");
    });
  });

  // Sākumā: dati pēc 3. uzdevuma (5. rindā Ilze ar "patīk") un kopsavilkums no gatavā skripta.
  startRows(true);
  apkopot();
  showCode();
  draw();
}

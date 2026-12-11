"use strict";

// 7.3 piemērs: gatavais projekta_apraksts_73.docx kā Word lappuses. Numuri ir lauki: paraksti,
// mijnorāde, satura rādītājs un ilustrāciju saraksts. Tāpat kā Word, tie neatjauninās paši:
// pēc nodaļas pārvietošanas tie rāda vecos numurus, līdz nospiež Ctrl+A un F9.
// Jauns paraksts pārnumurē visus parakstus, bet ne mijnorādi un sarakstus.
const p73Doc = document.getElementById("p73-doc");

if (p73Doc) {
  const nav = document.getElementById("p73-nav");
  const check = document.getElementById("p73-check");
  const note = document.getElementById("p73-note");
  const actionButtons = document.querySelectorAll("[data-p73-action]");
  const setButtons = document.querySelectorAll("[data-p73-set]");

  const FIG = {
    procesa: "Procesa analīzes tabula",
    mapes: "Sakārtotās mapes VS Code",
    terminals: "Programmas izvade terminālī",
    kods: "Kods ar pārbaudi exists()"
  };
  const PSF = "(Python Software Foundation, 2026)";

  const state = {
    parvietota: false,   // Kārtošana ir virs Prakses mape
    jaunsAttels: false,  // 3. uzdevuma 5. soļa attēls nodaļā Problēma
    rokam: "ne",         // ja: paraksti un mijnorāde ierakstīti ar roku, nevis kā lauki
    enojums: "ja",       // lauku ēnojums: noklikšķināti lauki kļūst pelēki
    stils: "zils",       // papildu uzdevums: Virsraksts 1 izskats
    pirma: "ne",         // papildu uzdevums: atšķirīga pirmā lappuse
    shownCaption: {},    // attēla id → numurs, ko paraksts rāda
    shownRef: 0,         // numurs, ko rāda mijnorāde
    shownToc: [],        // satura rādītāja rindas, kā tās rāda lauks
    shownLof: []         // ilustrāciju saraksta rindas; null = "nav ierakstu"
  };

  // Attēli dokumenta secībā ar lappusēm.
  function figures() {
    const list = [];
    if (state.jaunsAttels) { list.push(["procesa", 2]); }
    const prakses = ["mapes", 3];
    const kartosana = ["terminals", 3];
    if (state.parvietota) { list.push(kartosana, prakses); } else { list.push(prakses, kartosana); }
    list.push(["kods", 4]);
    return list;
  }

  function figureNumber(id) {
    return figures().findIndex(function (item) { return item[0] === id; }) + 1;
  }

  function headings() {
    const sub = state.parvietota ? [["Kārtošana", 2, 3], ["Prakses mape", 2, 3]] : [["Prakses mape", 2, 3], ["Kārtošana", 2, 3]];
    return [["Ievads", 1, 2], ["Problēma", 1, 2], ["Kuri soļi ir automatizējami", 2, 2], ["Programmas darbība", 1, 3]]
      .concat(sub)
      .concat([["Testēšana", 1, 4], ["Secinājumi", 1, 4], ["Ilustrāciju saraksts", 1, 5], ["Izmantotie avoti", 1, 6], ["Priekšmetu rādītājs", 1, 7]]);
  }

  function lof() {
    return figures().map(function (item, index) { return [index + 1, FIG[item[0]], item[1]]; });
  }

  // Ctrl+A, F9: atjaunina visus laukus. Ar roku ierakstītie numuri paliek, kā bija.
  function updateFields() {
    state.shownToc = headings();
    if (state.rokam === "ja") {
      state.shownLof = null;
      return;
    }
    renumberCaptions();
    state.shownRef = figureNumber("mapes");
    state.shownLof = lof();
  }

  function renumberCaptions() {
    state.shownCaption = {};
    figures().forEach(function (item, index) { state.shownCaption[item[0]] = index + 1; });
  }

  function setPressed(key) {
    setButtons.forEach(function (button) {
      const at = button.dataset.p73Set.indexOf("=");
      if (button.dataset.p73Set.slice(0, at) === key) {
        button.setAttribute("aria-pressed", String(button.dataset.p73Set.slice(at + 1) === state[key]));
      }
    });
  }

  function load(finished) {
    state.parvietota = finished;
    state.jaunsAttels = finished;
    state.rokam = "ne";
    setPressed("rokam");
    updateFields();
  }

  function el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) { element.className = className; }
    if (text !== undefined) { element.textContent = text; }
    return element;
  }

  // Rindkopa no daļām: teksts vai [klase, teksts], kur klase "doc-field" ir lauks.
  function para(parts) {
    const p = el("p");
    parts.forEach(function (part) {
      if (typeof part === "string") { p.appendChild(document.createTextNode(part)); } else { p.appendChild(el(part[0] === "sup" ? "sup" : "span", part[0] === "sup" ? "doc-field" : part[0], part[1])); }
    });
    return p;
  }

  function figure(page, id) {
    page.appendChild(el("div", "doc-figure", "[ekrānuzņēmums: " + FIG[id] + "]"));
    const caption = el("p", "doc-caption");
    caption.appendChild(el("span", state.rokam === "ja" ? "" : "doc-field", "Ilustrācija " + state.shownCaption[id]));
    caption.appendChild(document.createTextNode(". " + FIG[id]));
    page.appendChild(caption);
  }

  function leaderRow(page, text, number, sub) {
    const row = el("div", "doc-toc-row" + (sub ? " is-sub" : ""));
    row.appendChild(el("span", "", text));
    row.appendChild(el("span", "doc-dots"));
    row.appendChild(el("span", "", String(number)));
    page.appendChild(row);
  }

  function heading(page, text, level) {
    page.appendChild(el("p", level === 1 ? "doc-h1" : "doc-h2", text));
  }

  function render() {
    p73Doc.textContent = "";
    p73Doc.className = "doc-demo" + (state.enojums === "ja" ? " show-fields" : "") + (state.stils === "sarkans" ? " doc-h1-red" : "");
    const pages = [];
    for (let n = 1; n <= 7; n += 1) {
      const page = el("div", "doc-page");
      if (!(n === 1 && state.pirma === "ja")) { page.appendChild(el("p", "doc-header", "Tavs Vārds Uzvārds · Failu kārtotājs")); }
      pages.push(page);
    }
    const [p1, p2, p3, p4, p5, p6, p7] = pages;

    p1.appendChild(el("p", "doc-title", "Failu kārtotājs"));
    p1.appendChild(el("p", "doc-subtitle", "Projekta apraksts: programma kartot_71.py"));
    p1.appendChild(el("p", "doc-toc-title", "Saturs"));
    const toc = el("div", "doc-field-block");
    state.shownToc.forEach(function (item) { leaderRow(toc, item[0], item[2], item[1] === 2); });
    p1.appendChild(toc);

    heading(p2, "Ievads", 1);
    p2.appendChild(para(["Šajā dokumentā aprakstīta programma kartot_71.py. Tā sakārto failus mapēs pēc to paplašinājuma. Programma ir uzrakstīta Python valodā un izmanto bibliotēkas pathlib un shutil ", ["doc-field", PSF], "."]));
    heading(p2, "Problēma", 1);
    p2.appendChild(para(["Lejupielāžu mapē ātri sakrājas daudz dažādu failu: foto, dokumenti un mūzika. Kārtot tos ar roku ir garlaicīgi, un šis darbs atkārtojas katru nedēļu."]));
    if (state.jaunsAttels) { figure(p2, "procesa"); }
    heading(p2, "Kuri soļi ir automatizējami", 2);
    p2.appendChild(para(["Faila paplašinājumu var nolasīt no nosaukuma, un pārvietošana notiek pēc viena noteikuma. Tāpēc šos soļus var uzticēt programmai. To, kuri faili vēl ir vajadzīgi, jāizlemj cilvēkam ", ["doc-field", "(ebSkola, 2026)"], "."]));

    heading(p3, "Programmas darbība", 1);
    const prakses = function () {
      heading(p3, "Prakses mape", 2);
      p3.appendChild(para(["Programma strādā tikai mapē prakse_71. Ja šīs mapes nav, programma to izveido un ievieto tajā piecus prakses failus."]));
      figure(p3, "mapes");
    };
    const kartosana = function () {
      heading(p3, "Kārtošana", 2);
      p3.appendChild(para(["Programma ar pathlib apskata katru failu mapē prakse_71. Paplašinājumu tā pārvērš mazajos burtos un ar shutil pārvieto failu apakšmapē ar tādu pašu nosaukumu ", ["doc-field", PSF], ". Sakārtotās mapes redzamas: ", [state.rokam === "ja" ? "" : "doc-field", "Ilustrācija " + state.shownRef], "."]));
      figure(p3, "terminals");
    };
    if (state.parvietota) { kartosana(); prakses(); } else { prakses(); kartosana(); }

    heading(p4, "Testēšana", 1);
    p4.appendChild(para(["Programmu pārbaudīja trīs gadījumos: atkārtota palaišana, fails bez paplašinājuma un fails ar aizņemtu nosaukumu."]));
    figure(p4, "kods");
    const tableCaption = el("p", "doc-caption");
    tableCaption.appendChild(el("span", state.rokam === "ja" ? "" : "doc-field", "Tabula 1"));
    tableCaption.appendChild(document.createTextNode(". Testēšanas rezultāti"));
    p4.appendChild(tableCaption);
    const table = el("table");
    [["Pārbaude", "Gaidīts", "Faktiski"], ["Atkārtota palaišana", "Pārvietoti faili: 0", "Pārvietoti faili: 0"], ["Fails bez paplašinājuma", "LASI_MANI -> bez_tipa/", "LASI_MANI -> bez_tipa/"], ["Aizņemts nosaukums", "Izlaižu piezimes.txt", "Izlaižu piezimes.txt"]].forEach(function (cells, index) {
      const tr = table.appendChild(el("tr"));
      cells.forEach(function (cell) { tr.appendChild(el(index === 0 ? "th" : "td", "", cell)); });
    });
    p4.appendChild(table);
    heading(p4, "Secinājumi", 1);
    p4.appendChild(para(["Programma ietaupa laiku, ja failu ir daudz. Pirms to palaiž uz īstiem failiem, mainīgajam TIKAI_PARADIT jābūt True", ["sup", "1"], ", lai redzētu, ko programma darīs."]));
    const footnote = el("p", "doc-footnote");
    footnote.appendChild(el("sup", "doc-field", "1"));
    footnote.appendChild(document.createTextNode(" Šo režīmu angliski sauc par dry run."));
    p4.appendChild(footnote);

    heading(p5, "Ilustrāciju saraksts", 1);
    const lofBlock = el("div", "doc-field-block");
    if (state.shownLof === null) {
      lofBlock.appendChild(el("p", "", "Nav atrasts neviens ilustrāciju saraksta ieraksts."));
    } else {
      state.shownLof.forEach(function (item) { leaderRow(lofBlock, "Ilustrācija " + item[0] + ". " + item[1], item[2], false); });
    }
    p5.appendChild(lofBlock);

    heading(p6, "Izmantotie avoti", 1);
    const bib = el("div", "doc-field-block");
    [
      "ebSkola. (2026). 7.1 Ko var automatizēt? Ikdienas darba procesi. Ielādēts no https://ebskola.lv/programmesana1/prog1_7/prog1_71",
      "Python Software Foundation. (2026). pathlib — Object-oriented filesystem paths. Ielādēts no https://docs.python.org/3/library/pathlib.html",
      "Python Software Foundation. (2026). shutil — High-level file operations. Ielādēts no https://docs.python.org/3/library/shutil.html"
    ].forEach(function (text) { bib.appendChild(el("p", "doc-bib", text)); });
    p6.appendChild(bib);

    heading(p7, "Priekšmetu rādītājs", 1);
    const index = el("div", "doc-field-block");
    ["pathlib, 2, 3", "prakse_71, 3", "shutil, 2, 3", "TIKAI_PARADIT, 4"].forEach(function (text) { index.appendChild(el("p", "", text)); });
    p7.appendChild(index);

    pages.forEach(function (page, i) {
      if (!(i === 0 && state.pirma === "ja")) { page.appendChild(el("p", "doc-footer", String(i + 1))); }
      p73Doc.appendChild(page);
    });

    nav.textContent = headings().map(function (item) { return (item[1] === 2 ? "    " : "") + item[0]; }).join("\n");
    renderCheck();
  }

  function renderCheck() {
    const figs = figures();
    const shown = figs.map(function (item) { return state.shownCaption[item[0]]; });
    const rows = [];
    function add(ok, text) { rows.push([ok, text]); }
    add(shown.every(function (n, i) { return n === i + 1; }),
      "Paraksti dokumenta secībā: " + shown.map(function (n) { return "Ilustrācija " + n; }).join(", "));
    const right = figureNumber("mapes");
    add(state.shownRef === right,
      "Mijnorāde saka Ilustrācija " + state.shownRef + (state.shownRef === right ? "" : ", bet sakārtotās mapes ir Ilustrācija " + right));
    add(JSON.stringify(state.shownToc) === JSON.stringify(headings()),
      "Satura rādītājs " + (JSON.stringify(state.shownToc) === JSON.stringify(headings()) ? "sakrīt ar virsrakstiem" : "rāda veco nodaļu secību"));
    const lofOk = state.shownLof !== null && JSON.stringify(state.shownLof) === JSON.stringify(lof());
    add(lofOk, state.shownLof === null
      ? "Ilustrāciju sarakstā nav neviena ieraksta: ar roku rakstīti paraksti tajā neparādās"
      : "Ilustrāciju sarakstā " + state.shownLof.length + " rindas" + (lofOk ? "" : state.shownLof.length === figs.length ? ", bet vecā secībā" : ", bet dokumentā ir " + figs.length + " attēli"));
    add(state.rokam !== "ja", state.rokam === "ja" ? "Paraksti un mijnorāde ir ierakstīti ar roku: uzklikšķinot tie nekļūst pelēki" : "Visi numuri ir lauki: uzklikšķinot tie kļūst pelēki");
    add(true, "Priekšmetu rādītājā ir 4 vārdi alfabēta secībā");
    check.textContent = "";
    rows.forEach(function (row) {
      const line = el("p", row[0] ? "duel-terminal-result" : "duel-terminal-error", (row[0] ? "✓ " : "✗ ") + row[1]);
      check.appendChild(line);
    });
    const allOk = rows.every(function (row) { return row[0]; });
    check.appendChild(el("p", "duel-terminal-note", allOk ? "# Viss pareizi: var saglabāt kā PDF (F12)." : "# Pirms PDF: " + (state.rokam === "ja" ? "ievieto numurus kā laukus un " : "") + "nospied Ctrl+A, F9."));
  }

  function say(text) { note.textContent = "# " + text; }

  actionButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const action = button.dataset.p73Action;
      if (action === "move") {
        state.parvietota = !state.parvietota;
        const top = state.parvietota ? "Kārtošana" : "Prakses mape";
        say(top + " pārvietota augšā kopā ar tekstu un attēlu. Navigācijas rūts mainās uzreiz, bet numuri un satura rādītājs vēl ir vecie.");
      } else if (action === "figure") {
        state.jaunsAttels = !state.jaunsAttels;
        if (state.jaunsAttels) {
          if (state.rokam === "ja") {
            state.shownCaption.procesa = figures().length;
            say("Ielīmēts attēls ar parakstu, ko ierakstīji ar roku: Ilustrācija " + state.shownCaption.procesa + ". Pārējie numuri nemainās.");
          } else {
            renumberCaptions();
            say("Ielīmēts attēls ar parakstu: Word pārnumurēja visus parakstus, bet mijnorāde un saraksti vēl ir vecie.");
          }
        } else {
          say("Attēls Procesa analīzes tabula izdzēsts. Pārējie paraksti numurus nemaina, līdz Ctrl+A, F9.");
        }
      } else if (action === "f9") {
        updateFields();
        say(state.rokam === "ja" ? "Ctrl+A, F9: satura rādītājs atjaunināts, bet ar roku ierakstītie numuri palika tādi paši." : "Ctrl+A, F9: visi lauki atjaunināti.");
      } else if (action === "start") {
        load(false);
        say("Dokuments pirms 3. uzdevuma 3. soļa: trīs attēli, Prakses mape pirms Kārtošana.");
      } else if (action === "finish") {
        load(true);
        say("Gatavais dokuments pēc 3. uzdevuma.");
      }
      render();
    });
  });

  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const at = button.dataset.p73Set.indexOf("=");
      const key = button.dataset.p73Set.slice(0, at);
      state[key] = button.dataset.p73Set.slice(at + 1);
      setPressed(key);
      if (key === "rokam") {
        if (state.rokam === "ne") {
          // Numuri ievietoti no jauna kā lauki: tie uzreiz ir pareizi, saraksti atjaunināsies ar F9.
          renumberCaptions();
          state.shownRef = figureNumber("mapes");
          say("Paraksti un mijnorāde ievietoti no jauna kā lauki.");
        } else {
          say("Paraksti un mijnorāde tagad ir parasts teksts ar tiem pašiem numuriem. Pamēģini pārvietot nodaļu un nospiest Ctrl+A, F9.");
        }
      }
      render();
    });
  });

  load(true);
  render();
  say("Gatavais dokuments pēc 3. uzdevuma.");
}

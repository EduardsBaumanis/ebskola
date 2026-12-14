"use strict";

// 9.1 piemērs: (1) četri izstrādes modeļi laikā, ar un bez prasību maiņas 6. nedēļā;
// (2) "Kurš posms?": 10 citi darbi nekā 1. uzdevumā;
// (3) gatavais tema09/modeli_91.py terminālī: faila stāvoklis pa uzdevumiem, biežas kļūdas no "Iestrēgi?"
// un papildu uzdevuma input(). Terminālis saprot: python, py, type, cls, help.
const p91Form = document.getElementById("p91-terminal-form");

if (p91Form) {
  const input = document.getElementById("p91-terminal-input");
  const promptLabel = document.getElementById("p91-terminal-prompt");
  const output = document.getElementById("p91-terminal-output");
  const chips = document.querySelectorAll("[data-p91-command]");
  const answerChips = document.querySelectorAll("[data-p91-answer]");
  const setButtons = document.querySelectorAll("[data-p91-set]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\tema09\\modeli_91.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const runHint = "python tema09/modeli_91.py";

  function el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) { element.className = className; }
    if (text !== undefined) { element.textContent = text; }
    return element;
  }

  // ---------- 1. daļa: modeļi laikā ----------
  // Katra rinda ir viena rakstzīme nedēļā: "." nekas, "#" posms notiek, cipars ir daļa vai kārta,
  // L/I/V testēšanas līmenis (mazais burts: tests tiek izplānots), "r" pārtaisīts pēc izmaiņas.
  // Rinda "user": "*" nedēļa, kurā lietotājs saņem strādājošu versiju.
  const timeline = document.getElementById("p91-timeline");
  const modelButtons = document.querySelectorAll("[data-p91-model]");
  const changeButtons = document.querySelectorAll("[data-p91-change]");
  const STAGES = ["Specificēšana", "Projektēšana", "Izstrāde", "Testēšana", "Uzturēšana"];
  const CHANGE_WEEK = 6;
  const MODELS = {
    udens: {
      name: "Ūdenskritums",
      legend: "■ posms notiek, ★ lietotājs saņem strādājošu programmu.",
      ne: {
        rows: ["##..........", "..##........", "....####....", "........##..", "..........##"],
        user: ".........*..",
        text: "Katrs posms notiek vienu reizi, pēc kārtas. Līdz 10. nedēļai lietotājs neredz neko strādājošu."
      },
      ja: {
        rows: ["##....r........", "..##...r.......", "....##..rrr....", "...........##..", ".............##"],
        user: "............*..",
        text: "6. nedēļā kods jau top pēc apstiprinātas specifikācijas. Lai ņemtu vērā izmaiņu, jāatgriežas pie specificēšanas un daļa koda jāraksta no jauna: nodošana pārceļas no 10. uz 13. nedēļu."
      }
    },
    v: {
      name: "V-modelis",
      legend: "Burti ir testēšanas līmeņi no teorijas zīmējuma: L pārbaude ar lietotāju, I integrācijas tests, V vienību tests. Rāmītī tests tiek izplānots, aizpildītā šūnā izpildīts. ★ lietotājs saņem programmu.",
      ne: {
        rows: ["ll..........", "..iv........", "....###.....", ".......VIIL.", "...........#"],
        user: "..........*.",
        text: "Kā ūdenskritums, bet katram posmam pretī ir savs testēšanas līmenis. Testus izplāno jau 1.–4. nedēļā un izpilda 8.–11. nedēļā, tāpēc lietotājs saņem programmu, kas pārbaudīta visos līmeņos."
      },
      ja: {
        rows: ["ll....r........", "..iv...rr......", "....##...rr....", "...........VIL.", "..............#"],
        user: ".............*.",
        text: "Izmaiņa nozīmē pārrakstīt ne tikai specifikāciju un kodu, bet arī jau izplānotos testus. Nodošana pārceļas no 11. uz 14. nedēļu."
      }
    },
    pakap: {
      name: "Pakāpeniskā izstrāde",
      legend: "Cipars ir produkta daļa. ★ lietotājs saņem jaunu, līdz galam gatavu daļu.",
      ne: {
        rows: ["#...........", ".1..2..3....", "..1..2..3...", "...1..2..3..", "....########"],
        user: "...*..*..*..",
        text: "Produktu sadala trīs daļās, un katru izstrādā līdz galam. Pirmā daļa lietotājam ir jau 4. nedēļā, un no tā brīža sākas arī uzturēšana."
      },
      ja: {
        rows: ["#.....r......", ".1..2.r..3...", "..1..2.r..3..", "...1....2..3.", "....#########"],
        user: "...*....*..*.",
        text: "Pirmā daļa jau strādā pie lietotāja, un izmaiņa to neaiztiek. Pārtaisa tikai otro daļu, kas 6. nedēļā bija pusē: pēdējā daļa nāk 12., nevis 10. nedēļā."
      }
    },
    iter: {
      name: "Iteratīvā izstrāde",
      legend: "Cipars ir kārta (iterācija). ★ lietotājs izmēģina visa produkta jaunu versiju. Uzturēšana sāksies pēc pēdējās kārtas.",
      ne: {
        rows: ["1..2..3..4..", "1..2..3..4..", ".1..2..3..4.", "..1..2..3..4", "............"],
        user: "..*..*..*..*",
        text: "Jau 3. nedēļā lietotājs izmēģina visa produkta vienkāršu versiju. Katra nākamā kārta to uzlabo pēc atsauksmēm."
      },
      ja: {
        rows: ["1..2..3..4..", "1..2..3..4..", ".1..2..3..4.", "..1..2..3..4", "............"],
        user: "..*..*..*..*",
        text: "6. nedēļā beidzas otrā kārta, un jaunās prasības vienkārši nonāk 3. kārtas plānā. Nekas nav jāpārtaisa, un termiņš nemainās."
      }
    }
  };
  let model = "udens";
  let change = "ne";

  function cell(ch) {
    if (ch === ".") { return el("td", "", ""); }
    if (ch === "#") { return el("td", "is-on", "■"); }
    if (ch === "r") { return el("td", "is-redo", "↺"); }
    if (ch === "*") { return el("td", "is-deliver", "★"); }
    if (ch === "l" || ch === "i" || ch === "v") { return el("td", "is-plan", ch.toUpperCase()); }
    return el("td", "is-on", ch);
  }

  function weeks(text, ch) {
    const list = [];
    for (let k = 0; k < text.length; k += 1) { if (text[k] === ch) { list.push(k + 1); } }
    return list;
  }

  function drawTimeline() {
    const info = MODELS[model];
    const plan = info[change];
    const total = plan.user.length;
    timeline.textContent = "";
    const wrap = el("div", "table-scroll");
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-label", "Nedēļu plāns");
    wrap.tabIndex = 0;
    const table = el("table", "model-grid");
    table.appendChild(el("caption", "", info.name + (change === "ja" ? ", prasības mainās 6. nedēļā" : ", prasības nemainās")));
    const head = el("tr");
    head.appendChild(el("th", "", "Nedēļa"));
    for (let w = 1; w <= total; w += 1) {
      const th = el("th", change === "ja" && w === CHANGE_WEEK ? "is-change" : "", String(w));
      th.scope = "col";
      if (change === "ja" && w === CHANGE_WEEK) { th.title = "Pasūtītājs maina prasības"; }
      head.appendChild(th);
    }
    const thead = el("thead");
    thead.appendChild(head);
    table.appendChild(thead);
    const tbody = el("tbody");
    STAGES.concat(["Lietotājs"]).forEach(function (stage, index) {
      const row = el("tr");
      const th = el("th", "", stage);
      th.scope = "row";
      row.appendChild(th);
      const text = index < STAGES.length ? plan.rows[index] : plan.user;
      for (let k = 0; k < total; k += 1) { row.appendChild(cell(text[k] || ".")); }
      tbody.appendChild(row);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    timeline.appendChild(wrap);
    const delivered = weeks(plan.user, "*");
    const redo = plan.rows.join("").split("r").length - 1;
    let summary = "Lietotājs pirmo strādājošo versiju saņem " + delivered[0] + ". nedēļā";
    summary += delivered.length > 1 ? ", pēdējo " + delivered[delivered.length - 1] + ". nedēļā." : ".";
    if (change === "ja") { summary += " Pārtaisīto nedēļu (↺): " + redo + "."; }
    timeline.appendChild(el("p", "duel-terminal-line", summary));
    timeline.appendChild(el("p", change === "ja" && redo > 0 ? "duel-terminal-error" : "duel-terminal-result", plan.text));
    timeline.appendChild(el("p", "duel-terminal-note", "# " + info.legend + (change === "ja" ? " ↺ darbs, kas jāpārtaisa pēc izmaiņas." : "")));
  }

  function press(buttons, key, value) {
    buttons.forEach(function (other) { other.setAttribute("aria-pressed", String(other.dataset[key] === value)); });
  }

  modelButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      model = button.dataset.p91Model;
      press(modelButtons, "p91Model", model);
      drawTimeline();
    });
  });
  changeButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      change = button.dataset.p91Change;
      press(changeButtons, "p91Change", change);
      drawTimeline();
    });
  });

  // ---------- 2. daļa: kurš posms? ----------
  const quiz = document.getElementById("p91-quiz");
  const quizButtons = document.querySelectorAll("[data-p91-quiz]");
  const JOBS = [
    { text: "Pajautā klasesbiedriem, ko viņi gribētu redzēt skolas ēdienkartes lietotnē", answer: "Specificēšana", why: "Tu noskaidro, ko programmai jādara. Vēl nekas nav uzbūvēts." },
    { text: "Izlem, ka jautājumi glabāsies JSON failā ar laukiem \"jautajums\" un \"atbilde\"", answer: "Projektēšana", why: "Tas ir lēmums par to, kā programmu uzbūvēs. Lietotājs faila formātu neredz." },
    { text: "Uzraksti ciklu, kas nolasa visas CSV faila rindas", answer: "Izstrāde", why: "Tu raksti kodu." },
    { text: "Ievadi burtus skaitļa vietā un skaties, vai programma neapstājas ar kļūdu", answer: "Testēšana", why: "Tu pārbaudi programmu ar neērtiem datiem, pirms to atdod lietotājiem." },
    { text: "Pēc Windows atjauninājuma programma klasē vairs nestartē, un tu to salabo", answer: "Uzturēšana", why: "Programmu jau lieto, un to maina, jo mainījusies vide ap to." },
    { text: "Ieraksti prasību: \"Lietotne strādā arī telefonā\"", answer: "Specificēšana", why: "Tā saka, ko lietotājs saņems, un to saprot arī cilvēks, kas neprogrammē." },
    { text: "Izlabo SyntaxError, ko VS Code pasvītro, kamēr raksti kodu", answer: "Izstrāde", why: "Kļūda radās un pazūd koda rakstīšanas laikā. Testēšana sākas, kad kods ir uzrakstīts un to palaiž ar dažādiem datiem." },
    { text: "Uzzīmē, kur galvenajā ekrānā būs pogas un saraksts", answer: "Projektēšana", why: "Tu plāno, kā programma izskatīsies un būs uzbūvēta, pirms to raksti." },
    { text: "Salīdzini programmas aprēķināto vidējo ar to, ko izrēķināji kalkulatorā", answer: "Testēšana", why: "Tu pārbaudi, vai programma dara pareizi, ar atbildi, ko zini iepriekš." },
    { text: "Pievieno jaunu pogu programmai, ko klase lieto jau mēnesi", answer: "Uzturēšana", why: "Programma jau ir lietošanā. Izmaiņas pēc nodošanas ir uzturēšana." }
  ];
  const guesses = {};
  let checked = false;

  function drawQuiz() {
    quiz.textContent = "";
    JOBS.forEach(function (job, index) {
      const card = el("div", "bigo-card");
      card.appendChild(el("p", "duel-terminal-line", (index + 1) + ". " + job.text));
      const row = el("div", "terminal-chips");
      STAGES.forEach(function (stage) {
        const button = el("button", "", stage);
        button.type = "button";
        button.setAttribute("aria-pressed", String(guesses[index] === stage));
        button.addEventListener("click", function () {
          guesses[index] = stage;
          drawQuiz();
        });
        row.appendChild(button);
      });
      card.appendChild(row);
      if (checked) {
        const guess = guesses[index];
        if (!guess) {
          card.appendChild(el("p", "duel-terminal-note", "# Nav izvēles. Pareizi: " + job.answer + ". " + job.why));
        } else if (guess === job.answer) {
          card.appendChild(el("p", "duel-terminal-result", "✓ " + job.answer + ". " + job.why));
        } else {
          card.appendChild(el("p", "duel-terminal-error", "✗ Tu izvēlējies: " + guess + ". Pareizi: " + job.answer + ". " + job.why));
        }
      }
      quiz.appendChild(card);
    });
    if (checked) {
      const right = JOBS.filter(function (job, index) { return guesses[index] === job.answer; }).length;
      quiz.appendChild(el("p", right === JOBS.length ? "duel-terminal-result" : "duel-terminal-line", "Pareizi: " + right + " no " + JOBS.length));
    }
  }

  quizButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      if (button.dataset.p91Quiz === "check") { checked = true; }
      if (button.dataset.p91Quiz === "reset") {
        checked = false;
        Object.keys(guesses).forEach(function (key) { delete guesses[key]; });
      }
      drawQuiz();
    });
  });

  // ---------- 3. daļa: gatavais modeli_91.py ----------
  const state = {
    versija: "u3",   // u2: 2. uzdevums; u3s1, u3s2: 3. uzdevuma 1. un 2. solis; u3: 3. uzdevums; papild: input()
    parbaude: "ne",  // ja: 2. uzdevuma 7. solis, print(ieteikt(False, "zems", "īss")) faila beigās
    kluda: "nav"     // nav, return (cikla iekšā), punkti (punkti = 0 virs for), eq (== nevis >)
  };
  const MODELI = [
    ["Ūdenskritums", false, "zems", "garš", "prasības ir skaidras jau sākumā, un rezultātu gaida beigās"],
    ["V-modelis", false, "augsts", "garš", "kļūda ir dārga, tāpēc katram posmam ir savs testēšanas līmenis"],
    ["Pakāpeniskā izstrāde", false, "zems", "īss", "pirmo strādājošo daļu vajag drīz, pārējās nāk pēc kārtas"],
    ["Iteratīvā izstrāde", true, "zems", "īss", "prasības mainīsies, tāpēc visu produktu uzlabo vairākās kārtās"]
  ];
  const PROJEKTI = [
    ["Skolas ēdienkartes lietotne", true, "zems", "īss"],
    ["Zāļu devu kalkulators slimnīcai", false, "augsts", "garš"],
    ["Failu kārtotājs pēc gatava apraksta", false, "zems", "garš"],
    ["Skolas robota vadības programma", true, "augsts", "garš"],
    ["Maksājumu lietotne, pirmā daļa vajadzīga drīz", false, "augsts", "īss"],
    ["Zāļu devu kalkulators ar drukas kļūdu", false, "Augsts", "garš"],
    ["Mana ideja: mājasdarbu atgādinātājs", true, "zems", "īss"]
  ];
  const QUESTIONS = [
    "Vai prasības mainīsies? (j/n): ",
    "Cik dārga ir kļūda? (zems/augsts): ",
    "Cik drīz vajag pirmo strādājošo daļu? (īss/garš): "
  ];
  const CALL_LINE = "modelis, punkti, iemesls = ieteikt(mainas, risks, termins)";
  const RETURN_LINE = "return labakais, labakie_punkti, MODELI[labakais][\"kad\"]";
  const CHECK_LINE = "print(ieteikt(False, \"zems\", \"īss\"))";
  let waiting = false;
  let answers = [];

  function hasCheck() { return state.versija === "u3s2" || state.versija === "u3" || state.versija === "papild"; }
  function hasTies() { return state.versija === "u3" || state.versija === "papild"; }
  function projectCount() { return state.versija === "u2" ? 3 : (state.versija === "u3" ? 7 : 6); }
  function py(value) { return value ? "True" : "False"; }

  function code() {
    const lines = ["# Četri izstrādes modeļi un projekti, kuriem tie der vislabāk", "MODELI = {"];
    MODELI.forEach(function (m) {
      lines.push(
        "    \"" + m[0] + "\": {",
        "        \"prasibas_mainas\": " + py(m[1]) + ",",
        "        \"risks\": \"" + m[2] + "\",",
        "        \"termins\": \"" + m[3] + "\",",
        "        \"kad\": \"" + m[4] + "\",",
        "    },"
      );
    });
    lines.push("}", "", "", "def ieteikt(prasibas_mainas, risks, termins):");
    if (hasCheck()) {
      lines.push(
        "    if risks not in [\"zems\", \"augsts\"] or termins not in [\"īss\", \"garš\"]:",
        "        return \"nav zināms\", 0, f\"nepareiza ievade: risks={risks}, termins={termins}\""
      );
    }
    lines.push("    labakais = \"\"", "    labakie_punkti = -1");
    if (hasTies()) { lines.push("    vienadi = []"); }
    if (state.kluda === "punkti") { lines.push("    punkti = 0"); }
    lines.push("    for nosaukums, ipasibas in MODELI.items():");
    if (state.kluda !== "punkti") { lines.push("        punkti = 0"); }
    lines.push(
      "        if ipasibas[\"prasibas_mainas\"] == prasibas_mainas:",
      "            punkti += 1",
      "        if ipasibas[\"risks\"] == risks:",
      "            punkti += 1",
      "        if ipasibas[\"termins\"] == termins:",
      "            punkti += 1",
      "        if punkti " + (state.kluda === "eq" ? "==" : ">") + " labakie_punkti:",
      "            labakais = nosaukums",
      "            labakie_punkti = punkti"
    );
    if (hasTies()) {
      lines.push(
        "            vienadi = [nosaukums]",
        "        elif punkti == labakie_punkti:",
        "            vienadi.append(nosaukums)"
      );
    }
    if (state.kluda === "return") { lines.push("        " + RETURN_LINE); }
    if (hasTies()) {
      lines.push(
        "    if len(vienadi) > 1:",
        "        return labakais, labakie_punkti, \"vienādi der \" + \" un \".join(vienadi) + \", jāizlemj cilvēkam\""
      );
    }
    if (state.kluda !== "return") { lines.push("    " + RETURN_LINE); }
    lines.push("", "");
    if (state.versija === "papild") {
      lines.push(
        "print(\"Apraksti savu projektu.\")",
        "mainas = input(\"" + QUESTIONS[0] + "\") == \"j\"",
        "risks = input(\"" + QUESTIONS[1] + "\")",
        "termins = input(\"" + QUESTIONS[2] + "\")",
        CALL_LINE,
        "print(f\"Iesaku: {modelis} ({punkti} no 3)\")",
        "print(f\"Kāpēc: {iemesls}\")"
      );
    } else {
      lines.push("PROJEKTI = [");
      PROJEKTI.slice(0, projectCount()).forEach(function (p) {
        lines.push("    (\"" + p[0] + "\", " + py(p[1]) + ", \"" + p[2] + "\", \"" + p[3] + "\"),");
      });
      lines.push(
        "]",
        "",
        "for apraksts, mainas, risks, termins in PROJEKTI:",
        "    " + CALL_LINE,
        "    print(f\"{apraksts}: {modelis} ({punkti} no 3)\")",
        "    print(f\"   Kāpēc: {iemesls}\")"
      );
    }
    if (state.parbaude === "ja") { lines.push(CHECK_LINE); }
    return lines;
  }

  // Tāda pati loģika kā failā: atgriež [modelis, punkti, iemesls] vai null, ja Python apstātos ar KeyError: ''.
  function ieteikt(mainas, risks, termins) {
    if (hasCheck() && (["zems", "augsts"].indexOf(risks) === -1 || ["īss", "garš"].indexOf(termins) === -1)) {
      return ["nav zināms", 0, "nepareiza ievade: risks=" + risks + ", termins=" + termins];
    }
    let labakais = "";
    let labakie = -1;
    let vienadi = [];
    let punkti = 0;
    for (let k = 0; k < MODELI.length; k += 1) {
      const m = MODELI[k];
      if (state.kluda !== "punkti") { punkti = 0; }
      if (m[1] === mainas) { punkti += 1; }
      if (m[2] === risks) { punkti += 1; }
      if (m[3] === termins) { punkti += 1; }
      if (state.kluda === "eq" ? punkti === labakie : punkti > labakie) {
        labakais = m[0];
        labakie = punkti;
        vienadi = [m[0]];
      } else if (punkti === labakie) {
        vienadi.push(m[0]);
      }
      if (state.kluda === "return") { break; }
    }
    if (hasTies() && state.kluda !== "return" && vienadi.length > 1) {
      return [labakais, labakie, "vienādi der " + vienadi.join(" un ") + ", jāizlemj cilvēkam"];
    }
    const found = MODELI.find(function (m) { return m[0] === labakais; });
    return found ? [labakais, labakie, found[4]] : null;
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function pyRepr(text) {
    const escaped = text.replace(/\\/g, "\\\\");
    if (text.indexOf("'") !== -1 && text.indexOf("\"") === -1) { return "\"" + escaped + "\""; }
    return "'" + escaped.replace(/'/g, "\\'") + "'";
  }

  // KeyError: '' ar abiem kadriem, kā Python 3.12: izsaukuma rinda un return rinda funkcijā.
  function keyError(callText, printed) {
    const lines = code();
    const callIndex = lines.findIndex(function (line) { return line.trim() === callText; });
    const returnIndex = lines.indexOf("    " + RETURN_LINE);
    const callStart = callText.indexOf("ieteikt(");
    const callEnd = callText.indexOf(")", callStart) + 1;
    const sub = RETURN_LINE.indexOf("MODELI[");
    if (printed.length) { addLine(printed.join("\n"), "duel-terminal-pre"); }
    addLine([
      "Traceback (most recent call last):",
      "  File \"" + filePath + "\", line " + (callIndex + 1) + ", in <module>",
      "    " + callText,
      "    " + " ".repeat(callStart) + "^".repeat(callEnd - callStart),
      "  File \"" + filePath + "\", line " + (returnIndex + 1) + ", in ieteikt",
      "    " + RETURN_LINE,
      "    " + " ".repeat(sub) + "~~~~~~^^^^^^^^^^",
      "KeyError: ''"
    ].join("\n"), "duel-terminal-pre duel-terminal-error");
  }

  // Faila beigu rinda print(ieteikt(False, "zems", "īss")), ja ieslēgta. Atgriež false, ja Python apstājās.
  function checkLine(printed) {
    if (state.parbaude !== "ja") { return true; }
    const result = ieteikt(false, "zems", "īss");
    if (!result) { keyError(CHECK_LINE, printed); return false; }
    printed.push("(" + pyRepr(result[0]) + ", " + result[1] + ", " + pyRepr(result[2]) + ")");
    return true;
  }

  function stopProgram() {
    waiting = false;
    promptLabel.textContent = shellPrompt;
  }

  function startProgram() {
    if (state.versija === "papild") {
      addLine("Apraksti savu projektu.");
      answers = [];
      waiting = true;
      promptLabel.textContent = QUESTIONS[0].trim();
      return;
    }
    const printed = [];
    const list = PROJEKTI.slice(0, projectCount());
    for (let k = 0; k < list.length; k += 1) {
      const p = list[k];
      const result = ieteikt(p[1], p[2], p[3]);
      if (!result) { keyError(CALL_LINE, printed); return; }
      printed.push(p[0] + ": " + result[0] + " (" + result[1] + " no 3)", "   Kāpēc: " + result[2]);
    }
    if (checkLine(printed)) { addLine(printed.join("\n"), "duel-terminal-pre"); }
  }

  function answer(raw) {
    addLine(QUESTIONS[answers.length] + raw);
    answers.push(raw);
    if (answers.length < QUESTIONS.length) {
      promptLabel.textContent = QUESTIONS[answers.length].trim();
      return;
    }
    stopProgram();
    const result = ieteikt(answers[0] === "j", answers[1], answers[2]);
    if (!result) { keyError(CALL_LINE, []); return; }
    const printed = ["Iesaku: " + result[0] + " (" + result[1] + " no 3)", "Kāpēc: " + result[2]];
    if (checkLine(printed)) { addLine(printed.join("\n"), "duel-terminal-pre"); }
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "").toLowerCase();

    if (command === "help") {
      addLine("Izmēģini: " + runHint + " · type tema09/modeli_91.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "tema09/modeli_91.py") {
        startProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: " + runHint, "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "tema09/modeli_91.py") {
        addLine(code().join("\n"), "duel-terminal-pre");
      } else {
        addLine("type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else {
      addLine("Šis piemērs saprot tikai komandas python, type, cls un help.", "duel-terminal-error");
    }
  }

  function submit(text) {
    if (waiting) { answer(text); } else { runCommand(text); }
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  p91Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (waiting) {
        addLine("# Programma vēl gaida atbildi.", "duel-terminal-note");
        output.scrollTop = output.scrollHeight;
        return;
      }
      submit(chip.dataset.p91Command);
    });
  });

  answerChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (!waiting) {
        addLine(state.versija === "papild"
          ? "# Vispirms palaid programmu: " + runHint
          : "# Atbildes vajag tikai papildu uzdevuma versijai. Izvēlies to augšā.", "duel-terminal-note");
        output.scrollTop = output.scrollHeight;
        return;
      }
      submit(chip.dataset.p91Answer);
    });
  });

  // Rindas maiņa pārtrauc programmu, ja tā gaida ievadi, un palaiž jauno failu.
  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const parts = button.dataset.p91Set.split("=");
      state[parts[0]] = parts[1];
      setButtons.forEach(function (other) {
        const otherParts = other.dataset.p91Set.split("=");
        if (otherParts[0] === parts[0]) {
          other.setAttribute("aria-pressed", String(otherParts[1] === parts[1]));
        }
      });
      if (waiting) { stopProgram(); }
      submit(runHint);
    });
  });

  drawTimeline();
  drawQuiz();
  runCommand(runHint);
}

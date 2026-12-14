"use strict";

// 9.2 piemērs: (1) "Kurš to dara?": lomas skolas bibliotēkas lietotnes situācijām;
// (2) kā normalizēšana apvieno vienas prasmes dažādās rakstības (katru darbību var izslēgt);
// (3) gatavais tema09/prasmes_92.py terminālī: faila stāvoklis pa uzdevumiem, pagaidu rindas,
// biežas kļūdas no "Iestrēgi?" un papildu uzdevuma input(). Terminālis saprot: python, py, type, cls, help.
const p92Form = document.getElementById("p92-terminal-form");

if (p92Form) {
  const input = document.getElementById("p92-terminal-input");
  const promptLabel = document.getElementById("p92-terminal-prompt");
  const output = document.getElementById("p92-terminal-output");
  const chips = document.querySelectorAll("[data-p92-command]");
  const answerChips = document.querySelectorAll("[data-p92-answer]");
  const setButtons = document.querySelectorAll("[data-p92-set]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\tema09\\prasmes_92.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const runHint = "python tema09/prasmes_92.py";

  function el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) { element.className = className; }
    if (text !== undefined) { element.textContent = text; }
    return element;
  }

  function pyRepr(text) {
    const escaped = text.replace(/\\/g, "\\\\");
    if (text.indexOf("'") !== -1 && text.indexOf("\"") === -1) { return "\"" + escaped + "\""; }
    return "'" + escaped.replace(/'/g, "\\'") + "'";
  }

  // ---------- 1. daļa: kurš to dara? ----------
  const quiz = document.getElementById("p92-quiz");
  const quizButtons = document.querySelectorAll("[data-p92-quiz]");
  const ROLES = ["Projektu vadītājs", "Dizainers", "Izstrādātājs", "Testētājs", "DevOps inženieris", "Datu analītiķis", "Drošības speciālists"];
  const CASES = [
    { text: "Bibliotekāre grib, lai skolēni var rezervēt grāmatu. Kāds izlemj, vai to taisīt šajā versijā vai nākamajā.", answer: "Projektu vadītājs", why: "Viņš runā ar pasūtītāju un nosaka, kas jādara vispirms. Posms: specificēšana." },
    { text: "Skolēni neatrod rezervēšanas pogu. Kāds vēro piecus skolēnus pie telefona un pārzīmē ekrānu.", answer: "Dizainers", why: "UX dizainers izpēta lietotājus un zīmē ekrānus. Posms: projektēšana." },
    { text: "Jāuzraksta funkcija, kas pārbauda, vai grāmata jau ir rezervēta.", answer: "Izstrādātājs", why: "Tas ir koda rakstīšanas darbs (back-end, jo dati glabājas serverī). Posms: izstrāde." },
    { text: "Pirms izlaišanas kāds pārbauda, kas notiek, ja divi skolēni vienlaikus rezervē pēdējo eksemplāru.", answer: "Testētājs", why: "Viņš meklē kļūdas neērtos gadījumos, pirms programmu atdod lietotājiem. Posms: testēšana." },
    { text: "Katru nakti jāizveido datu rezerves kopija, un jaunā versija jāizlaiž tā, lai lietotne neapstātos.", answer: "DevOps inženieris", why: "Viņš uztur serverus un izlaiž jaunas versijas. Posms: uzturēšana." },
    { text: "Pēc mēneša kāds no lietošanas datiem atrod, ka puse rezervēto grāmatu netiek izņemtas.", answer: "Datu analītiķis", why: "Viņš analizē, kā programmu lieto, un iesaka, ko uzlabot nākamajā versijā. Posms: uzturēšana." },
    { text: "Kāds pārbauda, vai skolēns, nomainot saitē numuru, var redzēt cita skolēna rezervācijas.", answer: "Drošības speciālists", why: "Viņš pārbauda, kam ko drīkst redzēt, un meklē vājās vietas. Posms: testēšana." },
    { text: "Skola grib arī versiju skolotājiem. Kāds aprēķina, cik nedēļu un cilvēku tam vajadzēs.", answer: "Projektu vadītājs", why: "Viņš plāno laiku un cilvēkus. Posms: specificēšana nākamajai versijai." }
  ];
  const guesses = {};
  let checked = false;

  function drawQuiz() {
    quiz.textContent = "";
    CASES.forEach(function (item, index) {
      const card = el("div", "bigo-card");
      card.appendChild(el("p", "duel-terminal-line", (index + 1) + ". " + item.text));
      const row = el("div", "terminal-chips");
      ROLES.forEach(function (role) {
        const button = el("button", "", role);
        button.type = "button";
        button.setAttribute("aria-pressed", String(guesses[index] === role));
        button.addEventListener("click", function () {
          guesses[index] = role;
          drawQuiz();
        });
        row.appendChild(button);
      });
      card.appendChild(row);
      if (checked) {
        const guess = guesses[index];
        if (!guess) {
          card.appendChild(el("p", "duel-terminal-note", "# Nav izvēles. Pareizi: " + item.answer + ". " + item.why));
        } else if (guess === item.answer) {
          card.appendChild(el("p", "duel-terminal-result", "✓ " + item.answer + ". " + item.why));
        } else {
          card.appendChild(el("p", "duel-terminal-error", "✗ Tu izvēlējies: " + guess + ". Pareizi: " + item.answer + ". " + item.why));
        }
      }
      quiz.appendChild(card);
    });
    if (checked) {
      const right = CASES.filter(function (item, index) { return guesses[index] === item.answer; }).length;
      quiz.appendChild(el("p", right === CASES.length ? "duel-terminal-result" : "duel-terminal-line", "Pareizi: " + right + " no " + CASES.length));
    }
  }

  quizButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      if (button.dataset.p92Quiz === "check") { checked = true; }
      if (button.dataset.p92Quiz === "reset") {
        checked = false;
        Object.keys(guesses).forEach(function (key) { delete guesses[key]; });
      }
      drawQuiz();
    });
  });

  // ---------- Dati: sludinajumi_92.csv ----------
  const ROWS8 = [
    "Python izstrādātājs,Python;SQL;Git;Linux;angļu valoda",
    "Jaunākais programmētājs,python;JavaScript;Git;komandas darbs",
    "Datu analītiķis,SQL;Excel;Python 3;Power BI;English",
    "Testētājs,testēšana;SQL;Jira;angļu valoda;komandas darbs",
    "Front-end izstrādātājs,JS;HTML;CSS;Git;React",
    "DevOps inženieris,Linux;Docker;Git;Python;mākonis",
    "UX/UI dizainers,Figma;lietotāju izpēte;angļu valoda;komandas darbs;",
    "Back-end izstrādātājs, Python ;SQL;Docker;git;REST API"
  ];
  // Izdomāti piemēri tam, ko skolēns pievieno 3. uzdevuma 13. solī.
  const ROWS5 = [
    "Jaunākais Python izstrādātājs,Python;Django;SQL;Git;angļu valoda",
    "Datu inženieris,Python;SQL;mākonis;Docker",
    "Programmatūras testētājs,testēšana;Python;Selenium;English",
    "Mobilo lietotņu izstrādātājs,Kotlin;Swift;Git;komandas darbs",
    "IT atbalsta speciālists,Windows;Linux;tīkli;latviešu valoda;English"
  ];
  const SINONIMI = { english: "angļu valoda", js: "javascript" };

  function splitRow(line) {
    const comma = line.indexOf(",");
    return [line.slice(0, comma), line.slice(comma + 1)];
  }

  // ---------- 2. daļa: normalizēšana ----------
  const groupsBox = document.getElementById("p92-groups");
  const opButtons = document.querySelectorAll("[data-p92-op]");
  const traceInput = document.getElementById("p92-trace-input");
  const traceBox = document.getElementById("p92-trace");
  const ops = { strip: true, lower: true, python: true, sinonimi: true, tuksas: true };

  function opSteps(raw) {
    const steps = [];
    let value = raw;
    if (ops.strip) { value = value.trim(); steps.push(["strip()", value]); }
    if (ops.lower) { value = value.toLowerCase(); steps.push(["lower()", value]); }
    if (ops.python && value.indexOf("python") === 0) { value = "python"; steps.push(["startswith(\"python\")", value]); }
    if (ops.sinonimi) { value = Object.prototype.hasOwnProperty.call(SINONIMI, value) ? SINONIMI[value] : value; steps.push(["SINONIMI.get", value]); }
    return { value: value, steps: steps };
  }

  function drawGroups() {
    const groups = new Map();
    let total = 0;
    ROWS8.forEach(function (line) {
      splitRow(line)[1].split(";").forEach(function (raw) {
        const name = opSteps(raw).value;
        if (ops.tuksas && name === "") { return; }
        total += 1;
        if (!groups.has(name)) { groups.set(name, []); }
        groups.get(name).push(raw);
      });
    });
    const list = Array.from(groups.entries()).sort(function (a, b) { return b[1].length - a[1].length; });
    groupsBox.textContent = "";
    groupsBox.appendChild(el("p", "duel-terminal-line", "Prasmes sludinājumos: " + total + ", dažādas: " + groups.size));
    list.slice(0, 10).forEach(function (pair, index) {
      const row = el("div", "skill-row" + (pair[1].length > 1 && new Set(pair[1]).size > 1 ? " is-merged" : ""));
      row.appendChild(el("span", "skill-name", (index + 1) + ". " + pyRepr(pair[0])));
      const track = el("span", "skill-track");
      const fill = el("span", "skill-fill");
      fill.style.width = (pair[1].length / 5 * 100) + "%";
      track.appendChild(fill);
      row.appendChild(track);
      row.appendChild(el("span", "skill-count", String(pair[1].length)));
      const variants = [];
      pair[1].forEach(function (raw) { if (variants.indexOf(raw) === -1) { variants.push(raw); } });
      if (variants.length > 1 || variants[0] !== pair[0]) {
        row.appendChild(el("small", "skill-from", "no: " + variants.map(pyRepr).join(", ")));
      }
      groupsBox.appendChild(row);
    });
    if (list.length > 10) { groupsBox.appendChild(el("p", "duel-terminal-note", "# … un vēl " + (list.length - 10) + " prasmes ar mazāku skaitu")); }
  }

  function drawTrace() {
    const raw = traceInput.value;
    const result = opSteps(raw);
    traceBox.textContent = "";
    const parts = [pyRepr(raw)];
    result.steps.forEach(function (step) { parts.push(step[0] + " → " + pyRepr(step[1])); });
    traceBox.appendChild(el("p", "duel-terminal-pre", parts.join("\n")));
    if (result.value === "" && ops.tuksas) {
      traceBox.appendChild(el("p", "duel-terminal-note", "# Tukša prasme: if prasme == \"\": continue to neskaita."));
    }
  }

  opButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const key = button.dataset.p92Op;
      ops[key] = !ops[key];
      button.setAttribute("aria-pressed", String(ops[key]));
      drawGroups();
      drawTrace();
    });
  });
  traceInput.addEventListener("input", drawTrace);

  // ---------- 3. daļa: gatavais prasmes_92.py ----------
  const state = {
    versija: "u3",   // u2: 2. uzdevums; u3s6: 3. uzd. 6. solis (normalizet bez SINONIMI); u3: 3. uzdevums; papild: input()
    dati: "8",       // 8 piemēra sludinājumi vai + 5 (13. solis)
    pagaidu: "nav",  // nav, sorted (3. uzd. 1. solis), normalizet (3. uzd. 10. solis)
    kluda: "nav"     // nav, komats (split(",")), nulle (bez if), reverse (bez reverse=True), galvene ("loma, prasmes")
  };
  const QUESTION = "Kuru prasmi meklēt? ";
  const READ_CALL = "prasmes = nolasit_prasmes()";
  const NORM_CHECK = "print(normalizet(\"  PYTHON 3 \"), normalizet(\"JS\"), normalizet(\"Git\"))";
  let waiting = false;

  function hasNorm() { return state.versija !== "u2"; }
  function hasSyn() { return state.versija === "u3" || state.versija === "papild"; }
  function forLine() { return "for prasme in rinda[\"prasmes\"].split(\"" + (state.kluda === "komats" ? "," : ";") + "\"):"; }

  function csvLines() {
    const rows = state.dati === "13" ? ROWS8.concat(ROWS5) : ROWS8;
    return [state.kluda === "galvene" ? "loma, prasmes" : "loma,prasmes"].concat(rows);
  }

  function code() {
    const lines = ["import csv", "from pathlib import Path", "", "FAILS = Path(__file__).parent / \"sludinajumi_92.csv\""];
    if (hasSyn()) { lines.push("SINONIMI = {", "    \"english\": \"angļu valoda\",", "    \"js\": \"javascript\",", "}"); }
    if (hasNorm()) {
      lines.push(
        "", "",
        "def normalizet(prasme):",
        "    prasme = prasme.strip().lower()",
        "    if prasme.startswith(\"python\"):",
        "        prasme = \"python\"",
        hasSyn() ? "    return SINONIMI.get(prasme, prasme)" : "    return prasme"
      );
    }
    lines.push(
      "", "",
      "def nolasit_prasmes():",
      "    prasmes = []",
      "    with open(FAILS, encoding=\"utf-8\") as f:",
      "        for rinda in csv.DictReader(f):",
      "            " + forLine()
    );
    if (hasNorm()) {
      lines.push(
        "                prasme = normalizet(prasme)",
        "                if prasme == \"\":",
        "                    continue"
      );
    }
    lines.push(
      "                prasmes.append(prasme)",
      "    return prasmes",
      "", "",
      "def saskaitit(prasmes):",
      "    skaits = {}",
      "    for prasme in prasmes:"
    );
    if (state.kluda === "nulle") {
      lines.push("        skaits[prasme] = 0");
    } else {
      lines.push("        if prasme not in skaits:", "            skaits[prasme] = 0");
    }
    lines.push(
      "        skaits[prasme] += 1",
      "    return skaits",
      "", "",
      READ_CALL,
      "skaits = saskaitit(prasmes)",
      "print(f\"Prasmes sludinājumos: {len(prasmes)}, dažādas: {len(skaits)}\")",
      "top = sorted(skaits.items(), key=lambda x: x[1]" + (state.kluda === "reverse" ? ")" : ", reverse=True)"),
      "for nr, (prasme, cik) in enumerate(top[:10], start=1):",
      "    print(f\"{nr}. {prasme} - {cik}\")"
    );
    if (state.pagaidu === "sorted") { lines.push("print(sorted(skaits))"); }
    if (state.pagaidu === "normalizet") { lines.push(NORM_CHECK); }
    if (state.versija === "papild") {
      lines.push(
        "mekleta = normalizet(input(\"" + QUESTION + "\"))",
        "print(f\"Lomas, kurām vajag {mekleta}:\")",
        "with open(FAILS, encoding=\"utf-8\") as f:",
        "    for rinda in csv.DictReader(f):",
        "        for prasme in rinda[\"prasmes\"].split(\";\"):",
        "            if normalizet(prasme) == mekleta:",
        "                print(\"-\", rinda[\"loma\"])"
      );
    }
    return lines;
  }

  function normalizet(raw) {
    let value = raw.trim().toLowerCase();
    if (value.indexOf("python") === 0) { value = "python"; }
    if (hasSyn() && Object.prototype.hasOwnProperty.call(SINONIMI, value)) { value = SINONIMI[value]; }
    return value;
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function lineNo(text) { return code().findIndex(function (line) { return line.trim() === text; }) + 1; }

  function traceback(frames, message, printed) {
    if (printed.length) { addLine(printed.join("\n"), "duel-terminal-pre"); }
    const lines = ["Traceback (most recent call last):"];
    frames.forEach(function (frame) {
      lines.push("  File \"" + filePath + "\", line " + lineNo(frame[0]) + ", in " + frame[1], "    " + frame[0], "    " + frame[2]);
    });
    lines.push(message);
    addLine(lines.join("\n"), "duel-terminal-pre duel-terminal-error");
  }

  function readRows() {
    return csvLines().slice(1).map(splitRow);
  }

  function stopProgram() {
    waiting = false;
    promptLabel.textContent = shellPrompt;
  }

  // Pagaidu rinda faila beigās. Atgriež false, ja Python apstājās.
  function tempLine(printed, skaits) {
    if (state.pagaidu === "sorted") {
      const keys = Array.from(skaits.keys()).sort(function (a, b) { return a < b ? -1 : (a > b ? 1 : 0); });
      printed.push("[" + keys.map(pyRepr).join(", ") + "]");
    } else if (state.pagaidu === "normalizet") {
      if (!hasNorm()) {
        traceback([[NORM_CHECK, "<module>", "      ^^^^^^^^^^"]], "NameError: name 'normalizet' is not defined", printed);
        return false;
      }
      printed.push([normalizet("  PYTHON 3 "), normalizet("JS"), normalizet("Git")].join(" "));
    }
    return true;
  }

  function startProgram() {
    if (state.kluda === "galvene") {
      const target = forLine();
      const start = target.indexOf("rinda[");
      traceback([
        [READ_CALL, "<module>", " ".repeat(READ_CALL.indexOf("nolasit")) + "^".repeat("nolasit_prasmes()".length)],
        [target, "nolasit_prasmes", " ".repeat(start) + "~~~~~^^^^^^^^^^^"]
      ], "KeyError: 'prasmes'", []);
      return;
    }
    const prasmes = [];
    readRows().forEach(function (row) {
      row[1].split(state.kluda === "komats" ? "," : ";").forEach(function (raw) {
        let value = raw;
        if (hasNorm()) {
          value = normalizet(raw);
          if (value === "") { return; }
        }
        prasmes.push(value);
      });
    });
    const skaits = new Map();
    prasmes.forEach(function (p) {
      if (state.kluda === "nulle" || !skaits.has(p)) { skaits.set(p, 0); }
      skaits.set(p, skaits.get(p) + 1);
    });
    const top = Array.from(skaits.entries()).sort(function (a, b) {
      return state.kluda === "reverse" ? a[1] - b[1] : b[1] - a[1];
    });
    const printed = ["Prasmes sludinājumos: " + prasmes.length + ", dažādas: " + skaits.size];
    top.slice(0, 10).forEach(function (pair, index) { printed.push((index + 1) + ". " + pair[0] + " - " + pair[1]); });
    if (!tempLine(printed, skaits)) { return; }
    addLine(printed.join("\n"), "duel-terminal-pre");
    if (state.versija === "papild") {
      waiting = true;
      promptLabel.textContent = QUESTION.trim();
    }
  }

  function answer(raw) {
    addLine(QUESTION + raw);
    stopProgram();
    const mekleta = normalizet(raw);
    const printed = ["Lomas, kurām vajag " + mekleta + ":"];
    readRows().forEach(function (row) {
      row[1].split(";").forEach(function (prasme) {
        if (normalizet(prasme) === mekleta) { printed.push("- " + row[0]); }
      });
    });
    addLine(printed.join("\n"), "duel-terminal-pre");
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "").toLowerCase();

    if (command === "help") {
      addLine("Izmēģini: " + runHint + " · type tema09/prasmes_92.py · type tema09/sludinajumi_92.csv · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "tema09/prasmes_92.py") {
        startProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: " + runHint, "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "tema09/prasmes_92.py") {
        addLine(code().join("\n"), "duel-terminal-pre");
      } else if (arg === "tema09/sludinajumi_92.csv") {
        addLine(csvLines().join("\n"), "duel-terminal-pre");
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

  p92Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (waiting) {
        addLine("# Programma vēl gaida prasmi.", "duel-terminal-note");
        output.scrollTop = output.scrollHeight;
        return;
      }
      submit(chip.dataset.p92Command);
    });
  });

  answerChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (!waiting) {
        addLine(state.versija === "papild"
          ? "# Vispirms palaid programmu: " + runHint
          : "# Prasmi programma jautā tikai papildu uzdevuma versijā. Izvēlies to augšā.", "duel-terminal-note");
        output.scrollTop = output.scrollHeight;
        return;
      }
      submit(chip.dataset.p92Answer);
    });
  });

  // Rindas maiņa pārtrauc programmu, ja tā gaida ievadi, un palaiž jauno failu.
  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const parts = button.dataset.p92Set.split("=");
      state[parts[0]] = parts[1];
      setButtons.forEach(function (other) {
        const otherParts = other.dataset.p92Set.split("=");
        if (otherParts[0] === parts[0]) {
          other.setAttribute("aria-pressed", String(otherParts[1] === parts[1]));
        }
      });
      if (waiting) { stopProgram(); }
      submit(runHint);
    });
  });

  drawQuiz();
  drawGroups();
  drawTrace();
  runCommand(runHint);
}

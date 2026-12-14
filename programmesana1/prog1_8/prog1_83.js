"use strict";

// 8.3 piemērs: (1) "Nosaki sarežģītību": minējums piecām funkcijām un pārbaude ar operāciju skaitītāju;
// (2) cik ilgi strādātu katra Big O klase, ja n būtu 10 … 10 000 000;
// (3) gatavais tema08/83.py terminālī. Laiki ir nejauši, bet tuvi īstiem mērījumiem Windows datorā.
// Terminālis saprot: python, py, type, cls, help.
const p83Form = document.getElementById("p83-terminal-form");

if (p83Form) {
  const input = document.getElementById("p83-terminal-input");
  const output = document.getElementById("p83-terminal-output");
  const chips = document.querySelectorAll("[data-p83-command]");
  const setButtons = document.querySelectorAll("[data-p83-set]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\tema08\\83.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const runHint = "python tema08/83.py";

  function el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) { element.className = className; }
    if (text !== undefined) { element.textContent = text; }
    return element;
  }

  // Binārās meklēšanas soļi (tā pati funkcija kā 8.1 stundā), meklējot skaitli dati = list(range(n)).
  function binarySteps(n, value) {
    let lo = 0;
    let hi = n - 1;
    let steps = 0;
    while (lo <= hi) {
      steps += 1;
      const mid = Math.floor((lo + hi) / 2);
      if (mid === value) { return [mid, steps]; }
      if (mid < value) { lo = mid + 1; } else { hi = mid - 1; }
    }
    return [-1, steps];
  }

  // ---------- 1. daļa: nosaki sarežģītību ----------
  const quiz = document.getElementById("p83-quiz");
  const quizButtons = document.querySelectorAll("[data-p83-quiz]");
  const CLASSES = ["O(1)", "O(log n)", "O(n)", "O(n²)"];
  const SNIPPETS = [
    {
      name: "A",
      code: ["def a(dati):", "    return dati[0]"],
      answer: "O(1)",
      count: function () { return 1; },
      why: "Viena darbība neatkarīgi no saraksta garuma."
    },
    {
      name: "B",
      code: ["def b(dati):", "    kopa = 0", "    for x in dati:", "        kopa += x", "    return kopa"],
      answer: "O(n)",
      count: function (n) { return n; },
      why: "Viens cikls: katram elementam viena darbība."
    },
    {
      name: "C",
      code: ["def c(dati):", "    skaits = 0", "    for x in dati:", "        for y in dati:", "            skaits += 1", "    return skaits"],
      answer: "O(n²)",
      count: function (n) { return n * n; },
      why: "Ligzdots cikls: katram elementam iet cauri visam sarakstam vēlreiz."
    },
    {
      name: "D",
      code: ["def d(dati):", "    kopa = 0", "    for x in dati:", "        kopa += x", "    for x in dati:", "        kopa -= 1", "    return kopa"],
      answer: "O(n)",
      count: function (n) { return 2 * n; },
      why: "Divi cikli VIENS PĒC OTRA, nevis viens otrā: 2·n darbību. Arī tas aug 10 reizes, tātad O(n)."
    },
    {
      name: "E",
      code: ["def e(dati):  # dati ir sakārtoti", "    apaksa, augsa = 0, len(dati) - 1", "    while apaksa <= augsa:", "        vidus = (apaksa + augsa) // 2", "        if dati[vidus] < 0:", "            apaksa = vidus + 1", "        else:", "            augsa = vidus - 1"],
      answer: "O(log n)",
      count: function (n) { return binarySteps(n, -1)[1]; },
      why: "Katrā solī puse datu tiek atmesta: n 10 reizes lielāks, bet soļu tikai par 3 vairāk."
    }
  ];
  const guesses = {};
  let checked = false;

  function fmtInt(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function drawQuiz() {
    quiz.textContent = "";
    SNIPPETS.forEach(function (snippet) {
      const card = el("div", "bigo-card");
      card.appendChild(el("p", "duel-terminal-pre", snippet.code.join("\n")));
      const row = el("div", "terminal-chips");
      row.appendChild(el("span", "duel-terminal-note", "# Minējums " + snippet.name + ":"));
      CLASSES.forEach(function (cls) {
        const button = el("button", "", cls);
        button.type = "button";
        button.setAttribute("aria-pressed", String(guesses[snippet.name] === cls));
        button.addEventListener("click", function () {
          guesses[snippet.name] = cls;
          drawQuiz();
        });
        row.appendChild(button);
      });
      card.appendChild(row);
      if (checked) {
        const counts = [10, 100, 1000].map(function (n) { return snippet.count(n); });
        card.appendChild(el("p", "duel-terminal-line", "Operācijas: n = 10 → " + fmtInt(counts[0]) + ", n = 100 → " + fmtInt(counts[1]) + ", n = 1000 → " + fmtInt(counts[2])));
        const guess = guesses[snippet.name];
        if (!guess) {
          card.appendChild(el("p", "duel-terminal-note", "# Nav minējuma. Pareizi: " + snippet.answer + ". " + snippet.why));
        } else if (guess === snippet.answer) {
          card.appendChild(el("p", "duel-terminal-result", "✓ " + snippet.answer + ". " + snippet.why));
        } else {
          card.appendChild(el("p", "duel-terminal-error", "✗ Tu minēji " + guess + ", bet skaitītājs rāda " + snippet.answer + ". " + snippet.why));
        }
      }
      quiz.appendChild(card);
    });
    if (checked) {
      const right = SNIPPETS.filter(function (s) { return guesses[s.name] === s.answer; }).length;
      quiz.appendChild(el("p", right === SNIPPETS.length ? "duel-terminal-result" : "duel-terminal-line", "Pareizi: " + right + " no " + SNIPPETS.length));
    }
  }

  quizButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      if (button.dataset.p83Quiz === "check") { checked = true; }
      if (button.dataset.p83Quiz === "reset") {
        checked = false;
        Object.keys(guesses).forEach(function (key) { delete guesses[key]; });
      }
      drawQuiz();
    });
  });

  // ---------- 2. daļa: cik ilgi tas būtu ----------
  const growth = document.getElementById("p83-growth");
  const growthButtons = document.querySelectorAll("[data-p83-n]");
  const NS_PER_STEP = 35; // aptuveni viens Python cikla solis šī piemēra mērījumos
  let growthN = 1000;

  function human(ns) {
    if (ns < 1000) { return Math.round(ns) + " ns"; }
    const units = [[86400e9, "dienas"], [3600e9, "h"], [60e9, "min"], [1e9, "s"], [1e6, "ms"], [1e3, "µs"]];
    for (let k = 0; k < units.length; k += 1) {
      if (ns >= units[k][0]) {
        const value = ns / units[k][0];
        return (value >= 100 ? Math.round(value) : value.toFixed(1)).toString().replace(".", ",") + " " + units[k][1];
      }
    }
    return ns + " ns";
  }

  function drawGrowth() {
    growth.textContent = "";
    const n = growthN;
    const rows = [
      ["O(1)", "saraksts[0]", 1],
      ["O(log n)", "binārā meklēšana", binarySteps(n, -1)[1]],
      ["O(n)", "viens cikls", n],
      ["O(n²)", "divi ligzdoti cikli", n * n]
    ];
    const max = Math.log10(n * n) + 1;
    rows.forEach(function (row) {
      const line = el("div", "bigo-row" + (row[2] * NS_PER_STEP > 1e9 ? " is-slow" : ""));
      line.appendChild(el("span", "bigo-label", row[0]));
      const track = el("span", "bigo-track");
      const fill = el("span", "bigo-fill");
      fill.style.width = Math.max(2, Math.round((Math.log10(row[2]) + 1) / max * 100)) + "%";
      track.appendChild(fill);
      line.appendChild(track);
      line.appendChild(el("span", "bigo-value", fmtInt(row[2]) + (row[2] % 10 === 1 && row[2] % 100 !== 11 ? " solis" : " soļi") + " · ~" + human(row[2] * NS_PER_STEP)));
      line.appendChild(el("small", "bigo-note", row[1]));
      growth.appendChild(line);
    });
    growth.appendChild(el("p", "duel-terminal-note", "# Joslas ir logaritmiskā mērogā: katra iedaļa ir 10 reizes vairāk soļu. Laiks: ~" + NS_PER_STEP + " ns vienam solim."));
  }

  growthButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      growthN = Number(button.dataset.p83N);
      growthButtons.forEach(function (other) { other.setAttribute("aria-pressed", String(other === button)); });
      drawGrowth();
    });
  });

  // ---------- 3. daļa: gatavais 83.py ----------
  const state = {
    pulkstenis: "perf", // time.perf_counter() vai time.time()
    mekletais: "beigas" // papildu uzdevums: dati[-1], dati[n // 2] vai -1
  };
  const TARGETS = { beigas: "dati[-1]", vidus: "dati[n // 2]", nav: "-1" };

  function code() {
    const clock = state.pulkstenis === "perf" ? "time.perf_counter()" : "time.time()";
    return [
      "import time",
      "",
      "",
      "def izmeri(funkcija, dati):",
      "    sakums = " + clock,
      "    funkcija(dati)",
      "    beigas = " + clock,
      "    return (beigas - sakums) * 1_000_000  # mikrosekundes",
      "",
      "",
      "# 1. uzdevums: O(1)",
      "def iegut_pirmo(dati):",
      "    return dati[0]",
      "",
      "",
      "for dati in (list(range(10)), list(range(1_000_000))):",
      "    print(f\"iegut_pirmo, {len(dati):>7} elementi: {izmeri(iegut_pirmo, dati):.1f} µs\")",
      "",
      "",
      "# 2. uzdevums: O(n) pret O(n²)",
      "def viens_cikls(dati):",
      "    kopa = 0",
      "    for x in dati:",
      "        kopa += x",
      "    return kopa",
      "",
      "",
      "def divi_cikli(dati):",
      "    skaits = 0",
      "    for x in dati:",
      "        for y in dati:",
      "            skaits += 1",
      "    return skaits",
      "",
      "",
      "print()",
      "laiki_n = []",
      "laiki_n2 = []",
      "for n in (100, 1000):",
      "    dati = list(range(n))",
      "    laiki_n.append(izmeri(viens_cikls, dati))",
      "    laiki_n2.append(izmeri(divi_cikli, dati))",
      "    print(f\"n = {n:4}: O(n) {laiki_n[-1]:8.1f} µs   O(n²) {laiki_n2[-1]:9.1f} µs\")",
      "reizes_n = laiki_n[1] / laiki_n[0]",
      "reizes_n2 = laiki_n2[1] / laiki_n2[0]",
      "print(f\"Dati 10x vairāk: O(n) laiks {reizes_n:.0f}x, O(n²) laiks {reizes_n2:.0f}x\")",
      "",
      "",
      "# 3. uzdevums: minējums un operāciju skaitītājs",
      "def a_pirmais(dati):",
      "    operacijas = 0",
      "    x = dati[0]",
      "    operacijas += 1",
      "    return operacijas",
      "",
      "",
      "def b_viens(dati):",
      "    operacijas = 0",
      "    for x in dati:",
      "        operacijas += 1",
      "    return operacijas",
      "",
      "",
      "def c_divi(dati):",
      "    operacijas = 0",
      "    for x in dati:",
      "        for y in dati:",
      "            operacijas += 1",
      "    return operacijas",
      "",
      "",
      "print()",
      "for funkcija, minejums in ((a_pirmais, \"O(1)\"), (b_viens, \"O(n)\"), (c_divi, \"O(n²)\")):",
      "    mazs = funkcija(list(range(10)))",
      "    liels = funkcija(list(range(100)))",
      "    reizes = liels // mazs",
      "    if reizes == 1:",
      "        merijums = \"O(1)\"",
      "    elif reizes == 10:",
      "        merijums = \"O(n)\"",
      "    else:",
      "        merijums = \"O(n²)\"",
      "    print(f\"{funkcija.__name__:9}: 10 → {mazs:3}, 100 → {liels:5}, minējums {minejums}, mērījums {merijums}\")",
      "# Big O nemēra sekundēs, jo sekundes atkarīgas no datora, bet soļu skaita pieaugums ne.",
      "",
      "",
      "# Papildu uzdevums: O(log n)",
      "def binary_search(saraksts, mekletais):",
      "    apaksa = 0",
      "    augsa = len(saraksts) - 1",
      "    soli = 0",
      "    while apaksa <= augsa:",
      "        soli += 1",
      "        vidus = (apaksa + augsa) // 2",
      "        if saraksts[vidus] == mekletais:",
      "            return vidus, soli",
      "        elif saraksts[vidus] < mekletais:",
      "            apaksa = vidus + 1",
      "        else:",
      "            augsa = vidus - 1",
      "    return -1, soli",
      "",
      "",
      "print()",
      "for n in (100, 1000, 10_000):",
      "    dati = list(range(n))",
      "    vieta, soli = binary_search(dati, " + TARGETS[state.mekletais] + ")",
      "    print(f\"binary_search, n = {n:5}: indekss {vieta:4}, soļi {soli:2}\")"
    ];
  }

  function pad(text, width) {
    text = String(text);
    while (text.length < width) { text = " " + text; }
    return text;
  }

  function padRight(text, width) {
    text = String(text);
    while (text.length < width) { text += " "; }
    return text;
  }

  // Ilgums mikrosekundēs, kā to redz Python: perf_counter skaita 0,1 µs soļos,
  // bet time.time() operētājsistēmā Windows līdz Python 3.12 mainās tikai ik pēc 15 625 µs.
  function measure(realUs) {
    if (state.pulkstenis === "perf") {
      return Math.max(1, Math.round(realUs * 10)) / 10;
    }
    const tick = 15625;
    const phase = Math.random() * tick;
    return Math.floor((phase + realUs) / tick) * tick;
  }

  function noise() { return 0.85 + Math.random() * 0.4; }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function runProgram() {
    const printed = [];
    [10, 1000000].forEach(function (n) {
      printed.push("iegut_pirmo, " + pad(n, 7) + " elementi: " + measure(0.2 + Math.random() * 0.9).toFixed(1) + " µs");
    });
    printed.push("");
    const tn = [];
    const tn2 = [];
    [100, 1000].forEach(function (n) {
      tn.push(measure(0.6 + n * 0.028 * noise()));
      tn2.push(measure(1 + n * n * 0.034 * noise()));
      printed.push("n = " + pad(n, 4) + ": O(n) " + pad(tn[tn.length - 1].toFixed(1), 8) + " µs   O(n²) " + pad(tn2[tn2.length - 1].toFixed(1), 9) + " µs");
    });
    const lines = code();
    const zeroLine = tn[0] === 0 ? "reizes_n = laiki_n[1] / laiki_n[0]" : tn2[0] === 0 ? "reizes_n2 = laiki_n2[1] / laiki_n2[0]" : null;
    if (zeroLine) {
      addLine(printed.join("\n"), "duel-terminal-pre");
      const at = zeroLine.indexOf("=") + 2;
      const left = zeroLine.slice(at, zeroLine.indexOf(" /"));
      const right = zeroLine.slice(zeroLine.indexOf("/ ") + 2);
      addLine([
        "Traceback (most recent call last):",
        "  File \"" + filePath + "\", line " + (lines.indexOf(zeroLine) + 1) + ", in <module>",
        "    " + zeroLine,
        "    " + " ".repeat(at) + "~".repeat(left.length + 1) + "^" + "~".repeat(right.length + 1),
        "ZeroDivisionError: float division by zero"
      ].join("\n"), "duel-terminal-pre duel-terminal-error");
      return;
    }
    printed.push("Dati 10x vairāk: O(n) laiks " + (tn[1] / tn[0]).toFixed(0) + "x, O(n²) laiks " + (tn2[1] / tn2[0]).toFixed(0) + "x");
    printed.push("");
    [["a_pirmais", "O(1)", function () { return 1; }], ["b_viens", "O(n)", function (n) { return n; }], ["c_divi", "O(n²)", function (n) { return n * n; }]].forEach(function (f) {
      const mazs = f[2](10);
      const liels = f[2](100);
      const reizes = Math.floor(liels / mazs);
      const merijums = reizes === 1 ? "O(1)" : reizes === 10 ? "O(n)" : "O(n²)";
      printed.push(padRight(f[0], 9) + ": 10 → " + pad(mazs, 3) + ", 100 → " + pad(liels, 5) + ", minējums " + f[1] + ", mērījums " + merijums);
    });
    printed.push("");
    [100, 1000, 10000].forEach(function (n) {
      const value = state.mekletais === "beigas" ? n - 1 : state.mekletais === "vidus" ? Math.floor(n / 2) : -1;
      const result = binarySteps(n, value);
      printed.push("binary_search, n = " + pad(n, 5) + ": indekss " + pad(result[0], 4) + ", soļi " + pad(result[1], 2));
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
      addLine("Izmēģini: " + runHint + " · type tema08/83.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "tema08/83.py") {
        runProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: " + runHint, "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "tema08/83.py") {
        addLine(code().join("\n"), "duel-terminal-pre");
      } else {
        addLine("type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else {
      addLine("Šis piemērs saprot tikai komandas python, type, cls un help.", "duel-terminal-error");
    }
  }

  function submit(text) {
    runCommand(text);
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  p83Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () { submit(chip.dataset.p83Command); });
  });

  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const at = button.dataset.p83Set.indexOf("=");
      const key = button.dataset.p83Set.slice(0, at);
      state[key] = button.dataset.p83Set.slice(at + 1);
      setButtons.forEach(function (other) {
        if (other.dataset.p83Set.slice(0, other.dataset.p83Set.indexOf("=")) === key) {
          other.setAttribute("aria-pressed", String(other === button));
        }
      });
      submit(runHint);
    });
  });

  drawQuiz();
  drawGrowth();
  runCommand(runHint);
}

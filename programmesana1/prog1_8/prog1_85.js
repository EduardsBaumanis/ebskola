"use strict";

// 8.5 piemērs: (1) kā "x in" strādā sarakstā un kopā (vienkāršota kopa ar 16 vietām);
// (2) "Izvēlies struktūru": saraksts, kopa vai vārdnīca sešiem uzdevumiem;
// (3) gatavais tema08/85.py terminālī. Laiki ir nejauši, bet tuvi īstiem mērījumiem Windows datorā.
// Terminālis saprot: python, py, type, cls, help.
const p85Form = document.getElementById("p85-terminal-form");

if (p85Form) {
  const input = document.getElementById("p85-terminal-input");
  const output = document.getElementById("p85-terminal-output");
  const chips = document.querySelectorAll("[data-p85-command]");
  const setButtons = document.querySelectorAll("[data-p85-set]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\tema08\\85.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const runHint = "python tema08/85.py";

  function el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) { element.className = className; }
    if (text !== undefined) { element.textContent = text; }
    return element;
  }

  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const keep = copy[i];
      copy[i] = copy[j];
      copy[j] = keep;
    }
    return copy;
  }

  // ---------- 1. daļa: x in saraksts pret x in kopa ----------
  const lookup = document.getElementById("p85-lookup");
  const lookupButtons = document.querySelectorAll("[data-p85-x]");
  const SIZE = 16;
  const VALUES = [12, 7, 33, 20, 5, 18, 41, 44, 26];
  const slots = [];
  for (let k = 0; k < SIZE; k += 1) { slots.push(null); }
  VALUES.forEach(function (value) {
    let slot = value % SIZE;
    while (slots[slot] !== null) { slot = (slot + 1) % SIZE; }
    slots[slot] = value;
  });
  let x = 26;

  function strip(cells) {
    const row = el("div", "search-strip");
    cells.forEach(function (cell) {
      const box = el("div", "search-cell " + cell.cls);
      box.appendChild(el("span", "", cell.text));
      box.appendChild(el("small", "", cell.label));
      row.appendChild(box);
    });
    return row;
  }

  function drawLookup() {
    lookup.textContent = "";
    // saraksts: pēc kārtas
    const found = VALUES.indexOf(x);
    const listChecks = found === -1 ? VALUES.length : found + 1;
    lookup.appendChild(el("p", "duel-terminal-note", "# " + x + " in saraksts: pārbauda pēc kārtas no sākuma"));
    lookup.appendChild(strip(VALUES.map(function (value, index) {
      let cls = "";
      if (index === found) { cls = "is-found"; } else if (index < listChecks) { cls = "is-checked"; }
      return { text: String(value), label: "[" + index + "]", cls: cls };
    })));
    lookup.appendChild(el("p", found === -1 ? "duel-terminal-error" : "duel-terminal-result",
      (found === -1 ? "False" : "True") + " pēc " + listChecks + (listChecks === 1 ? " pārbaudes" : " pārbaudēm") + (found === -1 ? ": lai pateiktu \"nav\", jāapskata viss saraksts." : "")));
    // kopa: vietu aprēķina
    const start = x % SIZE;
    const visited = [];
    let slot = start;
    while (slots[slot] !== null && slots[slot] !== x) { visited.push(slot); slot = (slot + 1) % SIZE; }
    visited.push(slot);
    const inSet = slots[slot] === x;
    lookup.appendChild(el("p", "duel-terminal-note", "# " + x + " in kopa: vieta = " + x + " % " + SIZE + " = " + start));
    lookup.appendChild(strip(slots.map(function (value, index) {
      let cls = value === null ? "is-empty" : "";
      if (visited.indexOf(index) !== -1) { cls = index === slot && inSet ? "is-found" : "is-current"; }
      return { text: value === null ? "·" : String(value), label: String(index), cls: cls };
    })));
    let text = (inSet ? "True" : "False") + " pēc " + visited.length + (visited.length === 1 ? " pārbaudes" : " pārbaudēm");
    if (visited.length > 1) { text += ": vieta " + start + " jau bija aizņemta, tāpēc kopa skatās nākamo vietu"; }
    if (!inSet) { text += (visited.length > 1 ? ", līdz atrod tukšu vietu." : ": vieta " + slot + " ir tukša, tātad skaitļa kopā nav."); }
    lookup.appendChild(el("p", inSet ? "duel-terminal-result" : "duel-terminal-error", text + (inSet ? (visited.length === 1 ? ": nav jāskatās neviens cits elements." : ".") : "")));
  }

  lookupButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      x = Number(button.dataset.p85X);
      lookupButtons.forEach(function (other) { other.setAttribute("aria-pressed", String(other === button)); });
      drawLookup();
    });
  });

  // ---------- 2. daļa: izvēlies struktūru ----------
  const quiz = document.getElementById("p85-quiz");
  const quizButtons = document.querySelectorAll("[data-p85-quiz]");
  const KINDS = ["saraksts", "kopa", "vārdnīca"];
  const TASKS = [
    { text: "TOP 5 labākie rezultāti, sākot no lielākā", answer: "saraksts", why: "Vajag secību, un diviem spēlētājiem var būt vienādi punkti. Kopa izmestu dublikātu un sajauktu secību." },
    { text: "Vai šis spēlētāja vārds jau ir aizņemts?", answer: "kopa", why: "Vajag tikai atbildi jā vai nē, un katrs vārds ir tikai vienreiz. \"vards in kopa\" ir O(1)." },
    { text: "Spēlētāja profils: vārds, līmenis, punkti", answer: "vārdnīca", why: "Katru vērtību atrod pēc nosaukuma: profils[\"limenis\"]." },
    { text: "Rinda uz spēli: kurš pieteicās pirmais, spēlē pirmais", answer: "saraksts", why: "Svarīga pieteikšanās secība, un pirmo paņem ar [0]." },
    { text: "Cik dažādas valstis šodien apmeklēja lapu?", answer: "kopa", why: "Atkārtotās valstis pazūd pašas, un atbilde ir len(kopa)." },
    { text: "Katram vārdam tā punktu skaits", answer: "vārdnīca", why: "Vārds ir atslēga, punkti ir vērtība: punkti[\"Eva\"]." }
  ];
  const guesses = {};
  let checked = false;

  function drawQuiz() {
    quiz.textContent = "";
    TASKS.forEach(function (task, index) {
      const card = el("div", "bigo-card");
      card.appendChild(el("p", "duel-terminal-line", (index + 1) + ". " + task.text));
      const row = el("div", "terminal-chips");
      KINDS.forEach(function (kind) {
        const button = el("button", "", kind);
        button.type = "button";
        button.setAttribute("aria-pressed", String(guesses[index] === kind));
        button.addEventListener("click", function () {
          guesses[index] = kind;
          drawQuiz();
        });
        row.appendChild(button);
      });
      card.appendChild(row);
      if (checked) {
        const guess = guesses[index];
        if (!guess) {
          card.appendChild(el("p", "duel-terminal-note", "# Nav izvēles. Piemērots: " + task.answer + ". " + task.why));
        } else if (guess === task.answer) {
          card.appendChild(el("p", "duel-terminal-result", "✓ " + task.answer + ". " + task.why));
        } else {
          card.appendChild(el("p", "duel-terminal-error", "✗ Tu izvēlējies: " + guess + ". Piemērots: " + task.answer + ". " + task.why));
        }
      }
      quiz.appendChild(card);
    });
    if (checked) {
      const right = TASKS.filter(function (task, index) { return guesses[index] === task.answer; }).length;
      quiz.appendChild(el("p", right === TASKS.length ? "duel-terminal-result" : "duel-terminal-line", "Pareizi: " + right + " no " + TASKS.length));
    }
  }

  quizButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      if (button.dataset.p85Quiz === "check") { checked = true; }
      if (button.dataset.p85Quiz === "reset") {
        checked = false;
        Object.keys(guesses).forEach(function (key) { delete guesses[key]; });
      }
      drawQuiz();
    });
  });

  // ---------- 3. daļa: gatavais 85.py ----------
  const state = {
    pulkstenis: "perf", // time.perf_counter() vai time.time()
    mekletais: "beigas",// n - 1, 0 vai -1
    kluda: "ne"         // 1. uzdevuma 8. solis: print(vardi_kopa[0])
  };
  const TARGETS = { beigas: "n - 1", sakums: "0", nav: "-1" };

  function code() {
    const clock = state.pulkstenis === "perf" ? "time.perf_counter()" : "time.time()";
    const lines = [
      "import time",
      "",
      "# 1. uzdevums: saraksts, kopa un vārdnīca",
      "vardi_saraksts = [\"Anna\", \"Eva\", \"Anna\"]",
      "vardi_kopa = set(vardi_saraksts)",
      "punkti = {\"Anna\": 120, \"Eva\": 95}",
      "print(vardi_saraksts)",
      "print(vardi_kopa)",
      "print(punkti[\"Eva\"])",
      "print(vardi_saraksts[0])"
    ];
    if (state.kluda === "ja") { lines.push("print(vardi_kopa[0])"); }
    lines.push(
      "",
      "",
      "# 2. uzdevums un papildu uzdevums: x in saraksts / kopa / vārdnīca",
      "def izmeri(mekletais, dati):",
      "    sakums = " + clock,
      "    atrasts = mekletais in dati",
      "    laiks = " + clock + " - sakums",
      "    return atrasts, laiks",
      "",
      "",
      "n = 200000",
      "dati_saraksts = list(range(n))",
      "dati_kopa = set(dati_saraksts)",
      "vardnica = {i: i for i in range(n)}",
      "mekletais = " + TARGETS[state.mekletais],
      "",
      "atrasts_s, laiks_s = izmeri(mekletais, dati_saraksts)",
      "atrasts_k, laiks_k = izmeri(mekletais, dati_kopa)",
      "atrasts_v, laiks_v = izmeri(mekletais, vardnica)",
      "print()",
      "print(f\"Meklēju {mekletais}\")",
      "print(f\"Saraksts: {atrasts_s}  ({laiks_s:.6f} s)\")",
      "print(f\"Kopa:     {atrasts_k}  ({laiks_k:.6f} s)\")",
      "print(f\"Vārdnīca: {atrasts_v}  ({laiks_v:.6f} s)\")",
      "reizes = laiks_s / laiks_k",
      "print(f\"Kopa ir ~{reizes:.0f}x ātrāka par sarakstu\")",
      "# Kopa nepārbauda elementus pēc kārtas, bet aprēķina vietu: tā ir O(1), nevis O(n).",
      "# Vārdnīca papildus katrai atslēgai glabā vērtību: vardnica[199999].",
      "",
      "",
      "# 3. uzdevums: struktūras izvēle",
      "top5 = [980, 870, 870, 640, 500]         # saraksts: secība un vienādi rezultāti ir svarīgi",
      "speletaji = {\"Anna\", \"Eva\", \"Jānis\"}     # kopa: ātri pārbaudīt, vai vārds jau ir aizņemts",
      "profils = {\"vards\": \"Anna\", \"limenis\": 7, \"punkti\": 120}  # vārdnīca: vērtība pēc atslēgas",
      "",
      "speletaji.add(\"Eva\")                     # dublikāts kopā nenonāk",
      "print()",
      "print(speletaji)",
      "print(\"Eva\" in speletaji)",
      "print(profils[\"limenis\"])",
      "print(top5)",
      "print(set(top5))                         # kopa izmet vienu 870 un sajauc secību: TOP 5 tā neder"
    );
    return lines;
  }

  // Ilgums sekundēs, kā to redz Python: perf_counter skaita 0,1 µs soļos, bet time.time()
  // operētājsistēmā Windows līdz Python 3.12 mainās tikai ik pēc ~15,6 ms.
  function measure(realSeconds) {
    const tick = state.pulkstenis === "perf" ? 1e-7 : 0.015625;
    const ticks = Math.floor(Math.random() + realSeconds / tick);
    return ticks === 0 ? 0 : ticks * tick + (Math.random() - 0.5) * (state.pulkstenis === "perf" ? 1e-12 : 6e-7);
  }

  function pyStrSet(items) {
    return "{" + shuffle(items).map(function (item) { return "'" + item + "'"; }).join(", ") + "}";
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function runProgram() {
    const printed = ["['Anna', 'Eva', 'Anna']", pyStrSet(["Anna", "Eva"]), "95", "Anna"];
    const lines = code();
    if (state.kluda === "ja") {
      addLine(printed.join("\n"), "duel-terminal-pre");
      addLine([
        "Traceback (most recent call last):",
        "  File \"" + filePath + "\", line " + (lines.indexOf("print(vardi_kopa[0])") + 1) + ", in <module>",
        "    print(vardi_kopa[0])",
        "          ~~~~~~~~~~^^^",
        "TypeError: 'set' object is not subscriptable"
      ].join("\n"), "duel-terminal-pre duel-terminal-error");
      return;
    }
    const value = state.mekletais === "beigas" ? 199999 : state.mekletais === "sakums" ? 0 : -1;
    const found = value !== -1 ? "True" : "False";
    const listReal = value === 0 ? 0.0000001 + Math.random() * 0.0000001 : 0.0014 + Math.random() * 0.0004;
    const tList = measure(listReal);
    const tSet = measure(0.00000015 + Math.random() * 0.0000003);
    const tDict = measure(0.00000015 + Math.random() * 0.0000003);
    printed.push(
      "",
      "Meklēju " + value,
      "Saraksts: " + found + "  (" + tList.toFixed(6) + " s)",
      "Kopa:     " + found + "  (" + tSet.toFixed(6) + " s)",
      "Vārdnīca: " + found + "  (" + tDict.toFixed(6) + " s)"
    );
    if (tSet === 0) {
      addLine(printed.join("\n"), "duel-terminal-pre");
      addLine([
        "Traceback (most recent call last):",
        "  File \"" + filePath + "\", line " + (lines.indexOf("reizes = laiks_s / laiks_k") + 1) + ", in <module>",
        "    reizes = laiks_s / laiks_k",
        "             ~~~~~~~~^~~~~~~~~",
        "ZeroDivisionError: float division by zero"
      ].join("\n"), "duel-terminal-pre duel-terminal-error");
      return;
    }
    printed.push(
      "Kopa ir ~" + (tList / tSet).toFixed(0) + "x ātrāka par sarakstu",
      "",
      pyStrSet(["Anna", "Eva", "Jānis"]),
      "True",
      "7",
      "[980, 870, 870, 640, 500]",
      "{640, 980, 500, 870}"
    );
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
      addLine("Izmēģini: " + runHint + " · type tema08/85.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "tema08/85.py") {
        runProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: " + runHint, "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "tema08/85.py") {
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

  p85Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () { submit(chip.dataset.p85Command); });
  });

  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const at = button.dataset.p85Set.indexOf("=");
      const key = button.dataset.p85Set.slice(0, at);
      state[key] = button.dataset.p85Set.slice(at + 1);
      setButtons.forEach(function (other) {
        if (other.dataset.p85Set.slice(0, other.dataset.p85Set.indexOf("=")) === key) {
          other.setAttribute("aria-pressed", String(other === button));
        }
      });
      submit(runHint);
    });
  });

  drawLookup();
  drawQuiz();
  runCommand(runHint);
}

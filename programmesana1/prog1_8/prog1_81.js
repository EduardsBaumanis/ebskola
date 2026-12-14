"use strict";

// 8.1 piemērs: (1) lineārā un binārā meklēšana soli pa solim stundas koda piemēra sarakstā;
// (2) gatavais tema08/81.py terminālī: nejauši ID, abas meklēšanas ar soļu skaitu un index().
// Terminālis saprot: python, py, type, cls, help.
const p81Form = document.getElementById("p81-terminal-form");

if (p81Form) {
  const input = document.getElementById("p81-terminal-input");
  const output = document.getElementById("p81-terminal-output");
  const chips = document.querySelectorAll("[data-p81-command]");
  const setButtons = document.querySelectorAll("[data-p81-set]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\tema08\\81.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const runHint = "python tema08/81.py";

  // ---------- 1. daļa: meklēšana soli pa solim ----------
  const viz = document.getElementById("p81-viz");
  const vizButtons = document.querySelectorAll("[data-p81-step]");
  const targetButtons = document.querySelectorAll("[data-p81-target]");
  const orderButtons = document.querySelectorAll("[data-p81-order]");
  const targetInput = document.getElementById("p81-target-input");
  const DATI = [42, 15, 8, 99, 23, 4, 16, 81, 100, 5, 1, 33, 50, 60, 11];
  let target = 42;
  let sorted = true;
  let lin;
  let bin;

  function list() {
    return sorted ? DATI.slice().sort(function (a, b) { return a - b; }) : DATI.slice();
  }

  function resetSearch() {
    lin = { next: 0, steps: 0, done: false, result: null };
    bin = { lo: 0, hi: DATI.length - 1, mid: null, steps: 0, done: false, result: null, checked: [] };
  }

  function stepLinear() {
    const data = list();
    if (lin.done) { return; }
    lin.steps += 1;
    if (data[lin.next] === target) {
      lin.done = true;
      lin.result = lin.next;
      return;
    }
    lin.next += 1;
    if (lin.next >= data.length) {
      lin.done = true;
      lin.result = -1;
    }
  }

  function stepBinary() {
    const data = list();
    if (bin.done) { return; }
    if (bin.lo > bin.hi) {
      bin.done = true;
      bin.result = -1;
      bin.mid = null;
      return;
    }
    bin.steps += 1;
    bin.mid = Math.floor((bin.lo + bin.hi) / 2);
    bin.checked.push(bin.mid);
    if (data[bin.mid] === target) {
      bin.done = true;
      bin.result = bin.mid;
    } else if (data[bin.mid] < target) {
      bin.lo = bin.mid + 1;
    } else {
      bin.hi = bin.mid - 1;
    }
    if (!bin.done && bin.lo > bin.hi) {
      bin.done = true;
      bin.result = -1;
    }
  }

  function el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) { element.className = className; }
    if (text !== undefined) { element.textContent = text; }
    return element;
  }

  function strip(title, data, classFor, labelFor) {
    const block = el("div", "search-block");
    block.appendChild(el("p", "duel-terminal-note", title));
    const row = el("div", "search-strip");
    data.forEach(function (value, index) {
      const cellEl = el("div", "search-cell " + classFor(index));
      cellEl.appendChild(el("span", "", String(value)));
      cellEl.appendChild(el("small", "", "[" + index + "]"));
      const label = labelFor(index);
      if (label) { cellEl.appendChild(el("small", "search-mark", label)); }
      row.appendChild(cellEl);
    });
    block.appendChild(row);
    return block;
  }

  // Latviešu skaitļa forma: 1, 21, 31 … solis; pārējie soļi.
  function soli(n, one, many) {
    return n + " " + (n % 10 === 1 && n % 100 !== 11 ? one : many);
  }

  function status(state, name) {
    if (!state.done) { return name + ": " + soli(state.steps, "solis", "soļi"); }
    if (state.result === -1) { return name + ": nav atrasts (-1) pēc " + soli(state.steps, "soļa", "soļiem"); }
    return name + ": atrasts indeksā " + state.result + " pēc " + soli(state.steps, "soļa", "soļiem");
  }

  function drawViz() {
    const data = list();
    viz.textContent = "";
    viz.appendChild(el("p", "duel-terminal-pre", (sorted ? "dati = sorted([...])" : "dati = [...]  # nav sakārtots") + "\nmekletais = " + target));
    viz.appendChild(strip("# Lineārā meklēšana: pārbauda pēc kārtas", data, function (i) {
      if (lin.done && lin.result === i) { return "is-found"; }
      if (i < lin.next || (lin.done && lin.result === -1)) { return "is-checked"; }
      if (!lin.done && i === lin.next && lin.steps > 0) { return "is-current"; }
      return "";
    }, function (i) { return !lin.done && i === lin.next ? "nākamais" : ""; }));
    viz.appendChild(el("p", lin.done ? (lin.result === -1 ? "duel-terminal-error" : "duel-terminal-result") : "duel-terminal-line", status(lin, "Lineārā")));
    viz.appendChild(strip("# Binārā meklēšana: pārbauda vidu un atmet pusi", data, function (i) {
      if (bin.done && bin.result === i) { return "is-found"; }
      if (bin.mid === i) { return "is-current"; }
      if (bin.done || i < bin.lo || i > bin.hi) { return "is-out"; }
      return "";
    }, function (i) {
      if (bin.done) { return ""; }
      const marks = [];
      if (i === bin.lo) { marks.push("apakša"); }
      if (i === bin.hi) { marks.push("augša"); }
      return marks.join(" ");
    }));
    let binStatus = status(bin, "Binārā");
    if (bin.mid !== null && !bin.done) { binStatus += " · vidus = " + bin.mid + ", saraksts[vidus] = " + data[bin.mid]; }
    if (bin.done && bin.result === -1 && data.indexOf(target) !== -1) {
      binStatus += ". Bet " + target + " sarakstā IR: binārā meklēšana strādā tikai sakārtotā sarakstā.";
    }
    viz.appendChild(el("p", bin.done ? (bin.result === -1 ? "duel-terminal-error" : "duel-terminal-result") : "duel-terminal-line", binStatus));
  }

  function setTarget(value) {
    target = value;
    targetButtons.forEach(function (button) { button.setAttribute("aria-pressed", String(Number(button.dataset.p81Target) === target)); });
    resetSearch();
    drawViz();
  }

  vizButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const what = button.dataset.p81Step;
      if (what === "linear") { stepLinear(); }
      if (what === "binary") { stepBinary(); }
      if (what === "both") { stepLinear(); stepBinary(); }
      if (what === "all") {
        while (!lin.done) { stepLinear(); }
        while (!bin.done) { stepBinary(); }
      }
      if (what === "reset") { resetSearch(); }
      drawViz();
    });
  });

  targetButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      targetInput.value = button.dataset.p81Target;
      setTarget(Number(button.dataset.p81Target));
    });
  });

  targetInput.addEventListener("change", function () {
    const value = Number(targetInput.value);
    if (targetInput.value.trim() !== "" && Number.isInteger(value)) { setTarget(value); }
  });

  orderButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      sorted = button.dataset.p81Order === "sorted";
      orderButtons.forEach(function (other) { other.setAttribute("aria-pressed", String(other === button)); });
      resetSearch();
      drawViz();
    });
  });

  // ---------- 2. daļa: gatavais 81.py ----------
  const state = {
    n: "20",            // N = 20 vai 1000
    sort: "ja",         // ids.sort()
    mekletais: "beigas",// ids[0], ids[N // 2], ids[-1] vai 0
    tryblok: "ja"       // papildu uzdevums: index() try/except ValueError
  };
  const TARGETS = { sakums: "ids[0]", vidus: "ids[N // 2]", beigas: "ids[-1]", nav: "0" };

  function code() {
    const lines = [
      "import random",
      "",
      "",
      "def linear_search(saraksts, mekletais):",
      "    soli = 0",
      "    for i, elements in enumerate(saraksts):",
      "        soli += 1",
      "        if elements == mekletais:",
      "            return i, soli",
      "    return -1, soli",
      "",
      "",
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
      "N = " + state.n,
      "ids = []",
      "while len(ids) < N:",
      "    jauns = random.randint(1, N * 5)",
      "    if jauns not in ids:",
      "        ids.append(jauns)"
    ];
    if (state.sort === "ja") { lines.push("ids.sort()"); }
    lines.push(
      "print(f\"Sarakstā {len(ids)} ID\")",
      "if N <= 20:",
      "    print(ids)",
      "",
      "mekletais = " + TARGETS[state.mekletais],
      "print(f\"Meklēju {mekletais}\")",
      "vieta, soli = linear_search(ids, mekletais)",
      "print(f\"Lineārā: indekss {vieta}, soļi {soli}\")",
      "vieta, soli = binary_search(ids, mekletais)",
      "print(f\"Binārā:  indekss {vieta}, soļi {soli}\")",
      ""
    );
    if (state.tryblok === "ja") {
      lines.push(
        "try:",
        "    vieta = ids.index(mekletais)",
        "    print(f\"index(): {vieta}\")",
        "except ValueError as kluda:",
        "    print(f\"index(): ValueError: {kluda}\")"
      );
    } else {
      lines.push("vieta = ids.index(mekletais)", "print(f\"index(): {vieta}\")");
    }
    return lines;
  }

  // random.randint(a, b) vietā: vienmērīgi nejaušs vesels skaitlis no a līdz b.
  function randint(a, b) {
    return a + Math.floor(Math.random() * (b - a + 1));
  }

  function linearSearch(data, value) {
    for (let i = 0; i < data.length; i += 1) {
      if (data[i] === value) { return [i, i + 1]; }
    }
    return [-1, data.length];
  }

  function binarySearch(data, value) {
    let lo = 0;
    let hi = data.length - 1;
    let steps = 0;
    while (lo <= hi) {
      steps += 1;
      const mid = Math.floor((lo + hi) / 2);
      if (data[mid] === value) { return [mid, steps]; }
      if (data[mid] < value) { lo = mid + 1; } else { hi = mid - 1; }
    }
    return [-1, steps];
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function runProgram() {
    const n = Number(state.n);
    const ids = [];
    const seen = {};
    while (ids.length < n) {
      const jauns = randint(1, n * 5);
      if (!seen[jauns]) {
        seen[jauns] = true;
        ids.push(jauns);
      }
    }
    if (state.sort === "ja") { ids.sort(function (a, b) { return a - b; }); }
    const printed = ["Sarakstā " + ids.length + " ID"];
    if (n <= 20) { printed.push("[" + ids.join(", ") + "]"); }
    const value = state.mekletais === "sakums" ? ids[0] : state.mekletais === "vidus" ? ids[Math.floor(n / 2)] : state.mekletais === "beigas" ? ids[n - 1] : 0;
    printed.push("Meklēju " + value);
    const lin1 = linearSearch(ids, value);
    printed.push("Lineārā: indekss " + lin1[0] + ", soļi " + lin1[1]);
    const bin1 = binarySearch(ids, value);
    printed.push("Binārā:  indekss " + bin1[0] + ", soļi " + bin1[1]);
    const found = ids.indexOf(value);
    if (found !== -1) {
      printed.push("index(): " + found);
    } else if (state.tryblok === "ja") {
      printed.push("index(): ValueError: " + value + " is not in list");
    } else {
      const lines = code();
      const text = "vieta = ids.index(mekletais)";
      addLine(printed.join("\n"), "duel-terminal-pre");
      addLine([
        "Traceback (most recent call last):",
        "  File \"" + filePath + "\", line " + (lines.indexOf(text) + 1) + ", in <module>",
        "    " + text,
        "    " + " ".repeat(8) + "^".repeat(20),
        "ValueError: " + value + " is not in list"
      ].join("\n"), "duel-terminal-pre duel-terminal-error");
      return;
    }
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
      addLine("Izmēģini: " + runHint + " · type tema08/81.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "tema08/81.py") {
        runProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: " + runHint, "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "tema08/81.py") {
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

  p81Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () { submit(chip.dataset.p81Command); });
  });

  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const at = button.dataset.p81Set.indexOf("=");
      const key = button.dataset.p81Set.slice(0, at);
      state[key] = button.dataset.p81Set.slice(at + 1);
      setButtons.forEach(function (other) {
        if (other.dataset.p81Set.slice(0, other.dataset.p81Set.indexOf("=")) === key) {
          other.setAttribute("aria-pressed", String(other === button));
        }
      });
      submit(runHint);
    });
  });

  resetSearch();
  drawViz();
  runCommand(runHint);
}

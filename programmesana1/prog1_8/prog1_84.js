"use strict";

// 8.4 piemērs: (1) ātruma sacīkste: pašrakstīts cikls pret iebūvēto funkciju (laiki izmērīti Windows datorā);
// (2) gatavais tema08/84.py terminālī. Laiki ir nejauši, bet tuvi īstiem mērījumiem.
// Terminālis saprot: python, py, type, cls, help.
const p84Form = document.getElementById("p84-terminal-form");

if (p84Form) {
  const input = document.getElementById("p84-terminal-input");
  const output = document.getElementById("p84-terminal-output");
  const chips = document.querySelectorAll("[data-p84-command]");
  const setButtons = document.querySelectorAll("[data-p84-set]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\tema08\\84.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const runHint = "python tema08/84.py";

  function el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) { element.className = className; }
    if (text !== undefined) { element.textContent = text; }
    return element;
  }

  // ---------- 1. daļa: ātruma sacīkste ----------
  const race = document.getElementById("p84-race");
  const raceButtons = document.querySelectorAll("[data-p84-race]");
  const goButton = document.querySelector("[data-p84-go]");
  // [nosaukums, kods, Big O, sekundes, aprēķināts?]
  const RACES = {
    min: {
      title: "Atrast mazāko skaitli 1 000 000 skaitļu sarakstā",
      lanes: [["Savs cikls", "for x in dati: if x < m: m = x", "O(n)", 0.018, false], ["min()", "min(dati)", "O(n)", 0.010, false]]
    },
    sum: {
      title: "Saskaitīt 1 000 000 skaitļu",
      lanes: [["Savs cikls", "for x in dati: kopa += x", "O(n)", 0.030, false], ["sum()", "sum(dati)", "O(n)", 0.007, false]]
    },
    rev: {
      title: "Sakārtot 3000 skaitļu apgrieztā secībā (papildu uzdevums)",
      lanes: [["bubble_sort", "bubble_sort(dati1)", "O(n²)", 0.76, false], ["sorted()", "sorted(dati2)", "O(n log n)", 0.000021, false]]
    },
    rnd: {
      title: "Sakārtot 3000 nejauši sajauktu skaitļu",
      lanes: [["bubble_sort", "bubble_sort(dati1)", "O(n²)", 0.65, false], ["sorted()", "sorted(dati2)", "O(n log n)", 0.0003, false]]
    },
    big: {
      title: "Sakārtot 1 000 000 nejauši sajauktu skaitļu",
      lanes: [["bubble_sort", "bubble_sort(dati1)", "O(n²)", 0.65 * (1000000 / 3000) * (1000000 / 3000), true], ["sorted()", "sorted(dati2)", "O(n log n)", 0.47, false]]
    }
  };
  let raceKey = "sum";
  let raceTimers = [];

  function human(seconds) {
    const units = [[3600, " h"], [60, " min"], [1, " s"], [0.001, " ms"], [0.000001, " µs"]];
    for (let k = 0; k < units.length; k += 1) {
      if (seconds >= units[k][0] || k === units.length - 1) {
        const value = seconds / units[k][0];
        return (value >= 100 ? String(Math.round(value)) : value.toFixed(value >= 10 ? 0 : 1)).replace(".", ",") + units[k][1];
      }
    }
    return "";
  }

  function ratioText(slow, fast) {
    const ratio = slow / fast;
    if (ratio < 10) { return ratio.toFixed(1).replace(".", ","); }
    return String(Math.round(ratio)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function drawRace(started) {
    raceTimers.forEach(clearTimeout);
    raceTimers = [];
    race.textContent = "";
    const data = RACES[raceKey];
    race.appendChild(el("p", "duel-terminal-note", "# " + data.title));
    const slow = data.lanes[0][3];
    const fast = data.lanes[1][3];
    const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const result = el("p", "duel-terminal-line", started ? "…" : "Nospied \"Sākt sacīksti\". Kurš būs ātrāks un cik reizes?");
    data.lanes.forEach(function (lane) {
      const row = el("div", "race-lane");
      const name = el("span", "race-name");
      name.appendChild(el("b", "", lane[0]));
      name.appendChild(el("small", "", lane[2]));
      row.appendChild(name);
      const track = el("span", "race-track");
      const fill = el("span", "race-fill");
      track.appendChild(fill);
      row.appendChild(track);
      const time = el("span", "race-time", "?");
      row.appendChild(time);
      row.appendChild(el("code", "race-code", lane[1]));
      race.appendChild(row);
      if (started) {
        // Lēnākais skrien 4 sekundes, ātrākais proporcionāli īsāk (bet ne mazāk par 0,05 s).
        const duration = reduce ? 0 : Math.max(0.05, 4 * lane[3] / slow);
        fill.style.transition = "none";
        fill.style.width = "0%";
        void fill.offsetWidth;
        fill.style.transition = "width " + duration + "s linear";
        fill.style.width = "100%";
        raceTimers.push(setTimeout(function () {
          time.textContent = human(lane[3]) + (lane[4] ? " *" : "");
          row.className = "race-lane is-done" + (lane[3] === fast ? " is-winner" : "");
          if (lane[3] === slow) {
            result.className = "duel-terminal-result";
            result.textContent = data.lanes[1][0] + " ir ~" + ratioText(slow, fast) + "x ātrāks" + (data.lanes[0][2] === data.lanes[1][2]
              ? ". Abi ir " + data.lanes[0][2] + ": soļu skaits vienāds, bet iebūvētās funkcijas cikls izpildās C valodā."
              : ". Te atšķiras pat Big O: " + data.lanes[0][2] + " pret " + data.lanes[1][2] + ".");
          }
        }, duration * 1000));
      }
    });
    race.appendChild(result);
    race.appendChild(el("p", "duel-terminal-note", "# Laiki izmērīti ar Python Windows datorā." + (data.lanes[0][4]
      ? " Ar * atzīmētais aprēķināts no 3000 elementu mērījuma: O(n²) nozīmē, ka 333 reizes vairāk datu prasa ~111 000 reižu vairāk laika."
      : "")));
  }

  raceButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      raceKey = button.dataset.p84Race;
      raceButtons.forEach(function (other) { other.setAttribute("aria-pressed", String(other === button)); });
      drawRace(false);
    });
  });

  goButton.addEventListener("click", function () { drawRace(true); });

  // ---------- 2. daļa: gatavais 84.py ----------
  const state = {
    pulkstenis: "perf", // time.perf_counter() vai time.time()
    dati: "apgriezts"   // papildu uzdevuma dati: apgriezti vai nejauši
  };
  const HP = [120, 45, 300, 87, 15, 260, 99, 150, 33, 410];

  function code() {
    const clock = state.pulkstenis === "perf" ? "time.perf_counter()" : "time.time()";
    const lines = [];
    if (state.dati === "nejauss") { lines.push("import random"); }
    lines.push(
      "import time",
      "",
      "",
      "def izmeri(funkcija, dati):",
      "    sakums = " + clock,
      "    rezultats = funkcija(dati)",
      "    laiks = " + clock + " - sakums",
      "    return rezultats, laiks",
      "",
      "",
      "# 1. uzdevums: min() un max()",
      "ienaidnieku_hp = [" + HP.join(", ") + "]",
      "vajakais = min(ienaidnieku_hp)",
      "stiprakais = max(ienaidnieku_hp)",
      "print(f\"Vājākais: {vajakais} HP, stiprākais: {stiprakais} HP\")",
      "",
      "mazakais = ienaidnieku_hp[0]",
      "for hp in ienaidnieku_hp:",
      "    if hp < mazakais:",
      "        mazakais = hp",
      "print(f\"Mans cikls: {mazakais}, min(): {vajakais}, vienādi: {mazakais == vajakais}\")",
      "",
      "",
      "# 2. un 3. uzdevums: savs cikls pret sum()",
      "def summa_ar_ciklu(dati):  # 5 rindas",
      "    kopa = 0",
      "    for skaitlis in dati:",
      "        kopa += skaitlis",
      "    return kopa",
      "",
      "",
      "def summa_ar_sum(dati):  # 2 rindas, vieglāk salasāma",
      "    return sum(dati)",
      "",
      "",
      "dati = list(range(1000000))",
      "for merijums in range(2):",
      "    kopa_cikls, laiks_cikls = izmeri(summa_ar_ciklu, dati)",
      "    kopa_sum, laiks_sum = izmeri(summa_ar_sum, dati)",
      "    reizes = laiks_cikls / laiks_sum",
      "    print()",
      "    print(f\"{merijums + 1}. mērījums\")",
      "    print(f\"  cikls: {kopa_cikls}  ({laiks_cikls:.4f} s)\")",
      "    print(f\"  sum(): {kopa_sum}  ({laiks_sum:.4f} s)\")",
      "    print(f\"  sum() ir {reizes:.1f}x ātrāks\")",
      "# Abas ir O(n), bet sum() cikls izpildās C valodā, nevis Python interpretatorā.",
      "",
      "",
      "# Papildu uzdevums: bubble_sort pret sorted()",
      "def bubble_sort(saraksts):",
      "    for j in range(len(saraksts)):",
      "        for i in range(len(saraksts) - 1):",
      "            if saraksts[i] > saraksts[i + 1]:",
      "                saraksts[i], saraksts[i + 1] = saraksts[i + 1], saraksts[i]",
      ""
    );
    if (state.dati === "nejauss") {
      lines.push("", "dati1 = random.sample(range(1, 3001), 3000)", "dati2 = dati1.copy()");
    } else {
      lines.push("", "dati1 = list(range(3000, 0, -1))", "dati2 = list(range(3000, 0, -1))");
    }
    lines.push(
      "_, laiks_bubble = izmeri(bubble_sort, dati1)",
      "sakartoti, laiks_sorted = izmeri(sorted, dati2)",
      "reizes = laiks_bubble / laiks_sorted",
      "print()",
      "print(f\"bubble_sort: {laiks_bubble:.6f} s\")",
      "print(f\"sorted():    {laiks_sorted:.6f} s\")",
      "print(f\"Vienādi sakārtoti: {dati1 == sakartoti}, sorted() ir ~{reizes:.0f}x ātrāks\")"
    );
    return lines;
  }

  function noise() { return 0.9 + Math.random() * 0.3; }

  // Ilgums sekundēs, kā to redz Python: perf_counter skaita 0,1 µs soļos, bet time.time()
  // operētājsistēmā Windows līdz Python 3.12 mainās tikai ik pēc ~15,6 ms.
  function measure(realSeconds) {
    if (state.pulkstenis === "perf") {
      return Math.max(1, Math.round(realSeconds * 1e7)) / 1e7 + (Math.random() - 0.5) * 1e-12;
    }
    const tick = 0.015625;
    const ticks = Math.floor((Math.random() * tick + realSeconds) / tick);
    return ticks === 0 ? 0 : ticks * tick + (Math.random() - 0.5) * 6e-7;
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function crash(printed, lineText) {
    addLine(printed.join("\n"), "duel-terminal-pre");
    const lines = code();
    const index = lines.indexOf(lineText) !== -1 ? lines.indexOf(lineText) : lines.indexOf("    " + lineText);
    const at = lineText.indexOf("=") + 2;
    const left = lineText.slice(at, lineText.indexOf(" /"));
    const right = lineText.slice(lineText.indexOf("/ ") + 2);
    addLine([
      "Traceback (most recent call last):",
      "  File \"" + filePath + "\", line " + (index + 1) + ", in <module>",
      "    " + lineText,
      "    " + " ".repeat(at) + "~".repeat(left.length + 1) + "^" + "~".repeat(right.length + 1),
      "ZeroDivisionError: float division by zero"
    ].join("\n"), "duel-terminal-pre duel-terminal-error");
  }

  function runProgram() {
    const min = Math.min.apply(null, HP);
    const printed = [
      "Vājākais: " + min + " HP, stiprākais: " + Math.max.apply(null, HP) + " HP",
      "Mans cikls: " + min + ", min(): " + min + ", vienādi: True"
    ];
    const total = 499999500000;
    for (let k = 0; k < 2; k += 1) {
      const loop = measure(0.030 * noise());
      const builtin = measure(0.007 * noise());
      if (builtin === 0) { crash(printed, "reizes = laiks_cikls / laiks_sum"); return; }
      printed.push(
        "",
        (k + 1) + ". mērījums",
        "  cikls: " + total + "  (" + loop.toFixed(4) + " s)",
        "  sum(): " + total + "  (" + builtin.toFixed(4) + " s)",
        "  sum() ir " + (loop / builtin).toFixed(1) + "x ātrāks"
      );
    }
    const random = state.dati === "nejauss";
    const bubble = measure((random ? 0.65 : 0.76) * noise());
    const sorted = measure((random ? 0.0003 : 0.000021) * noise());
    if (sorted === 0) { crash(printed, "reizes = laiks_bubble / laiks_sorted"); return; }
    printed.push(
      "",
      "bubble_sort: " + bubble.toFixed(6) + " s",
      "sorted():    " + sorted.toFixed(6) + " s",
      "Vienādi sakārtoti: True, sorted() ir ~" + (bubble / sorted).toFixed(0) + "x ātrāks"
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
      addLine("Izmēģini: " + runHint + " · type tema08/84.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "tema08/84.py") {
        runProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: " + runHint, "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "tema08/84.py") {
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

  p84Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () { submit(chip.dataset.p84Command); });
  });

  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const at = button.dataset.p84Set.indexOf("=");
      const key = button.dataset.p84Set.slice(0, at);
      state[key] = button.dataset.p84Set.slice(at + 1);
      setButtons.forEach(function (other) {
        if (other.dataset.p84Set.slice(0, other.dataset.p84Set.indexOf("=")) === key) {
          other.setAttribute("aria-pressed", String(other === button));
        }
      });
      submit(runHint);
    });
  });

  drawRace(false);
  runCommand(runHint);
}

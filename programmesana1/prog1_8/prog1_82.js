"use strict";

// 8.2 piemērs: (1) burbuļkārtošana soli pa solim (katrs solis ir viens salīdzinājums);
// (2) gatavais tema08/82.py terminālī. Abām daļām ir kopīgas pogas: "- j" iekšējā ciklā
// un papildu uzdevuma agrā apstāšanās ar mainits/break. Datus vizualizācijai izvēlas atsevišķi. Terminālis saprot: python, py, type, cls, help.
const p82Form = document.getElementById("p82-terminal-form");

if (p82Form) {
  const input = document.getElementById("p82-terminal-input");
  const output = document.getElementById("p82-terminal-output");
  const viz = document.getElementById("p82-viz");
  const chips = document.querySelectorAll("[data-p82-command]");
  const setButtons = document.querySelectorAll("[data-p82-set]");
  const stepButtons = document.querySelectorAll("[data-p82-step]");
  const dataButtons = document.querySelectorAll("[data-p82-data]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const runHint = "python tema08/82.py";

  const DATA = {
    "6": [42, 15, 8, 99, 23, 4],
    "10": [42, 15, 8, 99, 23, 4, 77, 61, 30, 12],
    "sakartots": [4, 8, 15, 23, 42, 99]
  };
  let vizData = "6";
  const state = {
    minusj: "ne",   // ja: for i in range(len(saraksts) - 1 - j)
    agri: "ja"      // ja: mainits = False … if not mainits: break
  };

  function pyList(list) { return "[" + list.join(", ") + "]"; }

  const LISTS = ["6", "10", "sakartots"];

  function code() {
    const lines = [
      "# 1. uzdevums: apmaiņa vienā rindā",
      "rezultati = [90, 45]",
      "print(rezultati)",
      "rezultati[0], rezultati[1] = rezultati[1], rezultati[0]",
      "print(rezultati)",
      "a = 5",
      "b = 7",
      "a, b = b, a  # Python vispirms izveido pāri (b, a), tāpēc pagaidu mainīgais nav vajadzīgs",
      "print(a, b)",
      "",
      "# 2. uzdevums: viens gājiens",
      "rezultati = " + pyList(DATA["6"]),
      "for i in range(len(rezultati) - 1):",
      "    if rezultati[i] > rezultati[i + 1]:",
      "        rezultati[i], rezultati[i + 1] = rezultati[i + 1], rezultati[i]",
      "print(f\"Pēc viena gājiena: {rezultati}\")",
      "",
      "",
      "# 3. uzdevums un papildu uzdevums: pilns Bubble Sort",
      "def bubble_sort(rezultati):",
      "    salidzinajumi = 0",
      "    for j in range(len(rezultati)):"
    ];
    if (state.agri === "ja") { lines.push("        mainits = False"); }
    lines.push(
      state.minusj === "ja" ? "        for i in range(len(rezultati) - 1 - j):" : "        for i in range(len(rezultati) - 1):",
      "            salidzinajumi += 1",
      "            if rezultati[i] > rezultati[i + 1]:",
      "                rezultati[i], rezultati[i + 1] = rezultati[i + 1], rezultati[i]"
    );
    if (state.agri === "ja") { lines.push("                mainits = True"); }
    lines.push("        print(f\"  {j + 1}. gājiens: {rezultati}\")");
    if (state.agri === "ja") { lines.push("        if not mainits:", "            break"); }
    lines.push(
      "    return salidzinajumi",
      "",
      "",
      "saraksti = ["
    );
    LISTS.forEach(function (key) { lines.push("    " + pyList(DATA[key]) + ","); });
    lines.push(
      "]",
      "for saraksts in saraksti:",
      "    print()",
      "    print(f\"Sākumā: {saraksts}\")",
      "    skaits = bubble_sort(saraksts)",
      "    print(f\"{len(saraksts)} elementi, salīdzinājumi: {skaits}\")"
    );
    return lines;
  }

  // ---------- burbuļkārtošana pa vienam salīdzinājumam ----------
  let sim;

  function resetSim() {
    sim = { arr: DATA[vizData].slice(), j: 0, i: 0, comps: 0, swaps: 0, mainits: false, done: false, passes: [], pair: null, swapped: false, note: "" };
    skipEmptyPasses();
  }

  function limit() {
    return sim.arr.length - 1 - (state.minusj === "ja" ? sim.j : 0);
  }

  // Gājiena beigas: izdruka, agrā apstāšanās vai nākamais gājiens (arī gājiens bez salīdzinājumiem).
  function endPass() {
    sim.passes.push((sim.j + 1) + ". gājiens: " + pyList(sim.arr));
    if (state.agri === "ja" && !sim.mainits) {
      sim.done = true;
      sim.note = "Gājienā " + (sim.j + 1) + " nekas nemainījās: break.";
      return;
    }
    sim.j += 1;
    sim.i = 0;
    sim.mainits = false;
    if (sim.j >= sim.arr.length) {
      sim.done = true;
      sim.note = "Visi " + sim.arr.length + " gājieni pabeigti.";
    }
  }

  function skipEmptyPasses() {
    while (!sim.done && limit() <= 0) { endPass(); }
  }

  function step() {
    if (sim.done) { return; }
    const i = sim.i;
    sim.comps += 1;
    sim.pair = i;
    sim.swapped = sim.arr[i] > sim.arr[i + 1];
    if (sim.swapped) {
      const left = sim.arr[i];
      sim.arr[i] = sim.arr[i + 1];
      sim.arr[i + 1] = left;
      sim.swaps += 1;
      sim.mainits = true;
      sim.note = left + " > " + sim.arr[i] + ": samaina vietām.";
    } else {
      sim.note = sim.arr[i] + " ≤ " + sim.arr[i + 1] + ": atstāj, kā ir.";
    }
    sim.i += 1;
    if (sim.i >= limit()) {
      endPass();
      skipEmptyPasses();
    }
  }

  function el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) { element.className = className; }
    if (text !== undefined) { element.textContent = text; }
    return element;
  }

  function drawViz() {
    viz.textContent = "";
    const max = Math.max.apply(null, sim.arr);
    const n = sim.arr.length;
    const fixedFrom = sim.done ? 0 : n - sim.j;   // pēc j gājieniem pēdējie j elementi ir savās vietās
    const row = el("div", "sort-bars");
    sim.arr.forEach(function (value, index) {
      let cls = "sort-bar";
      if (index >= fixedFrom) { cls += " is-sorted"; }
      if (sim.pair !== null && (index === sim.pair || index === sim.pair + 1)) { cls += sim.swapped ? " is-swap" : " is-compare"; }
      const bar = el("div", cls);
      const fill = el("span", "sort-fill");
      fill.style.height = Math.max(8, Math.round(value / max * 100)) + "%";
      bar.appendChild(fill);
      bar.appendChild(el("span", "sort-value", String(value)));
      row.appendChild(bar);
    });
    viz.appendChild(row);
    const where = sim.done ? "Gatavs." : (sim.j + 1) + ". gājiens, nākamais salīdzinās [" + sim.i + "] un [" + (sim.i + 1) + "]";
    viz.appendChild(el("p", sim.done ? "duel-terminal-result" : "duel-terminal-line", where + " · salīdzinājumi: " + sim.comps + " · apmaiņas: " + sim.swaps));
    if (sim.note) { viz.appendChild(el("p", "duel-terminal-note", "# " + sim.note)); }
    if (sim.passes.length) { viz.appendChild(el("p", "duel-terminal-pre", sim.passes.join("\n"))); }
  }

  stepButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const what = button.dataset.p82Step;
      if (what === "one") { step(); }
      if (what === "pass") {
        const pass = sim.j;
        while (!sim.done && sim.j === pass) { step(); }
      }
      if (what === "all") { while (!sim.done) { step(); } }
      if (what === "reset") { resetSim(); }
      drawViz();
    });
  });

  dataButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      vizData = button.dataset.p82Data;
      dataButtons.forEach(function (other) { other.setAttribute("aria-pressed", String(other === button)); });
      resetSim();
      drawViz();
    });
  });

  // ---------- terminālis ----------
  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function bubbleSort(dati, printed) {
    let comps = 0;
    for (let j = 0; j < dati.length; j += 1) {
      let mainits = false;
      const end = dati.length - 1 - (state.minusj === "ja" ? j : 0);
      for (let i = 0; i < end; i += 1) {
        comps += 1;
        if (dati[i] > dati[i + 1]) {
          const left = dati[i];
          dati[i] = dati[i + 1];
          dati[i + 1] = left;
          mainits = true;
        }
      }
      printed.push("  " + (j + 1) + ". gājiens: " + pyList(dati));
      if (state.agri === "ja" && !mainits) { break; }
    }
    return comps;
  }

  function runProgram() {
    const printed = ["[90, 45]", "[45, 90]", "7 5"];
    const one = DATA["6"].slice();
    for (let i = 0; i < one.length - 1; i += 1) {
      if (one[i] > one[i + 1]) {
        const left = one[i];
        one[i] = one[i + 1];
        one[i + 1] = left;
      }
    }
    printed.push("Pēc viena gājiena: " + pyList(one));
    LISTS.forEach(function (key) {
      const dati = DATA[key].slice();
      printed.push("", "Sākumā: " + pyList(dati));
      const comps = bubbleSort(dati, printed);
      printed.push(dati.length + " elementi, salīdzinājumi: " + comps);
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
      addLine("Izmēģini: " + runHint + " · type tema08/82.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "tema08/82.py") {
        runProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: " + runHint, "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "tema08/82.py") {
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

  p82Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () { submit(chip.dataset.p82Command); });
  });

  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const at = button.dataset.p82Set.indexOf("=");
      const key = button.dataset.p82Set.slice(0, at);
      state[key] = button.dataset.p82Set.slice(at + 1);
      setButtons.forEach(function (other) {
        if (other.dataset.p82Set.slice(0, other.dataset.p82Set.indexOf("=")) === key) {
          other.setAttribute("aria-pressed", String(other === button));
        }
      });
      resetSim();
      drawViz();
      submit(runHint);
    });
  });

  resetSim();
  drawViz();
  runCommand(runHint);
}

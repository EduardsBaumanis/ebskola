"use strict";

// 2.2 piemērs: terminālis ar gatavo uzdevumi/22.py (1. un 2. uzdevums vienā failā).
// Komandas: python, py, type, cls, help. Kad programma gaida ievadi,
// ievadītais teksts aiziet programmai, tāpat kā īstā terminālī.
// Pogas maina 1.–2. rindu: ar int() vai bez tā (1. uzdevums).
const p22Form = document.getElementById("p22-terminal-form");

if (p22Form) {
  const input = document.getElementById("p22-terminal-input");
  const promptLabel = document.getElementById("p22-terminal-prompt");
  const output = document.getElementById("p22-terminal-output");
  const chips = document.querySelectorAll("[data-p22-command]");
  const answerChips = document.querySelectorAll("[data-p22-answer]");
  const variantButtons = document.querySelectorAll("[data-p22-variant]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\uzdevumi\\22.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";

  let withInt = true;

  // Programmas soļi: "ask" gaida ievadi, "say" izdrukā rindu no jau ievadītajām vērtībām.
  function program() {
    return [
      { ask: "Pirmais skaitlis: ", name: "a", type: withInt ? "int" : "str", line: 1 },
      { ask: "Otrais skaitlis: ", name: "b", type: withInt ? "int" : "str", line: 2 },
      { say: function (v) { return withInt ? String(v.a + v.b) : v.a + v.b; } },
      { ask: "Vārds: ", name: "vards", type: "str", line: 5 },
      { ask: "Dzīvības punkti: ", name: "hp", type: "int", line: 6 },
      { ask: "Uzbrukuma jauda: ", name: "jauda", type: "float", line: 7 },
      { say: function (v) {
        return ["Vārds: " + v.vards, "HP: " + v.hp, "Bojājums: " + pyFloatText(Number(v.hp) * v.jauda)].join("\n");
      } }
    ];
  }

  function code() {
    const wrap = function (text) { return withInt ? "int(" + text + ")" : text; };
    return [
      "a = " + wrap("input(\"Pirmais skaitlis: \")"),
      "b = " + wrap("input(\"Otrais skaitlis: \")"),
      "print(a + b)",
      "",
      "vards = input(\"Vārds: \")",
      "hp = int(input(\"Dzīvības punkti: \"))",
      "jauda = float(input(\"Uzbrukuma jauda: \"))",
      "bojajums = hp * jauda",
      "print(\"Vārds:\", vards)",
      "print(\"HP:\", hp)",
      "print(\"Bojājums:\", bojajums)"
    ];
  }

  let steps = null;   // null: terminālis gaida komandu
  let index = 0;
  let values = {};

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  // Tāpat kā Python: int() pieņem veselu skaitli ar atstarpēm malās (BigInt - bez noapaļošanas).
  function pyInt(text) {
    return /^\s*[+-]?\d+(_\d+)*\s*$/.test(text) ? BigInt(text.trim().replace(/_/g, "")) : null;
  }

  function pyFloat(text) {
    const ok = /^\s*[+-]?(\d+(_\d+)*(\.(\d+(_\d+)*)?)?|\.\d+(_\d+)*)([eE][+-]?\d+)?\s*$/.test(text);
    return ok ? parseFloat(text.replace(/_/g, "")) : null;
  }

  // Daļskaitļa izdruka tāpat kā Python: 120.0, -60.0, 0.30000000000000004, 1e+16.
  function pyFloatText(x) {
    if (!isFinite(x)) { return isNaN(x) ? "nan" : (x > 0 ? "inf" : "-inf"); }
    const abs = Math.abs(x);
    if (abs !== 0 && (abs >= 1e16 || abs < 1e-4)) {
      return x.toExponential().replace(/e([+-])(\d)$/, "e$10$2");
    }
    if (Object.is(x, -0)) { return "-0.0"; }
    const text = String(x);
    return text.indexOf(".") === -1 ? text + ".0" : text;
  }

  function pyRepr(text) {
    return text.indexOf("'") !== -1 && text.indexOf("\"") === -1 ? "\"" + text + "\"" : "'" + text.replace(/'/g, "\\'") + "'";
  }

  function traceback(lineNumber, message) {
    const line = code()[lineNumber - 1];
    const start = line.indexOf("=") + 2;
    addLine([
      "Traceback (most recent call last):",
      "  File \"" + filePath + "\", line " + lineNumber + ", in <module>",
      "    " + line,
      "    " + " ".repeat(start) + "^".repeat(line.length - start),
      message
    ].join("\n"), "duel-terminal-pre duel-terminal-error");
  }

  function stopProgram() {
    steps = null;
    promptLabel.textContent = shellPrompt;
  }

  // Izpilda "say" soļus, līdz nākamais solis gaida ievadi vai programma beidzas.
  function advance() {
    while (index < steps.length && steps[index].say) {
      addLine(steps[index].say(values), "duel-terminal-pre");
      index += 1;
    }
    if (index >= steps.length) {
      stopProgram();
    } else {
      promptLabel.textContent = steps[index].ask.trim();
    }
  }

  function startProgram() {
    steps = program();
    index = 0;
    values = {};
    advance();
  }

  function answer(raw) {
    const step = steps[index];
    addLine(step.ask + raw);
    let value = raw;
    if (step.type === "int") {
      value = pyInt(raw);
      if (value === null) {
        traceback(step.line, "ValueError: invalid literal for int() with base 10: " + pyRepr(raw));
        stopProgram();
        return;
      }
    } else if (step.type === "float") {
      value = pyFloat(raw);
      if (value === null) {
        traceback(step.line, "ValueError: could not convert string to float: " + pyRepr(raw));
        stopProgram();
        return;
      }
    }
    values[step.name] = value;
    index += 1;
    advance();
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "").toLowerCase();

    if (command === "help") {
      addLine("Izmēģini: python uzdevumi/22.py · type uzdevumi/22.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "uzdevumi/22.py") {
        startProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: python uzdevumi/22.py", "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "uzdevumi/22.py") {
        addLine(code().join("\n"), "duel-terminal-pre");
      } else {
        addLine("type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else {
      addLine("Šis piemērs saprot tikai komandas python, type, cls un help.", "duel-terminal-error");
    }
  }

  function submit(text) {
    if (steps) { answer(text); } else { runCommand(text); }
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  p22Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (steps) {
        addLine("# Programma vēl gaida ievadi. Atbildi uz jautājumu.", "duel-terminal-note");
        return;
      }
      submit(chip.dataset.p22Command);
    });
  });

  answerChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (!steps) {
        addLine("# Vispirms palaid programmu: python uzdevumi/22.py", "duel-terminal-note");
        return;
      }
      submit(chip.dataset.p22Answer);
    });
  });

  // Rindu maiņa pārtrauc programmu, ja tā vēl darbojas, un parāda jauno failu.
  variantButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      withInt = button.dataset.p22Variant === "int";
      variantButtons.forEach(function (other) {
        other.setAttribute("aria-pressed", String(other === button));
      });
      if (steps) { stopProgram(); }
      submit("python uzdevumi/22.py");
      ["5", "5"].forEach(answer);
    });
  });

  runCommand("python uzdevumi/22.py");
  ["5", "5", "Anna", "100", "1.2"].forEach(answer);
}

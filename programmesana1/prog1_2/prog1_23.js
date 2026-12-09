"use strict";

// 2.3 piemērs: terminālis ar gatavo uzdevumi/23.py (visi trīs uzdevumi vienā failā).
// Komandas: python, py, type, cls, help. Kad programma gaida ievadi,
// ievadītais teksts aiziet programmai, tāpat kā īstā terminālī.
// Pogas maina pēdējo rindu: {videji}, {videji:.1f} vai bez burta f (3. uzdevums).
const p23Form = document.getElementById("p23-terminal-form");

if (p23Form) {
  const input = document.getElementById("p23-terminal-input");
  const promptLabel = document.getElementById("p23-terminal-prompt");
  const output = document.getElementById("p23-terminal-output");
  const chips = document.querySelectorAll("[data-p23-command]");
  const answerChips = document.querySelectorAll("[data-p23-answer]");
  const variantButtons = document.querySelectorAll("[data-p23-variant]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\uzdevumi\\23.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";

  const lastLines = {
    format: "print(f\"Vidēji {videji:.1f} somas\")",
    raw: "print(f\"Vidēji {videji} somas\")",
    bezf: "print(\"Vidēji {videji:.1f} somas\")"
  };
  let variant = "format";

  function code() {
    return [
      "print(17 / 5)",
      "print(17 // 5)",
      "print(17 % 5)",
      "# 17 / 5 = 3.4, 17 // 5 = 3 (pilnas reizes), 17 % 5 = 2 (atlikums)",
      "print(2 ** 3)",
      "# 2 ** 3 = 8",
      "",
      "mantas = int(input(\"Cik mantu ir? \"))",
      "somas_ietilpiba = int(input(\"Cik mantu ietilpst somā? \"))",
      "pilnas = mantas // somas_ietilpiba",
      "pari = mantas % somas_ietilpiba",
      "print(f\"Vajag {pilnas} somas un {pari} mantas paliks pāri.\")",
      "videji = mantas / somas_ietilpiba",
      lastLines[variant]
    ];
  }

  // Programmas soļi: "ask" gaida ievadi, "say" izdrukā rindu no jau ievadītajām vērtībām.
  function program() {
    return [
      { say: function () { return "3.4\n3\n2\n8"; } },
      { ask: "Cik mantu ir? ", name: "mantas", line: 8 },
      { ask: "Cik mantu ietilpst somā? ", name: "somas", line: 9 },
      { say: function (v) {
        if (v.somas === 0n) { return zeroDivision(); }
        return "Vajag " + floorDiv(v.mantas, v.somas) + " somas un " + floorMod(v.mantas, v.somas) + " mantas paliks pāri.";
      } },
      { say: function (v) {
        const videji = Number(v.mantas) / Number(v.somas);
        if (variant === "raw") { return "Vidēji " + pyFloatText(videji) + " somas"; }
        if (variant === "bezf") { return "Vidēji {videji:.1f} somas"; }
        return "Vidēji " + fixed1(videji) + " somas";
      } }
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

  // Python // un % noapaļo uz leju (arī ar negatīviem skaitļiem: -7 // 2 ir -4).
  function floorDiv(a, b) {
    const q = a / b;
    return (a % b !== 0n && (a < 0n) !== (b < 0n)) ? q - 1n : q;
  }

  function floorMod(a, b) {
    return a - floorDiv(a, b) * b;
  }

  // Daļskaitļa izdruka tāpat kā Python: 3.4, 3.3333333333333335, 1e+16.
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

  // Tāpat kā Python :.1f - precīzi pa vidu esošu vērtību (2.25) noapaļo uz pāra ciparu (2.2).
  function fixed1(x) {
    const exact = Math.abs(x).toFixed(100);
    const dot = exact.indexOf(".");
    const isTie = /^50*$/.test(exact.slice(dot + 2));
    let text = x.toFixed(1);
    if (isTie) {
      const down = (Math.sign(x) * (Math.floor(Math.abs(x) * 10) / 10)).toFixed(1);
      text = Number(down.slice(-1)) % 2 === 0 ? down : text;
    }
    return text === "-0.0" || Object.is(x, -0) ? "-0.0" : text;
  }

  function pyRepr(text) {
    return text.indexOf("'") !== -1 && text.indexOf("\"") === -1 ? "\"" + text + "\"" : "'" + text.replace(/'/g, "\\'") + "'";
  }

  function addTraceback(lineNumber, marker, message) {
    addLine([
      "Traceback (most recent call last):",
      "  File \"" + filePath + "\", line " + lineNumber + ", in <module>",
      "    " + code()[lineNumber - 1],
      "    " + marker,
      message
    ].join("\n"), "duel-terminal-pre duel-terminal-error");
  }

  // Dalīšana ar 0 notiek 10. rindā: pilnas = mantas // somas_ietilpiba
  function zeroDivision() {
    const line = code()[9];
    const start = line.indexOf("=") + 2;
    const marker = " ".repeat(start) + "~".repeat("mantas ".length) + "^^" + "~".repeat(" somas_ietilpiba".length);
    addTraceback(10, marker, "ZeroDivisionError: integer division or modulo by zero");
    return null;
  }

  function stopProgram() {
    steps = null;
    promptLabel.textContent = shellPrompt;
  }

  // Izpilda "say" soļus, līdz nākamais solis gaida ievadi vai programma beidzas.
  function advance() {
    while (steps && index < steps.length && steps[index].say) {
      const text = steps[index].say(values);
      if (text === null) { stopProgram(); return; }
      addLine(text, "duel-terminal-pre");
      index += 1;
    }
    if (!steps || index >= steps.length) {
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
    const value = pyInt(raw);
    if (value === null) {
      const line = code()[step.line - 1];
      const start = line.indexOf("=") + 2;
      addTraceback(step.line, " ".repeat(start) + "^".repeat(line.length - start), "ValueError: invalid literal for int() with base 10: " + pyRepr(raw));
      stopProgram();
      return;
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
      addLine("Izmēģini: python uzdevumi/23.py · type uzdevumi/23.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "uzdevumi/23.py") {
        startProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: python uzdevumi/23.py", "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "uzdevumi/23.py") {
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

  p23Form.addEventListener("submit", function (event) {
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
      submit(chip.dataset.p23Command);
    });
  });

  answerChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (!steps) {
        addLine("# Vispirms palaid programmu: python uzdevumi/23.py", "duel-terminal-note");
        return;
      }
      submit(chip.dataset.p23Answer);
    });
  });

  // Rindas maiņa pārtrauc programmu, ja tā vēl darbojas, un palaiž jauno failu ar 10 un 3.
  variantButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      variant = button.dataset.p23Variant;
      variantButtons.forEach(function (other) {
        other.setAttribute("aria-pressed", String(other === button));
      });
      if (steps) { stopProgram(); }
      submit("python uzdevumi/23.py");
      ["10", "3"].forEach(answer);
      output.scrollTop = output.scrollHeight;
    });
  });

  runCommand("python uzdevumi/23.py");
  ["17", "5"].forEach(answer);
}

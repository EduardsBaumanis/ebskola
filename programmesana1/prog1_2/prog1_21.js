"use strict";

// 2.1 piemērs: terminālis ar gatavo uzdevumi/21.py (1. un 2. uzdevums vienā failā).
// Komandas: python, py, type, cls, help. Kad programma gaida ievadi,
// ievadītais teksts aiziet programmai, tāpat kā īstā terminālī.
const p21Form = document.getElementById("p21-terminal-form");

if (p21Form) {
  const input = document.getElementById("p21-terminal-input");
  const promptLabel = document.getElementById("p21-terminal-prompt");
  const output = document.getElementById("p21-terminal-output");
  const chips = document.querySelectorAll("[data-p21-command]");
  const answerChips = document.querySelectorAll("[data-p21-answer]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\uzdevumi\\21.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";

  const code = [
    "a = \"5\"",
    "b = 5",
    "c = 5.5",
    "print(type(a))",
    "print(type(b))",
    "print(type(c))",
    "# a ir str (teksts), b ir int (vesels skaitlis), c ir float (daļskaitlis)",
    "print(a + a)",
    "",
    "vards = input(\"Ievadi varoņa vārdu: \")",
    "punkti = int(input(\"Ievadi bāzes punktus: \"))",
    "reizinatajs = float(input(\"Ievadi reizinātāju: \"))",
    "kopa = punkti * reizinatajs",
    "print(vards, \"ieguva\", kopa, \"punktus\")"
  ];

  const questions = ["Ievadi varoņa vārdu: ", "Ievadi bāzes punktus: ", "Ievadi reizinātāju: "];

  // step = -1: terminālis gaida komandu; 0..2: programma gaida atbildi uz questions[step].
  let step = -1;
  let answers = [];

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  // Tāpat kā Python: int() pieņem veselu skaitli ar atstarpēm malās.
  function pyInt(text) {
    return /^\s*[+-]?\d+(_\d+)*\s*$/.test(text) ? parseInt(text.replace(/_/g, ""), 10) : null;
  }

  function pyFloat(text) {
    const ok = /^\s*[+-]?(\d+(_\d+)*(\.(\d+(_\d+)*)?)?|\.\d+(_\d+)*)([eE][+-]?\d+)?\s*$/.test(text);
    return ok ? parseFloat(text.replace(/_/g, "")) : null;
  }

  // Daļskaitļa izdruka tāpat kā Python: 15.0, 0.30000000000000004, 1e+16.
  function pyFloatText(x) {
    if (!isFinite(x)) { return isNaN(x) ? "nan" : (x > 0 ? "inf" : "-inf"); }
    const abs = Math.abs(x);
    if (abs !== 0 && (abs >= 1e16 || abs < 1e-4)) {
      return x.toExponential().replace(/e([+-])(\d)$/, "e$10$2");
    }
    const text = String(x);
    return text.indexOf(".") === -1 ? text + ".0" : text;
  }

  function traceback(lineNumber, message) {
    const line = code[lineNumber - 1];
    const start = line.indexOf("=") + 2;
    addLine([
      "Traceback (most recent call last):",
      "  File \"" + filePath + "\", line " + lineNumber + ", in <module>",
      "    " + line,
      "    " + " ".repeat(start) + "^".repeat(line.length - start),
      message
    ].join("\n"), "duel-terminal-pre duel-terminal-error");
  }

  function setPrompt() {
    promptLabel.textContent = step === -1 ? shellPrompt : questions[step].trim();
  }

  function finishProgram() {
    step = -1;
    setPrompt();
  }

  function startProgram() {
    addLine("<class 'str'>\n<class 'int'>\n<class 'float'>\n55", "duel-terminal-pre");
    answers = [];
    step = 0;
    setPrompt();
  }

  function answer(raw) {
    addLine(questions[step] + raw, "duel-terminal-line");
    if (step === 1 && pyInt(raw) === null) {
      traceback(11, "ValueError: invalid literal for int() with base 10: '" + raw + "'");
      finishProgram();
      return;
    }
    if (step === 2 && pyFloat(raw) === null) {
      traceback(12, "ValueError: could not convert string to float: '" + raw + "'");
      finishProgram();
      return;
    }
    answers.push(raw);
    if (step < 2) {
      step += 1;
      setPrompt();
      return;
    }
    const total = pyInt(answers[1]) * pyFloat(answers[2]);
    addLine(answers[0] + " ieguva " + pyFloatText(total) + " punktus", "duel-terminal-pre");
    finishProgram();
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "").toLowerCase();

    if (command === "help") {
      addLine("Izmēģini: python uzdevumi/21.py · type uzdevumi/21.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "uzdevumi/21.py") {
        startProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: python uzdevumi/21.py", "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "uzdevumi/21.py") {
        addLine(code.join("\n"), "duel-terminal-pre");
      } else {
        addLine("type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else {
      addLine("Šis piemērs saprot tikai komandas python, type, cls un help.", "duel-terminal-error");
    }
  }

  function submit(text) {
    if (step === -1) { runCommand(text); } else { answer(text); }
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  p21Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (step !== -1) {
        addLine("# Programma vēl gaida ievadi. Atbildi uz jautājumu.", "duel-terminal-note");
        return;
      }
      submit(chip.dataset.p21Command);
    });
  });

  answerChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (step === -1) {
        addLine("# Vispirms palaid programmu: python uzdevumi/21.py", "duel-terminal-note");
        return;
      }
      submit(chip.dataset.p21Answer);
    });
  });

  runCommand("python uzdevumi/21.py");
  ["Lācis", "10", "1.5"].forEach(answer);
}

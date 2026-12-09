"use strict";

// 3.4 piemērs: kā fails uzdevumi/34.py mainās pa uzdevumiem.
// Panelis "Versijas" rāda katru faila versiju un atšķirības no iepriekšējās (zaļš +, sarkans -).
// Terminālis (python, py, type, cls, help) palaiž izvēlēto versiju; kad programma gaida ievadi,
// ievadītais teksts aiziet programmai, tāpat kā īstā terminālī.
const p34Form = document.getElementById("p34-terminal-form");

if (p34Form) {
  const input = document.getElementById("p34-terminal-input");
  const promptLabel = document.getElementById("p34-terminal-prompt");
  const output = document.getElementById("p34-terminal-output");
  const chips = document.querySelectorAll("[data-p34-command]");
  const answerChips = document.querySelectorAll("[data-p34-answer]");
  const versionButtons = document.querySelectorAll("[data-p34-version]");
  const fileView = document.getElementById("p34-file-output");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\uzdevumi\\34.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const question = "Ievadi likmi: ";

  const versions = {
    sakums: {
      lines: ["likme = float(input(\"Ievadi likmi: \"))"],
      compare: null
    },
    uzd1: {
      lines: [
        "try:",
        "    likme = float(input(\"Ievadi likmi: \"))",
        "except ValueError:",
        "    print(\"Kļūda! Ievadi skaitli.\")"
      ],
      compare: "sakums"
    },
    uzd2: {
      lines: [
        "while True:",
        "    try:",
        "        likme = float(input(\"Ievadi likmi: \"))",
        "        break",
        "    except ValueError:",
        "        print(\"Kļūda! Ievadi skaitli.\")",
        "",
        "print(f\"Likme {likme} pieņemta!\")"
      ],
      compare: "uzd1"
    },
    uzd3: {
      lines: [
        "while True:",
        "    try:",
        "        likme = float(input(\"Ievadi likmi: \"))",
        "        if likme <= 0:",
        "            print(\"Likmei jābūt pozitīvai!\")",
        "            continue",
        "        break",
        "    except ValueError:",
        "        print(\"Kļūda! Ievadi skaitli.\")",
        "",
        "print(f\"Likme {likme} pieņemta!\")"
      ],
      compare: "uzd2"
    }
  };

  let current = "uzd3";
  let waiting = false;   // true: programma gaida likmi

  function addLine(target, text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    target.appendChild(line);
  }

  // Tāpat kā Python float(): skaitlis ar punktu, eksponente, inf vai nan; atstarpes malās drīkst būt.
  function pyFloat(text) {
    const t = text.trim().toLowerCase();
    if (/^[+-]?(inf|infinity)$/.test(t)) { return t.charAt(0) === "-" ? -Infinity : Infinity; }
    if (/^[+-]?nan$/.test(t)) { return NaN; }
    const ok = /^[+-]?(\d+(_\d+)*(\.(\d+(_\d+)*)?)?|\.\d+(_\d+)*)(e[+-]?\d+(_\d+)*)?$/.test(t);
    return ok ? parseFloat(t.replace(/_/g, "")) : null;
  }

  // Daļskaitļa izdruka tāpat kā Python: 2.5, 1000.0, 1e+16, nan.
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

  // Rindu atšķirības ar garāko kopīgo apakšvirkni (LCS): " " nemainīta, "-" izdzēsta, "+" pievienota.
  function diffLines(before, after) {
    const table = [];
    for (let i = 0; i <= before.length; i += 1) {
      table.push(new Array(after.length + 1).fill(0));
    }
    for (let i = before.length - 1; i >= 0; i -= 1) {
      for (let j = after.length - 1; j >= 0; j -= 1) {
        table[i][j] = before[i] === after[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
      }
    }
    const result = [];
    let i = 0;
    let j = 0;
    while (i < before.length || j < after.length) {
      if (i < before.length && j < after.length && before[i] === after[j]) {
        result.push(" " + after[j]); i += 1; j += 1;
      } else if (i < before.length && (j >= after.length || table[i + 1][j] >= table[i][j + 1])) {
        result.push("-" + before[i]); i += 1;
      } else {
        result.push("+" + after[j]); j += 1;
      }
    }
    return result;
  }

  function showVersion(name) {
    current = name;
    versionButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.p34Version === name));
    });
    const version = versions[name];
    const lines = version.compare ? diffLines(versions[version.compare].lines, version.lines) : version.lines.map(function (line) { return " " + line; });
    fileView.textContent = "";
    addLine(fileView, "uzdevumi/34.py", "duel-terminal-note");
    lines.forEach(function (line) {
      const sign = line.charAt(0);
      const className = sign === "+" ? "duel-terminal-pre diff-add" : sign === "-" ? "duel-terminal-pre diff-del" : "duel-terminal-pre";
      addLine(fileView, line || " ", className);
    });
  }

  function stopProgram() {
    waiting = false;
    promptLabel.textContent = shellPrompt;
  }

  function startProgram() {
    waiting = true;
    promptLabel.textContent = question.trim();
  }

  function answer(raw) {
    addLine(output, question + raw);
    const likme = pyFloat(raw);
    if (likme === null) {
      if (current === "sakums") {
        const line = versions.sakums.lines[0];
        const start = line.indexOf("float(");
        addLine(output, [
          "Traceback (most recent call last):",
          "  File \"" + filePath + "\", line 1, in <module>",
          "    " + line,
          "    " + " ".repeat(start) + "^".repeat(line.length - start),
          "ValueError: could not convert string to float: " + pyRepr(raw)
        ].join("\n"), "duel-terminal-pre duel-terminal-error");
        stopProgram();
        return;
      }
      addLine(output, "Kļūda! Ievadi skaitli.", "duel-terminal-pre");
      if (current === "uzd1") { stopProgram(); }
      return;
    }
    if (current === "uzd3" && likme <= 0) {
      addLine(output, "Likmei jābūt pozitīvai!", "duel-terminal-pre");
      return;
    }
    if (current === "uzd2" || current === "uzd3") {
      addLine(output, "Likme " + pyFloatText(likme) + " pieņemta!", "duel-terminal-pre");
    } else {
      addLine(output, "# Programma beidzās bez kļūdām. Šajā versijā vēl nav print, tāpēc nekas netika izdrukāts.", "duel-terminal-note");
    }
    stopProgram();
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(output, shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "").toLowerCase();

    if (command === "help") {
      addLine(output, "Izmēģini: python uzdevumi/34.py · type uzdevumi/34.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine(output, "Python 3.12.1");
      } else if (arg === "uzdevumi/34.py") {
        startProgram();
      } else if (!arg) {
        addLine(output, "Piemērā palaid failu: python uzdevumi/34.py", "duel-terminal-note");
      } else {
        addLine(output, "C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "uzdevumi/34.py") {
        addLine(output, versions[current].lines.join("\n"), "duel-terminal-pre");
      } else {
        addLine(output, "type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else {
      addLine(output, "Šis piemērs saprot tikai komandas python, type, cls un help.", "duel-terminal-error");
    }
  }

  function submit(text) {
    if (waiting) { answer(text); } else { runCommand(text); }
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  p34Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (waiting) {
        addLine(output, "# Programma vēl gaida ievadi. Atbildi uz jautājumu.", "duel-terminal-note");
        output.scrollTop = output.scrollHeight;
        return;
      }
      submit(chip.dataset.p34Command);
    });
  });

  answerChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (!waiting) {
        addLine(output, "# Vispirms palaid programmu: python uzdevumi/34.py", "duel-terminal-note");
        output.scrollTop = output.scrollHeight;
        return;
      }
      submit(chip.dataset.p34Answer);
    });
  });

  // Versijas maiņa pārtrauc programmu, ja tā gaida ievadi, un palaiž jauno versiju.
  versionButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      if (waiting) { stopProgram(); }
      showVersion(button.dataset.p34Version);
      submit("python uzdevumi/34.py");
    });
  });

  showVersion("uzd3");
  runCommand("python uzdevumi/34.py");
  ["abc", "-5", "0", "2.5"].forEach(answer);
}

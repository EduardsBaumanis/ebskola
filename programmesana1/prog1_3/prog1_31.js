"use strict";

// 3.1 piemērs: terminālis ar gatavo uzdevumi/31.py (1. un 2. uzdevums vienā failā).
// Komandas: python, py, type, cls, help. Kad programma gaida ievadi,
// ievadītais teksts aiziet programmai, tāpat kā īstā terminālī.
// Pogas maina 1. rindu (== vai =) un if rindu (>= vai >).
const p31Form = document.getElementById("p31-terminal-form");

if (p31Form) {
  const input = document.getElementById("p31-terminal-input");
  const promptLabel = document.getElementById("p31-terminal-prompt");
  const output = document.getElementById("p31-terminal-output");
  const chips = document.querySelectorAll("[data-p31-command]");
  const answerChips = document.querySelectorAll("[data-p31-answer]");
  const firstButtons = document.querySelectorAll("[data-p31-first]");
  const borderButtons = document.querySelectorAll("[data-p31-border]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\uzdevumi\\31.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const question = "Cik Tev gadu? ";

  let assignmentError = false;   // true: 1. rinda ir print(5 = 5)
  let strict = false;            // true: if vecums > 18

  function code() {
    return [
      assignmentError ? "print(5 = 5)" : "print(5 == 5)",
      "print(5 != 5)",
      "print(10 > 3)",
      "print(10 <= 3)",
      "# True: 5 == 5 un 10 > 3, False: 5 != 5 un 10 <= 3",
      "",
      "vecums = int(input(\"Cik Tev gadu? \"))",
      strict ? "if vecums > 18:" : "if vecums >= 18:",
      "    print(\"Tu esi pilngadīgs.\")",
      "elif vecums > 0:",
      "    print(\"Tu vēl esi nepilngadīgs.\")",
      "else:",
      "    print(\"Kļūda: vecumam jābūt pozitīvam skaitlim.\")"
    ];
  }

  let waiting = false;   // true: programma gaida vecumu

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

  function pyRepr(text) {
    return text.indexOf("'") !== -1 && text.indexOf("\"") === -1 ? "\"" + text + "\"" : "'" + text.replace(/'/g, "\\'") + "'";
  }

  function stopProgram() {
    waiting = false;
    promptLabel.textContent = shellPrompt;
  }

  function startProgram() {
    if (assignmentError) {
      // SyntaxError atrod, pirms programma sāk darboties, tāpēc nekas netiek izdrukāts.
      addLine([
        "  File \"" + filePath + "\", line 1",
        "    print(5 = 5)",
        "          ^^^",
        "SyntaxError: expression cannot contain assignment, perhaps you meant \"==\"?"
      ].join("\n"), "duel-terminal-pre duel-terminal-error");
      return;
    }
    addLine("True\nFalse\nTrue\nFalse", "duel-terminal-pre");
    waiting = true;
    promptLabel.textContent = question.trim();
  }

  function answer(raw) {
    addLine(question + raw);
    const vecums = pyInt(raw);
    if (vecums === null) {
      const line = code()[6];
      const start = line.indexOf("=") + 2;
      addLine([
        "Traceback (most recent call last):",
        "  File \"" + filePath + "\", line 7, in <module>",
        "    " + line,
        "    " + " ".repeat(start) + "^".repeat(line.length - start),
        "ValueError: invalid literal for int() with base 10: " + pyRepr(raw)
      ].join("\n"), "duel-terminal-pre duel-terminal-error");
    } else if (strict ? vecums > 18n : vecums >= 18n) {
      addLine("Tu esi pilngadīgs.", "duel-terminal-pre");
    } else if (vecums > 0n) {
      addLine("Tu vēl esi nepilngadīgs.", "duel-terminal-pre");
    } else {
      addLine("Kļūda: vecumam jābūt pozitīvam skaitlim.", "duel-terminal-pre");
    }
    stopProgram();
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "").toLowerCase();

    if (command === "help") {
      addLine("Izmēģini: python uzdevumi/31.py · type uzdevumi/31.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "uzdevumi/31.py") {
        startProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: python uzdevumi/31.py", "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "uzdevumi/31.py") {
        addLine(code().join("\n"), "duel-terminal-pre");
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

  p31Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (waiting) {
        addLine("# Programma vēl gaida ievadi. Atbildi uz jautājumu.", "duel-terminal-note");
        return;
      }
      submit(chip.dataset.p31Command);
    });
  });

  answerChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (!waiting) {
        addLine("# Vispirms palaid programmu: python uzdevumi/31.py", "duel-terminal-note");
        return;
      }
      submit(chip.dataset.p31Answer);
    });
  });

  // Rindas maiņa pārtrauc programmu, ja tā gaida ievadi, un palaiž jauno failu.
  function switchLine(buttons, button, apply, answerWith) {
    apply();
    buttons.forEach(function (other) {
      other.setAttribute("aria-pressed", String(other === button));
    });
    if (waiting) { stopProgram(); }
    submit("python uzdevumi/31.py");
    if (waiting && answerWith) { submit(answerWith); }
  }

  firstButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      switchLine(firstButtons, button, function () { assignmentError = button.dataset.p31First === "kluda"; }, null);
    });
  });

  borderButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      switchLine(borderButtons, button, function () { strict = button.dataset.p31Border === "strict"; }, "18");
    });
  });

  runCommand("python uzdevumi/31.py");
  answer("20");
}

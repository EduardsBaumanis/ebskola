"use strict";

// 3.5 piemērs: terminālis ar gatavo uzdevumi/35.py (visi trīs uzdevumi vienā failā).
// Komandas: python, py, type, cls, help. Kad programma gaida ievadi,
// ievadītais teksts aiziet programmai, tāpat kā īstā terminālī.
// Pogas maina 4. rindu (indekss 2 vai 3) un inventāra sākuma sarakstu (2 materiāli vai tukšs).
const p35Form = document.getElementById("p35-terminal-form");

if (p35Form) {
  const input = document.getElementById("p35-terminal-input");
  const promptLabel = document.getElementById("p35-terminal-prompt");
  const output = document.getElementById("p35-terminal-output");
  const chips = document.querySelectorAll("[data-p35-command]");
  const answerChips = document.querySelectorAll("[data-p35-answer]");
  const indexButtons = document.querySelectorAll("[data-p35-index]");
  const startButtons = document.querySelectorAll("[data-p35-start]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\uzdevumi\\35.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const question = "Ko pievienot (vai 'gana')? ";
  const firstList = ["Marķieris", "Pieraksti", "Uzlīmes"];

  let index = 2;           // 4. rindas indekss: 2 (pareizi) vai 3 (IndexError)
  let emptyStart = false;  // true: materiali = []
  let waiting = false;     // true: programma gaida ievadi
  let materiali = [];

  function code() {
    return [
      "materiali = [\"Marķieris\", \"Pieraksti\", \"Uzlīmes\"]",
      "print(materiali)",
      "print(materiali[0])",
      "print(materiali[" + index + "])",
      "for lieta in materiali:",
      "    print(lieta)",
      "",
      emptyStart ? "materiali = []" : "materiali = [\"Tāfele\", \"Uzlīmes\"]",
      "while True:",
      "    jauns = input(\"Ko pievienot (vai 'gana')? \")",
      "    if jauns == \"gana\":",
      "        break",
      "    materiali.append(jauns)",
      "",
      "if \"Marķieris\" in materiali:",
      "    print(\"Marķieris ir sarakstā - var sākt zīmēt!\")",
      "",
      "for lieta in materiali:",
      "    print(f\"Mapē ir: {lieta}\")"
    ];
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  // Python saraksta izdruka: ['Marķieris', 'Pieraksti', 'Uzlīmes']
  function pyListText(list) {
    return "[" + list.map(function (item) {
      return item.indexOf("'") !== -1 && item.indexOf("\"") === -1 ? "\"" + item + "\"" : "'" + item.replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'";
    }).join(", ") + "]";
  }

  function stopProgram() {
    waiting = false;
    promptLabel.textContent = shellPrompt;
  }

  function startProgram() {
    const lines = [pyListText(firstList), firstList[0]];
    if (index >= firstList.length) {
      addLine(lines.join("\n"), "duel-terminal-pre");
      addLine([
        "Traceback (most recent call last):",
        "  File \"" + filePath + "\", line 4, in <module>",
        "    print(materiali[" + index + "])",
        "          ~~~~~~~~~^^^",
        "IndexError: list index out of range"
      ].join("\n"), "duel-terminal-pre duel-terminal-error");
      return;
    }
    lines.push(firstList[index]);
    addLine(lines.concat(firstList).join("\n"), "duel-terminal-pre");
    materiali = emptyStart ? [] : ["Tāfele", "Uzlīmes"];
    waiting = true;
    promptLabel.textContent = question.trim();
  }

  function answer(raw) {
    addLine(question + raw);
    if (raw !== "gana") {
      materiali.push(raw);
      return;
    }
    const lines = [];
    if (materiali.indexOf("Marķieris") !== -1) {
      lines.push("Marķieris ir sarakstā - var sākt zīmēt!");
    }
    materiali.forEach(function (lieta) {
      lines.push("Mapē ir: " + lieta);
    });
    if (lines.length) {
      addLine(lines.join("\n"), "duel-terminal-pre");
    } else {
      addLine("# Programma beidzās bez izvades: saraksts ir tukšs, tāpēc for cikls neizpildījās neviena reizi.", "duel-terminal-note");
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
      addLine("Izmēģini: python uzdevumi/35.py · type uzdevumi/35.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "uzdevumi/35.py") {
        startProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: python uzdevumi/35.py", "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "uzdevumi/35.py") {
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

  p35Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (waiting) {
        addLine("# Programma vēl gaida ievadi. Pievieno materiālu vai ievadi gana.", "duel-terminal-note");
        output.scrollTop = output.scrollHeight;
        return;
      }
      submit(chip.dataset.p35Command);
    });
  });

  answerChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (!waiting) {
        addLine("# Vispirms palaid programmu: python uzdevumi/35.py", "duel-terminal-note");
        output.scrollTop = output.scrollHeight;
        return;
      }
      submit(chip.dataset.p35Answer);
    });
  });

  // Rindas maiņa pārtrauc programmu, ja tā gaida ievadi, un palaiž jauno failu.
  function switchLine(buttons, button, apply) {
    apply();
    buttons.forEach(function (other) {
      other.setAttribute("aria-pressed", String(other === button));
    });
    if (waiting) { stopProgram(); }
    submit("python uzdevumi/35.py");
  }

  indexButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      switchLine(indexButtons, button, function () { index = Number(button.dataset.p35Index); });
    });
  });

  startButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      switchLine(startButtons, button, function () { emptyStart = button.dataset.p35Start === "tukss"; });
    });
  });

  runCommand("python uzdevumi/35.py");
  ["Marķieris", "Lineāls", "gana"].forEach(answer);
}

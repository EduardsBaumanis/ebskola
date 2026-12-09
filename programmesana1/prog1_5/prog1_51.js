"use strict";

// 5.1 piemērs: terminālis ar gatavo uzdevumi/51.py (visi uzdevumi vienā failā).
// Komandas: python, py, type, cls, help. Kad programma gaida ievadi,
// ievadītais teksts aiziet programmai, tāpat kā īstā terminālī.
// Pogas maina, vai pirms pop ir pārbaude if i < len(materiali) (3. uzdevums).
const p51Form = document.getElementById("p51-terminal-form");

if (p51Form) {
  const input = document.getElementById("p51-terminal-input");
  const promptLabel = document.getElementById("p51-terminal-prompt");
  const output = document.getElementById("p51-terminal-output");
  const chips = document.querySelectorAll("[data-p51-command]");
  const answerChips = document.querySelectorAll("[data-p51-answer]");
  const checkButtons = document.querySelectorAll("[data-p51-check]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\uzdevumi\\51.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const questions = {
    darbiba: "pievienot / iznemt / beigt: ",
    nosaukums: "Nosaukums: ",
    indekss: "Indekss: "
  };

  let check = true;     // true: pirms pop ir if i < len(materiali)
  let stage = null;     // null (programma nedarbojas), "darbiba", "nosaukums" vai "indekss"
  let materiali = [];

  function code() {
    const lines = [
      "materiali = [\"marķieris\", \"pieraksti\"]",
      "print(len(materiali))",
      "materiali.append(\"uzlīmes\")",
      "print(materiali)",
      "materiali.insert(1, \"taimeris\")",
      "print(materiali)",
      "print(len(materiali))",
      "",
      "while True:",
      "    darbiba = input(\"pievienot / iznemt / beigt: \")",
      "    if darbiba == \"pievienot\":",
      "        nosaukums = input(\"Nosaukums: \")",
      "        materiali.append(nosaukums)",
      "    elif darbiba == \"iznemt\":",
      "        i = int(input(\"Indekss: \"))"
    ];
    if (check) {
      lines.push(
        "        if i < len(materiali):",
        "            materiali.pop(i)",
        "        else:",
        "            print(\"Tāda indeksa nav.\")"
      );
    } else {
      lines.push("        materiali.pop(i)");
    }
    lines.push(
      "    elif darbiba == \"beigt\":",
      "        break",
      "    print(materiali)",
      "",
      "materiali.sort()",
      "print(materiali)",
      "materiali.reverse()",
      "print(materiali)",
      "materiali.append(\"Lineāls\")",
      "materiali.sort()",
      "print(materiali)"
    );
    return lines;
  }

  function lineOf(text) {
    return code().findIndex(function (line) { return line.trim() === text; }) + 1;
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  // Python virknes izdruka sarakstā: 'teksts', vai "it's", ja iekšā ir apostrofs.
  function pyRepr(text) {
    const escaped = text.replace(/\\/g, "\\\\");
    if (text.indexOf("'") !== -1 && text.indexOf("\"") === -1) { return "\"" + escaped + "\""; }
    return "'" + escaped.replace(/'/g, "\\'") + "'";
  }

  function pyList(list) {
    return "[" + list.map(pyRepr).join(", ") + "]";
  }

  // Tāpat kā Python int(): vesels skaitlis ar zīmi, drīkst būt atstarpes malās un _ starp cipariem.
  function pyInt(text) {
    const t = text.trim();
    return /^[+-]?\d+(_\d+)*$/.test(t) ? Number(t.replace(/_/g, "")) : null;
  }

  function printPre(lines) {
    if (lines.length) { addLine(lines.join("\n"), "duel-terminal-pre"); }
  }

  function traceback(lineText, marks, message) {
    const lines = [
      "Traceback (most recent call last):",
      "  File \"" + filePath + "\", line " + lineOf(lineText) + ", in <module>",
      "    " + lineText
    ];
    if (marks) { lines.push("    " + marks); }
    lines.push(message);
    addLine(lines.join("\n"), "duel-terminal-pre duel-terminal-error");
    stopProgram();
  }

  function ask(name) {
    stage = name;
    promptLabel.textContent = questions[name].trim();
  }

  function stopProgram() {
    stage = null;
    promptLabel.textContent = shellPrompt;
  }

  function startProgram() {
    materiali = ["marķieris", "pieraksti"];
    const printed = [String(materiali.length)];
    materiali.push("uzlīmes");
    printed.push(pyList(materiali));
    materiali.splice(1, 0, "taimeris");
    printed.push(pyList(materiali), String(materiali.length));
    printPre(printed);
    ask("darbiba");
  }

  function finish() {
    const printed = [];
    materiali.sort();
    printed.push(pyList(materiali));
    materiali.reverse();
    printed.push(pyList(materiali));
    materiali.push("Lineāls");
    materiali.sort();
    printed.push(pyList(materiali));
    printPre(printed);
    stopProgram();
  }

  function answer(raw) {
    const current = stage;
    addLine(questions[current] + raw);
    if (current === "darbiba") {
      if (raw === "pievienot") { ask("nosaukums"); return; }
      if (raw === "iznemt") { ask("indekss"); return; }
      if (raw === "beigt") { finish(); return; }
      // Nepazīstama darbība: neviens zars neizpildās, tikai print(materiali).
      printPre([pyList(materiali)]);
      ask("darbiba");
      return;
    }
    if (current === "nosaukums") {
      materiali.push(raw);
      printPre([pyList(materiali)]);
      ask("darbiba");
      return;
    }
    const i = pyInt(raw);
    if (i === null) {
      const text = "i = int(input(\"Indekss: \"))";
      traceback(text, " ".repeat(4) + "^".repeat(text.length - 4), "ValueError: invalid literal for int() with base 10: " + pyRepr(raw));
      return;
    }
    const printed = [];
    if (check && !(i < materiali.length)) {
      printed.push("Tāda indeksa nav.");
    } else {
      const index = i < 0 ? i + materiali.length : i;
      if (index < 0 || index >= materiali.length) {
        traceback("materiali.pop(i)", "", materiali.length ? "IndexError: pop index out of range" : "IndexError: pop from empty list");
        return;
      }
      materiali.splice(index, 1);
    }
    printed.push(pyList(materiali));
    printPre(printed);
    ask("darbiba");
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "").toLowerCase();

    if (command === "help") {
      addLine("Izmēģini: python uzdevumi/51.py · type uzdevumi/51.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "uzdevumi/51.py") {
        startProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: python uzdevumi/51.py", "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "uzdevumi/51.py") {
        addLine(code().join("\n"), "duel-terminal-pre");
      } else {
        addLine("type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else {
      addLine("Šis piemērs saprot tikai komandas python, type, cls un help.", "duel-terminal-error");
    }
  }

  function submit(text) {
    if (stage) { answer(text); } else { runCommand(text); }
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  p51Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (stage) {
        addLine("# Programma vēl gaida ievadi. Atbildi uz jautājumu vai ievadi beigt.", "duel-terminal-note");
        output.scrollTop = output.scrollHeight;
        return;
      }
      submit(chip.dataset.p51Command);
    });
  });

  answerChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (!stage) {
        addLine("# Vispirms palaid programmu: python uzdevumi/51.py", "duel-terminal-note");
        output.scrollTop = output.scrollHeight;
        return;
      }
      submit(chip.dataset.p51Answer);
    });
  });

  // Pārbaudes maiņa pārtrauc programmu, ja tā gaida ievadi, un palaiž jauno failu.
  checkButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      check = button.dataset.p51Check === "ar";
      checkButtons.forEach(function (other) { other.setAttribute("aria-pressed", String(other === button)); });
      if (stage) { stopProgram(); }
      submit("python uzdevumi/51.py");
    });
  });

  runCommand("python uzdevumi/51.py");
  ["pievienot", "lineāls", "pievienot", "šķēres", "iznemt", "0"].forEach(answer);
}

"use strict";

// 5.5 piemērs: terminālis ar gatavo uzdevumi/55.py (visi uzdevumi vienā failā).
// Komandas: python, py, type, cls, help. Kad programma jautā preces numuru,
// ievadītais teksts aiziet programmai, tāpat kā īstā terminālī.
// Pogas maina, vai ir tukšo atbilžu filtrs (1. uzdevums) un numura pārbaude (3. uzdevums).
const p55Form = document.getElementById("p55-terminal-form");

if (p55Form) {
  const input = document.getElementById("p55-terminal-input");
  const promptLabel = document.getElementById("p55-terminal-prompt");
  const output = document.getElementById("p55-terminal-output");
  const chips = document.querySelectorAll("[data-p55-command]");
  const answerChips = document.querySelectorAll("[data-p55-answer]");
  const setButtons = document.querySelectorAll("[data-p55-set]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\uzdevumi\\55.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const question = "Izvēlies preci pēc numura: ";
  const inputLine = "izvele = int(input(\"Izvēlies preci pēc numura: \"))";
  const atbildes = ["Pūķa ola", "", "Burvju zobens", "  ", "Pūķa ola", "Kosmosa kuģis"];

  const state = {
    filtrs: "ja",     // ja: if atbilde.strip() == "": continue
    parbaude: "ja"    // ja: if izvele >= 1 and izvele <= len(derigas)
  };
  let waiting = false;
  let derigas = [];

  function code() {
    const lines = [
      "atbildes = [" + atbildes.map(function (a) { return "\"" + a + "\""; }).join(", ") + "]",
      "derigas = []",
      "for atbilde in atbildes:"
    ];
    if (state.filtrs === "ja") {
      lines.push("    if atbilde.strip() == \"\":", "        continue");
    }
    lines.push(
      "    derigas.append(atbilde)",
      "print(f\"Sākumā: {len(atbildes)}, derīgas: {len(derigas)}\")",
      "",
      "def paradit_veikalu(preces):",
      "    print(\"--- LIETOTĀJU IZVĒLĒTĀS PRECES ---\")",
      "    for nr, prece in enumerate(preces, 1):",
      "        print(f\"{nr}. {prece}\")",
      "",
      "paradit_veikalu(derigas)",
      inputLine
    );
    if (state.parbaude === "ja") {
      lines.push(
        "if izvele >= 1 and izvele <= len(derigas):",
        "    print(derigas[izvele - 1])",
        "else:",
        "    print(\"Tāda numura nav.\")"
      );
    } else {
      lines.push("print(derigas[izvele - 1])");
    }
    lines.push(
      "",
      "skaits = {}",
      "for atbilde in derigas:",
      "    skaits[atbilde] = skaits.get(atbilde, 0) + 1",
      "for atbilde, cik in skaits.items():",
      "    print(f\"{atbilde}: {cik}\")",
      "biezaka = \"\"",
      "lielakais = 0",
      "for atbilde, cik in skaits.items():",
      "    if cik > lielakais:",
      "        lielakais = cik",
      "        biezaka = atbilde",
      "print(f\"Biežākā atbilde: {biezaka}\")"
    );
    return lines;
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function pyRepr(text) {
    const escaped = text.replace(/\\/g, "\\\\");
    if (text.indexOf("'") !== -1 && text.indexOf("\"") === -1) { return "\"" + escaped + "\""; }
    return "'" + escaped.replace(/'/g, "\\'") + "'";
  }

  // Tāpat kā Python int(): vesels skaitlis ar zīmi, drīkst būt atstarpes malās un _ starp cipariem.
  function pyInt(text) {
    const t = text.trim();
    return /^[+-]?\d+(_\d+)*$/.test(t) ? Number(t.replace(/_/g, "")) : null;
  }

  function traceback(lineText, marks, message) {
    const lines = code();
    addLine([
      "Traceback (most recent call last):",
      "  File \"" + filePath + "\", line " + (lines.indexOf(lineText) + 1) + ", in <module>",
      "    " + lineText,
      "    " + marks,
      message
    ].join("\n"), "duel-terminal-pre duel-terminal-error");
  }

  function stopProgram() {
    waiting = false;
    promptLabel.textContent = shellPrompt;
  }

  function startProgram() {
    derigas = atbildes.filter(function (a) { return state.filtrs !== "ja" || a.trim() !== ""; });
    const printed = ["Sākumā: " + atbildes.length + ", derīgas: " + derigas.length, "--- LIETOTĀJU IZVĒLĒTĀS PRECES ---"];
    derigas.forEach(function (prece, index) { printed.push((index + 1) + ". " + prece); });
    addLine(printed.join("\n"), "duel-terminal-pre");
    waiting = true;
    promptLabel.textContent = question.trim();
  }

  function answer(raw) {
    addLine(question + raw);
    stopProgram();
    const izvele = pyInt(raw);
    if (izvele === null) {
      const start = inputLine.indexOf("int(");
      traceback(inputLine, " ".repeat(start) + "^".repeat(inputLine.length - start), "ValueError: invalid literal for int() with base 10: " + pyRepr(raw));
      return;
    }
    const printed = [];
    if (state.parbaude === "ja") {
      printed.push(izvele >= 1 && izvele <= derigas.length ? derigas[izvele - 1] : "Tāda numura nav.");
    } else {
      // Python pieļauj arī negatīvu indeksu: derigas[-1] ir pēdējais elements.
      const index = izvele - 1 < 0 ? izvele - 1 + derigas.length : izvele - 1;
      if (index < 0 || index >= derigas.length) {
        if (printed.length) { addLine(printed.join("\n"), "duel-terminal-pre"); }
        traceback("print(derigas[izvele - 1])", " ".repeat(6) + "~".repeat(7) + "^".repeat(12), "IndexError: list index out of range");
        return;
      }
      printed.push(derigas[index]);
    }
    const skaits = [];
    derigas.forEach(function (a) {
      const pair = skaits.find(function (item) { return item[0] === a; });
      if (pair) { pair[1] += 1; } else { skaits.push([a, 1]); }
    });
    let biezaka = "";
    let lielakais = 0;
    skaits.forEach(function (pair) {
      printed.push(pair[0] + ": " + pair[1]);
      if (pair[1] > lielakais) { lielakais = pair[1]; biezaka = pair[0]; }
    });
    printed.push("Biežākā atbilde: " + biezaka);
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
      addLine("Izmēģini: python uzdevumi/55.py · type uzdevumi/55.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "uzdevumi/55.py") {
        startProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: python uzdevumi/55.py", "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "uzdevumi/55.py") {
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

  p55Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (waiting) {
        addLine("# Programma vēl gaida preces numuru.", "duel-terminal-note");
        output.scrollTop = output.scrollHeight;
        return;
      }
      submit(chip.dataset.p55Command);
    });
  });

  answerChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (!waiting) {
        addLine("# Vispirms palaid programmu: python uzdevumi/55.py", "duel-terminal-note");
        output.scrollTop = output.scrollHeight;
        return;
      }
      submit(chip.dataset.p55Answer);
    });
  });

  // Rindas maiņa pārtrauc programmu, ja tā gaida ievadi, un palaiž jauno failu.
  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const parts = button.dataset.p55Set.split("=");
      state[parts[0]] = parts[1];
      setButtons.forEach(function (other) {
        const otherParts = other.dataset.p55Set.split("=");
        if (otherParts[0] === parts[0]) {
          other.setAttribute("aria-pressed", String(otherParts[1] === parts[1]));
        }
      });
      if (waiting) { stopProgram(); }
      submit("python uzdevumi/55.py");
    });
  });

  runCommand("python uzdevumi/55.py");
  answer("1");
}

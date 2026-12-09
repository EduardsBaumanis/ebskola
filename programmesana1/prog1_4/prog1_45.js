"use strict";

// 4.5 piemērs: skaitļu minētāja shēma un uzdevumi/45.py.
// Shēmas figūras ir pogas: klikšķis iekrāso atbilstošās koda rindas. Figūras, kurām
// izvēlētajā versijā nav koda, ir sarkanas (3. uzdevuma 6. solis).
// Terminālis (python, py, type, cls, help) palaiž izvēlēto versiju; kad programma
// gaida minējumu, ievadītais teksts aiziet programmai.
const p45Form = document.getElementById("p45-terminal-form");

if (p45Form) {
  const input = document.getElementById("p45-terminal-input");
  const promptLabel = document.getElementById("p45-terminal-prompt");
  const output = document.getElementById("p45-terminal-output");
  const chips = document.querySelectorAll("[data-p45-command]");
  const answerChips = document.querySelectorAll("[data-p45-answer]");
  const versionButtons = document.querySelectorAll("[data-p45-version]");
  const peekButtons = document.querySelectorAll("[data-p45-peek]");
  const shapes = document.querySelectorAll("[data-p45-shape]");
  const codeView = document.getElementById("p45-code-output");
  const shapeNote = document.getElementById("p45-shape-note");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\uzdevumi\\45.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const question = "Min skaitli (1-100): ";
  const inputLine = "    minejums = int(input(\"Min skaitli (1-100): \"))";
  const callLine = "rezultats = viens_meginajums(patiesais)";

  // Katrai figūrai: nosaukums un koda rindas (rindas teksts bez atkāpes + cik rindas iekrāsot).
  const shapeInfo = {
    sakums: { name: "Sākums", spans: [["import random", 1]] },
    skaitlis: { name: "Izvēlas nejaušu skaitli", spans: [["def izveido_skaitli():", 2], ["patiesais = izveido_skaitli()", 1]] },
    meginajumi: { name: "mēģinājumi = 10", spans: [["meginajumi = 10", 1]] },
    ievade: { name: "Ievada minējumu", spans: [["def viens_meginajums(patiesais):", 2], [callLine, 1]] },
    izvade: { name: "Izvada atbildi", spans: [["if minejums == patiesais:", 6], ["print(rezultats)", 1]] },
    trapits: { name: "Vai minējums = skaitlis?", spans: [["if rezultats == \"trāpīts\":", 2]] },
    samazina: { name: "mēģinājumi − 1", spans: [["meginajumi -= 1", 1]] },
    beigusies: { name: "Vai mēģinājumi beigušies?", spans: [["if meginajumi == 0:", 1]] },
    zaudejums: { name: "Izvada zaudējumu", spans: [["print(f\"Mēģinājumi beigušies! Skaitlis bija {patiesais}.\")", 2]] },
    cikls: { name: "bulta atpakaļ (nē)", spans: [["while True:", 1]] },
    beigas: { name: "Beigas", spans: [] }
  };

  let version = "papildu";   // uzd2, uzd3, ciklaa (kļūda), papildu
  let peek = false;          // true: pēc skaitļa izvēles ir print(patiesais)
  let selected = null;       // izvēlētā figūra
  let waiting = false;
  let patiesais = 0;
  let meginajumi = 0;

  function code() {
    const lines = [
      "import random",
      "",
      "def izveido_skaitli():",
      "    return random.randint(1, 100)",
      "",
      "def viens_meginajums(patiesais):",
      inputLine,
      "    if minejums == patiesais:",
      "        return \"trāpīts\"",
      "    elif minejums < patiesais:",
      "        return \"par mazu\"",
      "    else:",
      "        return \"par lielu\"",
      ""
    ];
    if (version === "uzd2") {
      lines.push("patiesais = izveido_skaitli()");
      if (peek) { lines.push("print(patiesais)"); }
      lines.push(callLine, "print(rezultats)");
      return lines;
    }
    if (version === "ciklaa") {
      lines.push("while True:", "    patiesais = izveido_skaitli()");
      if (peek) { lines.push("    print(patiesais)"); }
    } else {
      lines.push("patiesais = izveido_skaitli()");
      if (peek) { lines.push("print(patiesais)"); }
      if (version === "papildu") { lines.push("meginajumi = 10"); }
      lines.push("while True:");
    }
    lines.push(
      "    " + callLine,
      "    print(rezultats)",
      "    if rezultats == \"trāpīts\":",
      "        break"
    );
    if (version === "papildu") {
      lines.push(
        "    meginajumi -= 1",
        "    if meginajumi == 0:",
        "        print(f\"Mēģinājumi beigušies! Skaitlis bija {patiesais}.\")",
        "        break"
      );
    }
    return lines;
  }

  // Rindu numuri (no 0), kas atbilst figūrai šajā versijā.
  function shapeLines(name, lines) {
    const found = [];
    shapeInfo[name].spans.forEach(function (span) {
      lines.forEach(function (line, index) {
        if (line.trim() === span[0]) {
          for (let k = 0; k < span[1]; k += 1) { found.push(index + k); }
        }
      });
    });
    return found;
  }

  // Figūra neatbilst kodam, ja tai nav rindu vai (kļūdainajā versijā) cikls atgriežas citur.
  function mismatch(name, lines) {
    if (name === "beigas") { return false; }
    if (name === "cikls" && version === "ciklaa") { return true; }
    return shapeLines(name, lines).length === 0;
  }

  function addLine(target, text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    target.appendChild(line);
  }

  function showCode() {
    const lines = code();
    const marked = selected ? shapeLines(selected, lines) : [];
    codeView.textContent = "";
    addLine(codeView, "uzdevumi/45.py", "duel-terminal-note");
    lines.forEach(function (line, index) {
      const number = String(index + 1).padStart(2, " ");
      addLine(codeView, number + "  " + line, marked.indexOf(index) !== -1 ? "duel-terminal-pre flow-hl" : "duel-terminal-pre");
    });
    shapes.forEach(function (shape) {
      const name = shape.dataset.p45Shape;
      shape.classList.toggle("is-missing", mismatch(name, lines));
      shape.classList.toggle("is-active", name === selected);
      shape.setAttribute("aria-pressed", String(name === selected));
    });
    if (!selected) {
      shapeNote.textContent = "Noklikšķini uz figūras shēmā, lai redzētu tās koda rindas.";
    } else if (selected === "beigas") {
      shapeNote.textContent = version === "uzd2" ? "Beigas: programma beidzas, kad failā vairs nav rindu." : "Beigas: programma beidzas, kad break pārtrauc ciklu un failā vairs nav rindu.";
    } else if (selected === "cikls" && version === "ciklaa") {
      shapeNote.textContent = "Neatbilst: shēmā bulta ved atpakaļ uz ievadi, bet kodā cikls sākas ar izveido_skaitli(), tāpēc katrā mēģinājumā ir jauns skaitlis.";
    } else if (marked.length) {
      shapeNote.textContent = shapeInfo[selected].name + " → " + (marked.length === 1 ? "rinda " : "rindas ") + ranges(marked);
    } else {
      shapeNote.textContent = shapeInfo[selected].name + ": šajā versijā kodā nav atbilstošas rindas.";
    }
  }

  // Rindu numuri īsi: [7, 8, 9, 12] → "8–10, 13" (indeksi no 0, numuri no 1).
  function ranges(indexes) {
    const sorted = indexes.slice().sort(function (a, b) { return a - b; });
    const parts = [];
    sorted.forEach(function (index, k) {
      if (k > 0 && index === sorted[k - 1] + 1) {
        parts[parts.length - 1][1] = index + 1;
      } else {
        parts.push([index + 1, index + 1]);
      }
    });
    return parts.map(function (part) { return part[0] === part[1] ? String(part[0]) : part[0] + "–" + part[1]; }).join(", ");
  }

  function selectShape(name) {
    selected = selected === name ? null : name;
    showCode();
  }

  // Tāpat kā Python int(): vesels skaitlis ar zīmi, drīkst būt atstarpes malās un _ starp cipariem.
  function pyInt(text) {
    const t = text.trim();
    return /^[+-]?\d+(_\d+)*$/.test(t) ? Number(t.replace(/_/g, "")) : null;
  }

  function pyRepr(text) {
    return text.indexOf("'") !== -1 && text.indexOf("\"") === -1 ? "\"" + text + "\"" : "'" + text.replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'";
  }

  function stopProgram() {
    waiting = false;
    promptLabel.textContent = shellPrompt;
  }

  function newNumber(printed) {
    patiesais = Math.floor(Math.random() * 100) + 1;
    if (peek) { printed.push(String(patiesais)); }
  }

  function ask(printed) {
    if (printed.length) { addLine(output, printed.join("\n"), "duel-terminal-pre"); }
    waiting = true;
    promptLabel.textContent = question.trim();
  }

  function startProgram() {
    const printed = [];
    newNumber(printed);
    meginajumi = 10;
    ask(printed);
  }

  function answer(raw) {
    addLine(output, question + raw);
    const minejums = pyInt(raw);
    if (minejums === null) {
      const lines = code();
      const call = lines.findIndex(function (line) { return line.trim() === callLine; });
      const inputAt = lines.indexOf(inputLine);
      addLine(output, [
        "Traceback (most recent call last):",
        "  File \"" + filePath + "\", line " + (call + 1) + ", in <module>",
        "    " + callLine,
        "    " + " ".repeat(callLine.indexOf("viens")) + "^".repeat(callLine.length - callLine.indexOf("viens")),
        "  File \"" + filePath + "\", line " + (inputAt + 1) + ", in viens_meginajums",
        "    " + inputLine.trim(),
        "    " + " ".repeat(inputLine.trim().indexOf("int(")) + "^".repeat(inputLine.trim().length - inputLine.trim().indexOf("int(")),
        "ValueError: invalid literal for int() with base 10: " + pyRepr(raw)
      ].join("\n"), "duel-terminal-pre duel-terminal-error");
      stopProgram();
      return;
    }
    const rezultats = minejums === patiesais ? "trāpīts" : minejums < patiesais ? "par mazu" : "par lielu";
    const printed = [rezultats];
    if (version === "uzd2" || rezultats === "trāpīts") {
      addLine(output, printed.join("\n"), "duel-terminal-pre");
      stopProgram();
      return;
    }
    if (version === "papildu") {
      meginajumi -= 1;
      if (meginajumi === 0) {
        printed.push("Mēģinājumi beigušies! Skaitlis bija " + patiesais + ".");
        addLine(output, printed.join("\n"), "duel-terminal-pre");
        stopProgram();
        return;
      }
    }
    if (version === "ciklaa") { newNumber(printed); }
    ask(printed);
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(output, shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "").toLowerCase();

    if (command === "help") {
      addLine(output, "Izmēģini: python uzdevumi/45.py · type uzdevumi/45.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine(output, "Python 3.12.1");
      } else if (arg === "uzdevumi/45.py") {
        startProgram();
      } else if (!arg) {
        addLine(output, "Piemērā palaid failu: python uzdevumi/45.py", "duel-terminal-note");
      } else {
        addLine(output, "C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "uzdevumi/45.py") {
        addLine(output, code().join("\n"), "duel-terminal-pre");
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

  p45Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (waiting) {
        addLine(output, "# Programma vēl gaida minējumu. Ievadi skaitli.", "duel-terminal-note");
        output.scrollTop = output.scrollHeight;
        return;
      }
      submit(chip.dataset.p45Command);
    });
  });

  answerChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (!waiting) {
        addLine(output, "# Vispirms palaid programmu: python uzdevumi/45.py", "duel-terminal-note");
        output.scrollTop = output.scrollHeight;
        return;
      }
      submit(chip.dataset.p45Answer);
    });
  });

  // Versijas vai print(patiesais) maiņa pārtrauc programmu un palaiž jauno failu.
  function restart() {
    if (waiting) { stopProgram(); }
    showCode();
    submit("python uzdevumi/45.py");
  }

  versionButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      version = button.dataset.p45Version;
      versionButtons.forEach(function (other) { other.setAttribute("aria-pressed", String(other === button)); });
      restart();
    });
  });

  peekButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      peek = button.dataset.p45Peek === "ja";
      peekButtons.forEach(function (other) { other.setAttribute("aria-pressed", String(other === button)); });
      restart();
    });
  });

  shapes.forEach(function (shape) {
    shape.addEventListener("click", function () { selectShape(shape.dataset.p45Shape); });
    shape.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectShape(shape.dataset.p45Shape);
      }
    });
  });

  showCode();
  runCommand("python uzdevumi/45.py");
  answer("50");
}

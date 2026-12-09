"use strict";

// 3.3 piemērs: terminālis ar gatavo uzdevumi/33.py (visi trīs uzdevumi vienā failā).
// Komandas: python, py, type, cls, help. Kad programma gaida ievadi,
// ievadītais teksts aiziet programmai. Poga Ctrl+C (vai Ctrl+C ievades laukā) aptur programmu.
// Pogas maina 1. uzdevuma ciklu: ar rindu dzivibas -= 1 vai bez tās (bezgalīgs cikls).
const p33Form = document.getElementById("p33-terminal-form");

if (p33Form) {
  const input = document.getElementById("p33-terminal-input");
  const promptLabel = document.getElementById("p33-terminal-prompt");
  const output = document.getElementById("p33-terminal-output");
  const chips = document.querySelectorAll("[data-p33-command]");
  const answerChips = document.querySelectorAll("[data-p33-answer]");
  const counterButtons = document.querySelectorAll("[data-p33-counter]");
  const stopButton = document.getElementById("p33-ctrl-c");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\uzdevumi\\33.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const question = "Uzmini skaitli (vai 'stop'): ";
  const maxLoopLines = 400;   // pēc tik rindām piemērs pārstāj drukāt, īstā programma turpinātu

  let withCounter = true;
  let mode = "shell";   // "shell", "loop" (bezgalīgais cikls) vai "input" (gaida minējumu)
  let timer = null;
  let loopLines = 0;

  function code() {
    const lines = [
      "dzivibas = 3",
      "while dzivibas > 0:",
      "    print(\"Spēlējam! Dzīvības:\", dzivibas)"
    ];
    if (withCounter) { lines.push("    dzivibas -= 1"); }
    return lines.concat([
      "",
      "while True:",
      "    minejums = input(\"Uzmini skaitli (vai 'stop'): \")",
      "    if minejums == \"\":",
      "        print(\"Ievade nevar būt tukša!\")",
      "        continue",
      "    if minejums.lower() == \"stop\":",
      "        print(\"Spēle beigusies.\")",
      "        break",
      "    print(f\"Tu minēji: {minejums}\")"
    ]);
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
    output.scrollTop = output.scrollHeight;
    return line;
  }

  function setMode(next) {
    mode = next;
    promptLabel.textContent = mode === "input" ? question.trim() : mode === "loop" ? "" : shellPrompt;
    stopButton.disabled = mode === "shell";
  }

  function startProgram() {
    if (!withCounter) {
      // Bez dzivibas -= 1 nosacījums dzivibas > 0 vienmēr ir True.
      setMode("loop");
      loopLines = 0;
      timer = setInterval(function () {
        addLine("Spēlējam! Dzīvības: 3", "duel-terminal-pre");
        loopLines += 1;
        if (loopLines >= maxLoopLines) {
          clearInterval(timer);
          timer = null;
          addLine("# Īstā programma drukātu bez gala. Apturi to ar Ctrl+C.", "duel-terminal-note");
        }
      }, 60);
      return;
    }
    addLine("Spēlējam! Dzīvības: 3\nSpēlējam! Dzīvības: 2\nSpēlējam! Dzīvības: 1", "duel-terminal-pre");
    setMode("input");
  }

  // Ctrl+C: Python pārtrauc programmu tajā rindā, kuru tobrīd izpilda.
  function interrupt() {
    if (mode === "shell") { return; }
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    const lines = code();
    const lineNumber = mode === "loop" ? 3 : lines.indexOf("    minejums = input(\"Uzmini skaitli (vai 'stop'): \")") + 1;
    const source = lines[lineNumber - 1].trim();
    const traceback = [
      "Traceback (most recent call last):",
      "  File \"" + filePath + "\", line " + lineNumber + ", in <module>",
      "    " + source
    ];
    if (mode === "input") {
      // input(...) ir tikai daļa no rindas, tāpēc Python to pasvītro.
      const start = source.indexOf("input(");
      traceback.push("    " + " ".repeat(start) + "^".repeat(source.length - start));
      addLine(question);
    }
    traceback.push("KeyboardInterrupt");
    addLine(traceback.join("\n"), "duel-terminal-pre duel-terminal-error");
    setMode("shell");
  }

  function answer(raw) {
    addLine(question + raw);
    if (raw === "") {
      addLine("Ievade nevar būt tukša!", "duel-terminal-pre");
    } else if (raw.toLowerCase() === "stop") {
      addLine("Spēle beigusies.", "duel-terminal-pre");
      setMode("shell");
    } else {
      addLine("Tu minēji: " + raw, "duel-terminal-pre");
    }
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "").toLowerCase();

    if (command === "help") {
      addLine("Izmēģini: python uzdevumi/33.py · type uzdevumi/33.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "uzdevumi/33.py") {
        startProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: python uzdevumi/33.py", "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "uzdevumi/33.py") {
        addLine(code().join("\n"), "duel-terminal-pre");
      } else {
        addLine("type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else {
      addLine("Šis piemērs saprot tikai komandas python, type, cls un help.", "duel-terminal-error");
    }
  }

  function submit(text) {
    if (mode === "loop") {
      addLine("# Programma griežas ciklā un neko negaida. Apturi to ar Ctrl+C.", "duel-terminal-note");
    } else if (mode === "input") {
      answer(text);
    } else {
      runCommand(text);
    }
    input.value = "";
  }

  p33Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  // Ctrl+C ievades laukā aptur programmu, ja nekas nav iezīmēts (citādi tas kopē tekstu).
  input.addEventListener("keydown", function (event) {
    if (event.ctrlKey && (event.key === "c" || event.key === "C") && input.selectionStart === input.selectionEnd && mode !== "shell") {
      event.preventDefault();
      interrupt();
    }
  });

  stopButton.addEventListener("click", interrupt);

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (mode !== "shell") {
        addLine("# Programma vēl darbojas. Atbildi uz jautājumu vai apturi to ar Ctrl+C.", "duel-terminal-note");
        return;
      }
      submit(chip.dataset.p33Command);
    });
  });

  answerChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (mode === "shell") {
        addLine("# Vispirms palaid programmu: python uzdevumi/33.py", "duel-terminal-note");
        return;
      }
      submit(chip.dataset.p33Answer);
    });
  });

  // Rindas maiņa aptur programmu, ja tā darbojas, parāda jauno ciklu un palaiž failu.
  counterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      if (mode !== "shell") { interrupt(); }
      withCounter = button.dataset.p33Counter === "ar";
      counterButtons.forEach(function (other) {
        other.setAttribute("aria-pressed", String(other === button));
      });
      submit("python uzdevumi/33.py");
    });
  });

  setMode("shell");
  runCommand("python uzdevumi/33.py");
  ["5", "", "STOP"].forEach(answer);
}

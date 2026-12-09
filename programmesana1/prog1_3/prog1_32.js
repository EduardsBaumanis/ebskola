"use strict";

// 3.2 piemērs: terminālis ar gatavo uzdevumi/32.py (visi trīs uzdevumi vienā failā).
// Komandas: python, py, type, cls, help.
// Pogas maina mainīgo vērtības un bonusa pārbaudes pierakstu (ligzdots if vai and),
// un pēc katras maiņas fails tiek palaists no jauna.
const p32Form = document.getElementById("p32-terminal-form");

if (p32Form) {
  const input = document.getElementById("p32-terminal-input");
  const output = document.getElementById("p32-terminal-output");
  const chips = document.querySelectorAll("[data-p32-command]");
  const valueButtons = document.querySelectorAll("[data-p32-set]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";

  const state = { lietus: "True", ir_lietussargs: "False", limenis: "12", punkti: "60", forma: "and" };

  function code() {
    const bonus = state.forma === "ligzdots"
      ? ["if limenis >= 10:", "    if punkti >= 50:", "        print(\"Bonuss atbloķēts!\")"]
      : ["if limenis >= 10 and punkti >= 50:", "    print(\"Bonuss atbloķēts!\")"];
    return [
      "print(True and False)",
      "print(True or False)",
      "print(not True)",
      "# and: False, or: True, not True: False",
      "print(5 > 3 and 2 > 10)",
      "print(5 > 3 or 2 > 10)",
      "",
      "lietus = " + state.lietus,
      "ir_lietussargs = " + state.ir_lietussargs,
      "if lietus and not ir_lietussargs:",
      "    print(\"Tu samirksi! Paņem lietussargu.\")",
      "elif lietus and ir_lietussargs:",
      "    print(\"Lietus līst, bet tev ir lietussargs. Viss labi!\")",
      "else:",
      "    print(\"Lietus nelīst - vari iet bez lietussarga.\")",
      "",
      "limenis = " + state.limenis,
      "punkti = " + state.punkti
    ].concat(bonus);
  }

  function runFile() {
    const lietus = state.lietus === "True";
    const lietussargs = state.ir_lietussargs === "True";
    const lines = ["False", "True", "False", "False", "True"];
    if (lietus && !lietussargs) {
      lines.push("Tu samirksi! Paņem lietussargu.");
    } else if (lietus && lietussargs) {
      lines.push("Lietus līst, bet tev ir lietussargs. Viss labi!");
    } else {
      lines.push("Lietus nelīst - vari iet bez lietussarga.");
    }
    if (Number(state.limenis) >= 10 && Number(state.punkti) >= 50) {
      lines.push("Bonuss atbloķēts!");
    }
    return lines.join("\n");
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "").toLowerCase();

    if (command === "help") {
      addLine("Izmēģini: python uzdevumi/32.py · type uzdevumi/32.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "uzdevumi/32.py") {
        addLine(runFile(), "duel-terminal-pre");
      } else if (!arg) {
        addLine("Piemērā palaid failu: python uzdevumi/32.py", "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "uzdevumi/32.py") {
        addLine(code().join("\n"), "duel-terminal-pre");
      } else {
        addLine("type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else {
      addLine("Šis piemērs saprot tikai komandas python, type, cls un help.", "duel-terminal-error");
    }
  }

  function submit(command) {
    runCommand(command);
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  p32Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      submit(chip.dataset.p32Command);
    });
  });

  // data-p32-set="mainīgais=vērtība". Bonusa pieraksta maiņa parāda arī jauno failu.
  valueButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const parts = button.dataset.p32Set.split("=");
      state[parts[0]] = parts[1];
      valueButtons.forEach(function (other) {
        const otherParts = other.dataset.p32Set.split("=");
        if (otherParts[0] === parts[0]) {
          other.setAttribute("aria-pressed", String(otherParts[1] === parts[1]));
        }
      });
      if (parts[0] === "forma") { submit("type uzdevumi/32.py"); }
      submit("python uzdevumi/32.py");
    });
  });

  runCommand("python uzdevumi/32.py");
}

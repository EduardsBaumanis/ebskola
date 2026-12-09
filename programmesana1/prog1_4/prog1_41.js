"use strict";

// 4.1 piemērs: terminālis ar gatavo uzdevumi/41.py (visi uzdevumi vienā failā).
// Komandas: python, py, type, cls, help.
// Pogas data-p41-set="nosaukums=vērtība" maina failu un palaiž to vēlreiz:
// cik reizes izsauc sasveicinaties(), vai ir pārbaude if rezultats < 0,
// ar cik argumentiem izsauc Lapsas un vai soda_punkti ir noklusējuma vērtība.
const p41Form = document.getElementById("p41-terminal-form");

if (p41Form) {
  const input = document.getElementById("p41-terminal-input");
  const output = document.getElementById("p41-terminal-output");
  const chips = document.querySelectorAll("[data-p41-command]");
  const setButtons = document.querySelectorAll("[data-p41-set]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\uzdevumi\\41.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";

  const state = {
    calls: "3",        // sasveicinaties() izsaukumu skaits: 0, 1 vai 3
    check: "ja",       // ja: ir if rezultats < 0; ne: pārbaudes nav
    lapsas: "3",       // Lapsas izsaukums ar 3 vai 2 argumentiem
    noklusejums: "ne"  // ja: soda_punkti=0 un papildu izsaukums Bebri
  };

  // Izsaukumi pēc kārtas: [komanda, punkti, soda_punkti vai null, ja trūkst].
  function calls() {
    const list = [
      ["Lāči", 50, 10],
      ["Vilki", 30, 5],
      ["Lapsas", 10, state.lapsas === "3" ? 40 : null]
    ];
    if (state.noklusejums === "ja") { list.push(["Bebri", 25, null]); }
    return list;
  }

  function callText(call) {
    return "paradit_punktus(\"" + call[0] + "\", " + call[1] + (call[2] === null ? "" : ", " + call[2]) + ")";
  }

  function code() {
    const lines = ["def sasveicinaties():", "    print(\"Sveiks, spēlētāj!\")", ""];
    for (let i = 0; i < Number(state.calls); i += 1) { lines.push("sasveicinaties()"); }
    if (state.calls !== "0") { lines.push(""); }
    lines.push("def paradit_punktus(komanda, punkti, soda_punkti" + (state.noklusejums === "ja" ? "=0" : "") + "):");
    lines.push("    rezultats = punkti - soda_punkti");
    if (state.check === "ja") {
      lines.push("    if rezultats < 0:");
      lines.push("        rezultats = 0");
    }
    lines.push("    print(f\"{komanda}: {rezultats} punkti\")");
    lines.push("");
    calls().forEach(function (call) { lines.push(callText(call)); });
    return lines;
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function runProgram() {
    const lines = code();
    const printed = [];
    for (let i = 0; i < Number(state.calls); i += 1) { printed.push("Sveiks, spēlētāj!"); }
    let error = null;
    calls().some(function (call) {
      let soda = call[2];
      if (soda === null) {
        if (state.noklusejums !== "ja") {
          const text = callText(call);
          error = [
            "Traceback (most recent call last):",
            "  File \"" + filePath + "\", line " + (lines.indexOf(text) + 1) + ", in <module>",
            "    " + text,
            "TypeError: paradit_punktus() missing 1 required positional argument: 'soda_punkti'"
          ];
          return true;
        }
        soda = 0;
      }
      let rezultats = call[1] - soda;
      if (state.check === "ja" && rezultats < 0) { rezultats = 0; }
      printed.push(call[0] + ": " + rezultats + " punkti");
      return false;
    });
    if (state.calls === "0") {
      addLine("# sasveicinaties() ir definēta, bet nav izsaukta, tāpēc sveiciens neparādās.", "duel-terminal-note");
    }
    if (printed.length) { addLine(printed.join("\n"), "duel-terminal-pre"); }
    if (error) { addLine(error.join("\n"), "duel-terminal-pre duel-terminal-error"); }
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "").toLowerCase();

    if (command === "help") {
      addLine("Izmēģini: python uzdevumi/41.py · type uzdevumi/41.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "uzdevumi/41.py") {
        runProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: python uzdevumi/41.py", "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "uzdevumi/41.py") {
        addLine(code().join("\n"), "duel-terminal-pre");
      } else {
        addLine("type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else {
      addLine("Šis piemērs saprot tikai komandas python, type, cls un help.", "duel-terminal-error");
    }
  }

  function submit(text) {
    runCommand(text);
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  p41Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      submit(chip.dataset.p41Command);
    });
  });

  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const parts = button.dataset.p41Set.split("=");
      state[parts[0]] = parts[1];
      setButtons.forEach(function (other) {
        const otherParts = other.dataset.p41Set.split("=");
        if (otherParts[0] === parts[0]) {
          other.setAttribute("aria-pressed", String(otherParts[1] === parts[1]));
        }
      });
      submit("python uzdevumi/41.py");
    });
  });

  runCommand("python uzdevumi/41.py");
}

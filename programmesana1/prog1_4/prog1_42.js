"use strict";

// 4.2 piemērs: terminālis ar gatavo uzdevumi/42.py (visi uzdevumi vienā failā).
// Komandas: python, py, type, cls, help.
// Pogas data-p42-set="nosaukums=vērtība" maina failu un palaiž to vēlreiz:
// ar kādu vārdu izsauc dabut_bonusu, vai funkcijas beigās ir return 5
// un vai print("Aiz return") ir aiz return vai pirms tā.
const p42Form = document.getElementById("p42-terminal-form");

if (p42Form) {
  const input = document.getElementById("p42-terminal-input");
  const output = document.getElementById("p42-terminal-output");
  const chips = document.querySelectorAll("[data-p42-command]");
  const setButtons = document.querySelectorAll("[data-p42-set]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";

  const state = {
    tips: "taimeris",   // arguments rindā mans_bonuss = dabut_bonusu("...")
    beigas: "ja",       // ja: funkcijas beigās ir return 5
    druka: "aiz"        // aiz: print("Aiz return") aiz return; pirms: pirms tā
  };

  function code() {
    const lines = [
      "def saskaiti_a(a, b):",
      "    print(a + b)",
      "",
      "def saskaiti_b(a, b):",
      "    return a + b",
      "",
      "rezultats_a = saskaiti_a(2, 3)",
      "rezultats_b = saskaiti_b(2, 3)",
      "print(rezultats_a)",
      "print(rezultats_b)",
      "",
      "def dabut_bonusu(tips):",
      "    if tips == \"marķieris\":",
      "        return 15",
      "    elif tips == \"taimeris\":",
      "        return 10"
    ];
    if (state.beigas === "ja") { lines.push("    return 5"); }
    lines.push(
      "",
      "mans_bonuss = dabut_bonusu(\"" + state.tips + "\")",
      "print(mans_bonuss)",
      "print(dabut_bonusu(\"banans\"))",
      "",
      "def gala_punkti(bazes, bonuss):"
    );
    if (state.druka === "pirms") {
      lines.push("    print(\"Aiz return\")", "    return bazes + bonuss");
    } else {
      lines.push("    return bazes + bonuss", "    print(\"Aiz return\")");
    }
    lines.push(
      "",
      "b = dabut_bonusu(\"marķieris\")",
      "kopa = gala_punkti(100, b)",
      "print(kopa)",
      "kopa = gala_punkti(100, dabut_bonusu(\"marķieris\"))",
      "print(kopa)",
      "",
      "def mana_funkcija():",
      "    punkti = 100",
      "    bonuss = dabut_bonusu(\"marķieris\")",
      "    return punkti, bonuss",
      "",
      "p, b = mana_funkcija()",
      "print(p)",
      "print(b)",
      "print(mana_funkcija())"
    );
    return lines;
  }

  // Tāpat kā Python funkcija: atgriež skaitli vai null (None), ja return 5 nav.
  function dabutBonusu(tips) {
    if (tips === "marķieris") { return 15; }
    if (tips === "taimeris") { return 10; }
    return state.beigas === "ja" ? 5 : null;
  }

  function pyText(value) {
    return value === null ? "None" : String(value);
  }

  function gala(printed, bazes, bonuss) {
    if (state.druka === "pirms") { printed.push("Aiz return"); }
    return bazes + bonuss;
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function runProgram() {
    const printed = [];
    printed.push("5");      // saskaiti_a(2, 3) izdrukā pati
    printed.push("None");   // rezultats_a
    printed.push("5");      // rezultats_b
    printed.push(pyText(dabutBonusu(state.tips)));
    printed.push(pyText(dabutBonusu("banans")));
    printed.push(String(gala(printed, 100, dabutBonusu("marķieris"))));
    printed.push(String(gala(printed, 100, dabutBonusu("marķieris"))));
    printed.push("100", "15", "(100, 15)");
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
      addLine("Izmēģini: python uzdevumi/42.py · type uzdevumi/42.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "uzdevumi/42.py") {
        runProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: python uzdevumi/42.py", "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "uzdevumi/42.py") {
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

  p42Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      submit(chip.dataset.p42Command);
    });
  });

  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const parts = button.dataset.p42Set.split("=");
      state[parts[0]] = parts[1];
      setButtons.forEach(function (other) {
        const otherParts = other.dataset.p42Set.split("=");
        if (otherParts[0] === parts[0]) {
          other.setAttribute("aria-pressed", String(otherParts[1] === parts[1]));
        }
      });
      submit("python uzdevumi/42.py");
    });
  });

  runCommand("python uzdevumi/42.py");
}

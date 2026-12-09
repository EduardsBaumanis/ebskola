"use strict";

// 5.3 piemērs: terminālis ar gatavo uzdevumi/53.py (visi uzdevumi vienā failā).
// Komandas: python, py, type, cls, help.
// Pogas data-p53-set="nosaukums=vērtība" maina failu un palaiž to vēlreiz:
// saraksta garums, atkāpe zem for, .upper(), kur ir kopa = 0, un enumerate sākums.
const p53Form = document.getElementById("p53-terminal-form");

if (p53Form) {
  const input = document.getElementById("p53-terminal-input");
  const output = document.getElementById("p53-terminal-output");
  const chips = document.querySelectorAll("[data-p53-command]");
  const setButtons = document.querySelectorAll("[data-p53-set]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\uzdevumi\\53.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";

  const state = {
    saraksts: "tris",   // tris, cetri vai tukss
    atkape: "ja",       // ne: print(lieta) bez atkāpes (IndentationError)
    upper: "ja",        // ja: nosaukums.upper()
    kopa: "pirms",      // pirms: kopa = 0 pirms cikla; cikla: cikla iekšpusē
    sakums: "1"         // enumerate(materiali, 1) vai 0
  };

  const lists = {
    tris: ["marķieris", "taimeris", "uzlīmes"],
    cetri: ["marķieris", "taimeris", "uzlīmes", "lineāls"],
    tukss: []
  };
  const statistika = [["Punkti", 150], ["Enerģija", 85]];

  function pyList(list) {
    return "[" + list.map(function (item) { return "\"" + item + "\""; }).join(", ") + "]";
  }

  function code() {
    const lines = [
      "materiali = " + pyList(lists[state.saraksts]),
      "for lieta in materiali:",
      (state.atkape === "ja" ? "    " : "") + "print(lieta)",
      "",
      "statistika = {\"Punkti\": 150, \"Enerģija\": 85}"
    ];
    if (state.kopa === "pirms") { lines.push("kopa = 0"); }
    lines.push("virs_100 = 0", "for nosaukums, skaitlis in statistika.items():");
    if (state.kopa === "cikla") { lines.push("    kopa = 0"); }
    lines.push(
      "    print(f\"{nosaukums" + (state.upper === "ja" ? ".upper()" : "") + "}: {skaitlis}\")",
      "    kopa += skaitlis",
      "    if skaitlis > 100:",
      "        print(f\"{nosaukums} ir virs 100\")",
      "        virs_100 += 1",
      "print(f\"Kopā: {kopa}\")",
      "print(f\"Ierakstu virs 100: {virs_100}\")",
      "",
      "for a in statistika:",
      "    print(a)",
      "",
      "for nr, lieta in enumerate(materiali, " + state.sakums + "):",
      "    print(f\"{nr}. {lieta}\")"
    );
    return lines;
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function runProgram() {
    // Atkāpes kļūdu Python atrod, pirms izpilda kaut vienu rindu, tāpēc izvades nav.
    if (state.atkape === "ne") {
      addLine([
        "  File \"" + filePath + "\", line 3",
        "    print(lieta)",
        "    ^",
        "IndentationError: expected an indented block after 'for' statement on line 2"
      ].join("\n"), "duel-terminal-pre duel-terminal-error");
      return;
    }
    const materiali = lists[state.saraksts];
    const printed = materiali.slice();
    let kopa = 0;
    let virs100 = 0;
    statistika.forEach(function (pair) {
      if (state.kopa === "cikla") { kopa = 0; }
      printed.push((state.upper === "ja" ? pair[0].toUpperCase() : pair[0]) + ": " + pair[1]);
      kopa += pair[1];
      if (pair[1] > 100) {
        printed.push(pair[0] + " ir virs 100");
        virs100 += 1;
      }
    });
    printed.push("Kopā: " + kopa, "Ierakstu virs 100: " + virs100);
    statistika.forEach(function (pair) { printed.push(pair[0]); });
    materiali.forEach(function (lieta, index) {
      printed.push((index + Number(state.sakums)) + ". " + lieta);
    });
    if (!materiali.length) {
      addLine("# Saraksts ir tukšs, tāpēc abi materiālu cikli neizpildījās neviena reizi.", "duel-terminal-note");
    }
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
      addLine("Izmēģini: python uzdevumi/53.py · type uzdevumi/53.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "uzdevumi/53.py") {
        runProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: python uzdevumi/53.py", "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "uzdevumi/53.py") {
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

  p53Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      submit(chip.dataset.p53Command);
    });
  });

  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const parts = button.dataset.p53Set.split("=");
      state[parts[0]] = parts[1];
      setButtons.forEach(function (other) {
        const otherParts = other.dataset.p53Set.split("=");
        if (otherParts[0] === parts[0]) {
          other.setAttribute("aria-pressed", String(otherParts[1] === parts[1]));
        }
      });
      submit("python uzdevumi/53.py");
    });
  });

  runCommand("python uzdevumi/53.py");
}

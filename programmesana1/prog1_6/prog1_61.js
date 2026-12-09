"use strict";

// 6.1 piemērs: terminālis ar gatavo 61.py projekta mapē un failiem, ko tas izveido.
// Faili saglabājas starp palaišanām, tāpēc var redzēt, kā "w" pārraksta, bet "a" papildina.
// Komandas: python, py, type, dir, del, cls, help.
// Pogas data-p61-set="nosaukums=vērtība" maina 61.py un palaiž to vēlreiz.
const p61Form = document.getElementById("p61-terminal-form");

if (p61Form) {
  const input = document.getElementById("p61-terminal-input");
  const output = document.getElementById("p61-terminal-output");
  const chips = document.querySelectorAll("[data-p61-command]");
  const setButtons = document.querySelectorAll("[data-p61-set]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\61.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const vardi = ["Anna", "Jānis", "Līga", "Pēteris", "Marta"];

  const state = {
    rezims: "a",           // "w" vai "a" rindai f.write("Pirmā rinda\n")
    lasa: "61_dati.txt",   // kuru failu atver lasīšanai: 61_dati.txt vai 61_nav.txt
    ascii: "ne",           // ne: ensure_ascii=False; ja: bez tā (garumzīmes kā \u kodi)
    strip: "ja"            // ja: print(rinda.strip()); ne: print(rinda)
  };

  // Mapes saturs: README.md un 61.py ir vienmēr, pārējos izveido programma.
  const files = {};

  function code() {
    const lines = [
      "import json",
      "",
      "with open(\"61_dati.txt\", \"" + state.rezims + "\", encoding=\"utf-8\") as f:",
      "    f.write(\"Pirmā rinda\\n\")",
      "",
      "with open(\"" + state.lasa + "\", \"r\", encoding=\"utf-8\") as f:",
      "    print(f.read())",
      "",
      "dati = {\"vards\": \"Anna\", \"punkti\": 100, \"materiali\": [\"marķieris\", \"uzlīmes\"]}",
      "with open(\"61_save.json\", \"w\", encoding=\"utf-8\") as f:",
      "    json.dump(dati, f, indent=4" + (state.ascii === "ne" ? ", ensure_ascii=False" : "") + ")",
      "",
      "with open(\"61_save.json\", \"r\", encoding=\"utf-8\") as f:",
      "    ielade = json.load(f)",
      "print(ielade[\"punkti\"])",
      "",
      "with open(\"61_rindas.txt\", \"a\", encoding=\"utf-8\") as f:",
      "    for vards in [" + vardi.map(function (v) { return "\"" + v + "\""; }).join(", ") + "]:",
      "        f.write(vards + \"\\n\")",
      "",
      "skaits = 0",
      "with open(\"61_rindas.txt\", \"r\", encoding=\"utf-8\") as f:",
      "    for rinda in f:",
      "        print(" + (state.strip === "ja" ? "rinda.strip()" : "rinda") + ")",
      "        skaits += 1",
      "print(f\"Rindu skaits: {skaits}\")"
    ];
    return lines;
  }

  // json.dump(..., indent=4): ar ensure_ascii=True burti ārpus ASCII kļūst par \uXXXX.
  function jsonText() {
    const escape = function (text) {
      if (state.ascii === "ne") { return text; }
      return text.replace(/[^\x00-\x7f]/g, function (ch) { return "\\u" + ch.charCodeAt(0).toString(16).padStart(4, "0"); });
    };
    return [
      "{",
      "    \"vards\": \"Anna\",",
      "    \"punkti\": 100,",
      "    \"materiali\": [",
      "        \"" + escape("marķieris") + "\",",
      "        \"" + escape("uzlīmes") + "\"",
      "    ]",
      "}"
    ].join("\n");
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
    const dati = state.rezims === "w" ? "" : (files["61_dati.txt"] || "");
    files["61_dati.txt"] = dati + "Pirmā rinda\n";
    if (!Object.prototype.hasOwnProperty.call(files, state.lasa)) {
      const text = lines[5];
      const start = text.indexOf("open(");
      const end = text.indexOf(" as f:");
      addLine([
        "Traceback (most recent call last):",
        "  File \"" + filePath + "\", line 6, in <module>",
        "    " + text,
        "    " + " ".repeat(start) + "^".repeat(end - start),
        "FileNotFoundError: [Errno 2] No such file or directory: '" + state.lasa + "'"
      ].join("\n"), "duel-terminal-pre duel-terminal-error");
      return;
    }
    // print(f.read()): faila saturs beidzas ar \n, un print pieliek vēl vienu, tāpēc beigās ir tukša rinda.
    printed.push(files[state.lasa]);
    files["61_save.json"] = jsonText();
    printed.push("100");
    files["61_rindas.txt"] = (files["61_rindas.txt"] || "") + vardi.join("\n") + "\n";
    const rindas = files["61_rindas.txt"].split("\n").slice(0, -1);
    rindas.forEach(function (rinda) {
      printed.push(state.strip === "ja" ? rinda : rinda + "\n");
    });
    printed.push("Rindu skaits: " + rindas.length);
    addLine(printed.join("\n"), "duel-terminal-pre");
  }

  function names() {
    return ["61.py", "README.md"].concat(Object.keys(files)).sort(function (a, b) {
      return a.toLowerCase() < b.toLowerCase() ? -1 : 1;
    });
  }

  function findFile(arg) {
    const lower = arg.toLowerCase();
    return names().filter(function (name) { return name.toLowerCase() === lower; })[0];
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "");

    if (command === "help") {
      addLine("Izmēģini: python 61.py · type 61_dati.txt · type 61_save.json · dir · del 61_dati.txt · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-V") {
        addLine("Python 3.12.1");
      } else if (arg.toLowerCase() === "61.py") {
        runProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: python 61.py", "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      const name = findFile(arg);
      if (name === "61.py") {
        addLine(code().join("\n"), "duel-terminal-pre");
      } else if (name === "README.md") {
        addLine("# Šajā piemērā rādām tikai 61.py un tā izveidotos failus.", "duel-terminal-note");
      } else if (name) {
        addLine(files[name].replace(/\n$/, ""), "duel-terminal-pre");
      } else {
        addLine("type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else if (command === "dir" || command === "ls") {
      const lines = ["    Directory: " + root, "", "Mode    Name", "----    ----"];
      names().forEach(function (name) { lines.push("-a---   " + name); });
      addLine(lines.join("\n"), "duel-terminal-pre");
    } else if (command === "del" || command === "rm") {
      const name = findFile(arg);
      if (name && name !== "61.py" && name !== "README.md") {
        delete files[name];
        addLine("# " + name + " izdzēsts.", "duel-terminal-note");
      } else if (name) {
        addLine("# Šajā piemērā var dzēst tikai failus, ko izveidoja 61.py.", "duel-terminal-note");
      } else {
        addLine("del : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else {
      addLine("Šis piemērs saprot tikai komandas python, type, dir, del, cls un help.", "duel-terminal-error");
    }
  }

  function submit(text) {
    runCommand(text);
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  p61Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      submit(chip.dataset.p61Command);
    });
  });

  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const parts = button.dataset.p61Set.split("=");
      state[parts[0]] = parts[1];
      setButtons.forEach(function (other) {
        const otherParts = other.dataset.p61Set.split("=");
        if (otherParts[0] === parts[0]) {
          other.setAttribute("aria-pressed", String(otherParts[1] === parts[1]));
        }
      });
      submit("python 61.py");
    });
  });

  runCommand("python 61.py");
}

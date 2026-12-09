"use strict";

// 5.2 piemērs: terminālis ar gatavo uzdevumi/52.py (visi uzdevumi vienā failā).
// Komandas: python, py, type, cls, help.
// Pogas data-p52-set="nosaukums=vērtība" maina failu un palaiž to vēlreiz:
// kā nolasa neesošu atslēgu (["zelts"], .get("zelts") vai .get("zelts", 0))
// un vai profilā ir atslēga "zelts".
const p52Form = document.getElementById("p52-terminal-form");

if (p52Form) {
  const input = document.getElementById("p52-terminal-input");
  const output = document.getElementById("p52-terminal-output");
  const chips = document.querySelectorAll("[data-p52-command]");
  const setButtons = document.querySelectorAll("[data-p52-set]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\uzdevumi\\52.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";

  const state = {
    lasa: "get0",   // iekavas: profils["zelts"]; get: .get("zelts"); get0: .get("zelts", 0)
    zelts: "ne"     // ja: profilā ir "zelts": 25
  };

  const readLines = {
    iekavas: "print(profils[\"zelts\"])",
    get: "print(profils.get(\"zelts\"))",
    get0: "print(profils.get(\"zelts\", 0))"
  };

  // Python vērtības izdruka: virkne pēdiņās, saraksts un vārdnīca kā print() tos rāda.
  function pyRepr(value) {
    if (typeof value === "string") {
      return value.indexOf("'") !== -1 && value.indexOf("\"") === -1 ? "\"" + value + "\"" : "'" + value.replace(/'/g, "\\'") + "'";
    }
    if (Array.isArray(value)) {
      return "[" + value.map(pyRepr).join(", ") + "]";
    }
    if (value && typeof value === "object") {
      return "{" + Object.keys(value).map(function (key) { return pyRepr(key) + ": " + pyRepr(value[key]); }).join(", ") + "}";
    }
    return value === null ? "None" : String(value);
  }

  function code() {
    return [
      "p = {\"hp\": 100, \"punkti\": 0}",
      "print(p[\"hp\"])",
      "p[\"hp\"] = 90",
      "print(p[\"hp\"])",
      "p[\"limenis\"] = 1",
      "print(p)",
      "",
      "profils = {\"vards\": \"Anna\", \"punkti\": 10, \"materiali\": [\"marķieris\"]" + (state.zelts === "ja" ? ", \"zelts\": 25" : "") + "}",
      "profils[\"punkti\"] += 5",
      "profils[\"materiali\"].append(\"uzlīme\")",
      "print(f\"{profils['vards']}: {profils['punkti']} punkti, mantas: {profils['materiali']}\")",
      "print(len(profils[\"materiali\"]))",
      "",
      readLines[state.lasa],
      "if \"zelts\" in profils:",
      "    print(f\"Zelts: {profils['zelts']}\")",
      "else:",
      "    print(\"Zelta vēl nav.\")",
      "",
      "speletaji = {}",
      "speletaji[\"Anna\"] = {\"punkti\": 10}",
      "speletaji[\"Jānis\"] = {\"punkti\": 8}",
      "speletaji[\"Līga\"] = {\"punkti\": 12}",
      "print(speletaji[\"Anna\"][\"punkti\"])",
      "speletaji[\"Jānis\"][\"punkti\"] += 3",
      "print(speletaji)"
    ];
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function runProgram() {
    const printed = [];
    const p = { hp: 100, punkti: 0 };
    printed.push(String(p.hp));
    p.hp = 90;
    printed.push(String(p.hp));
    p.limenis = 1;
    printed.push(pyRepr(p));

    const profils = { vards: "Anna", punkti: 10, materiali: ["marķieris"] };
    if (state.zelts === "ja") { profils.zelts = 25; }
    profils.punkti += 5;
    profils.materiali.push("uzlīme");
    printed.push(profils.vards + ": " + profils.punkti + " punkti, mantas: " + pyRepr(profils.materiali));
    printed.push(String(profils.materiali.length));

    const has = Object.prototype.hasOwnProperty.call(profils, "zelts");
    if (state.lasa === "iekavas" && !has) {
      addLine(printed.join("\n"), "duel-terminal-pre");
      const lines = code();
      const text = readLines.iekavas;
      addLine([
        "Traceback (most recent call last):",
        "  File \"" + filePath + "\", line " + (lines.indexOf(text) + 1) + ", in <module>",
        "    " + text,
        "    " + " ".repeat(6) + "~".repeat(7) + "^".repeat(9),
        "KeyError: 'zelts'"
      ].join("\n"), "duel-terminal-pre duel-terminal-error");
      return;
    }
    printed.push(has ? String(profils.zelts) : state.lasa === "get0" ? "0" : "None");
    printed.push(has ? "Zelts: " + profils.zelts : "Zelta vēl nav.");

    const speletaji = {};
    speletaji["Anna"] = { punkti: 10 };
    speletaji["Jānis"] = { punkti: 8 };
    speletaji["Līga"] = { punkti: 12 };
    printed.push(String(speletaji["Anna"].punkti));
    speletaji["Jānis"].punkti += 3;
    printed.push(pyRepr(speletaji));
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
      addLine("Izmēģini: python uzdevumi/52.py · type uzdevumi/52.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "uzdevumi/52.py") {
        runProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: python uzdevumi/52.py", "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "uzdevumi/52.py") {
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

  p52Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      submit(chip.dataset.p52Command);
    });
  });

  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const parts = button.dataset.p52Set.split("=");
      state[parts[0]] = parts[1];
      setButtons.forEach(function (other) {
        const otherParts = other.dataset.p52Set.split("=");
        if (otherParts[0] === parts[0]) {
          other.setAttribute("aria-pressed", String(otherParts[1] === parts[1]));
        }
      });
      submit("python uzdevumi/52.py");
    });
  });

  runCommand("python uzdevumi/52.py");
}

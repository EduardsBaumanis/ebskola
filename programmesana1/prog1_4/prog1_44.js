"use strict";

// 4.4 piemērs: terminālis ar gatavo uzdevumi/44.py (visi uzdevumi vienā failā).
// Komandas: python, py, type, cls, help.
// Pogas data-p44-set="nosaukums=vērtība" maina failu un palaiž to vēlreiz:
// lokālā mainīgā izdruka ārpus funkcijas (NameError), neesoša atslēga (KeyError)
// un samazinat bez return vai ar return.
const p44Form = document.getElementById("p44-terminal-form");

if (p44Form) {
  const input = document.getElementById("p44-terminal-input");
  const output = document.getElementById("p44-terminal-output");
  const chips = document.querySelectorAll("[data-p44-command]");
  const setButtons = document.querySelectorAll("[data-p44-set]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\uzdevumi\\44.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";

  const state = {
    lokals: "ne",   // ja: ārpus funkcijas ir print(vietejais)
    zelts: "ne",    // ja: ir print(speletajs["zelts"])
    atgriez: "ne"   // ja: samazinat atgriež vērtību un hp = samazinat(hp)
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
    return String(value);
  }

  // Fails sastāv no blokiem: katram ir koda rindas un darbība, kas papildina izvadi.
  // Ja darbība atgriež kļūdu, programma apstājas tieši tajā blokā.
  function blocks() {
    let speletajs = null;
    let hp = null;
    const list = [];

    list.push({
      lines: [
        "klases_punkti = 100",
        "",
        "def parbaudit():",
        "    vietejais = 5",
        "    print(klases_punkti)",
        "",
        "parbaudit()"
      ],
      run: function (printed) { printed.push("100"); }
    });
    if (state.lokals === "ja") {
      list.push({
        lines: ["print(vietejais)"],
        run: function () { return { at: 0, mark: [6, 9, "^"], text: "NameError: name 'vietejais' is not defined" }; }
      });
    }
    list.push({
      lines: [
        "",
        "speletajs = {\"vards\": \"Anna\", \"hp\": 100, \"punkti\": 0}",
        "print(speletajs[\"vards\"])",
        "speletajs[\"hp\"] = 90",
        "speletajs[\"limenis\"] = 1",
        "print(speletajs)"
      ],
      run: function (printed) {
        speletajs = { vards: "Anna", hp: 100, punkti: 0 };
        printed.push(speletajs.vards);
        speletajs.hp = 90;
        speletajs.limenis = 1;
        printed.push(pyRepr(speletajs));
      }
    });
    if (state.zelts === "ja") {
      list.push({
        lines: ["print(speletajs[\"zelts\"])"],
        run: function () { return { at: 0, mark: [6, 9, "~", 9, "^"], text: "KeyError: 'zelts'" }; }
      });
    }
    list.push({
      lines: [
        "",
        "def nonemt_punktus(ieraksts, cik):",
        "    ieraksts[\"hp\"] = ieraksts[\"hp\"] - cik",
        "",
        "nonemt_punktus(speletajs, 30)",
        "print(speletajs)",
        "",
        "def samazinat(skaitlis):",
        state.atgriez === "ja" ? "    return skaitlis - 30" : "    skaitlis = skaitlis - 30",
        "",
        "hp = 100",
        state.atgriez === "ja" ? "hp = samazinat(hp)" : "samazinat(hp)",
        "print(hp)",
        "",
        "speletajs[\"mantas\"] = []",
        "speletajs[\"mantas\"].append(\"zobens\")",
        "speletajs[\"mantas\"].append(\"vairogs\")",
        "speletajs[\"mantas\"].append(\"lāpa\")",
        "print(len(speletajs[\"mantas\"]))",
        "for manta in speletajs[\"mantas\"]:",
        "    print(manta)"
      ],
      run: function (printed) {
        speletajs.hp = speletajs.hp - 30;
        printed.push(pyRepr(speletajs));
        hp = 100;
        if (state.atgriez === "ja") { hp = hp - 30; }
        printed.push(String(hp));
        speletajs.mantas = ["zobens", "vairogs", "lāpa"];
        printed.push(String(speletajs.mantas.length));
        speletajs.mantas.forEach(function (manta) { printed.push(manta); });
      }
    });
    return list;
  }

  function code() {
    return blocks().reduce(function (all, block) { return all.concat(block.lines); }, []);
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function runProgram() {
    const printed = [];
    let lineNumber = 0;
    let error = null;
    blocks().some(function (block) {
      const result = block.run(printed);
      if (result) {
        const text = block.lines[result.at];
        // mark: [sākums, garums, zīme, ...] — pirmā zīmju grupa sākas no sākuma, nākamās turpinās.
        let marks = " ".repeat(result.mark[0]);
        for (let i = 1; i < result.mark.length; i += 2) {
          marks += result.mark[i + 1].repeat(result.mark[i]);
        }
        error = [
          "Traceback (most recent call last):",
          "  File \"" + filePath + "\", line " + (lineNumber + result.at + 1) + ", in <module>",
          "    " + text,
          "    " + marks,
          result.text
        ];
        return true;
      }
      lineNumber += block.lines.length;
      return false;
    });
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
      addLine("Izmēģini: python uzdevumi/44.py · type uzdevumi/44.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "uzdevumi/44.py") {
        runProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: python uzdevumi/44.py", "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "uzdevumi/44.py") {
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

  p44Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      submit(chip.dataset.p44Command);
    });
  });

  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const parts = button.dataset.p44Set.split("=");
      state[parts[0]] = parts[1];
      setButtons.forEach(function (other) {
        const otherParts = other.dataset.p44Set.split("=");
        if (otherParts[0] === parts[0]) {
          other.setAttribute("aria-pressed", String(otherParts[1] === parts[1]));
        }
      });
      submit("python uzdevumi/44.py");
    });
  });

  runCommand("python uzdevumi/44.py");
}

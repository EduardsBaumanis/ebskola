"use strict";

// 6.3 piemērs: fails 63_pasaule.csv (kā VS Code) un gatavais 63.py, kas to notīra un pārvērš vārdnīcā.
// Pogas maina CSV (atstarpes ap id, bojāts id, galvene ID) vai 63.py (try/except) un palaiž to vēlreiz.
// Terminālis saprot: python, py, type, dir, cls, help.
const p63Form = document.getElementById("p63-terminal-form");

if (p63Form) {
  const input = document.getElementById("p63-terminal-input");
  const output = document.getElementById("p63-terminal-output");
  const fileView = document.getElementById("p63-file-output");
  const chips = document.querySelectorAll("[data-p63-command]");
  const setButtons = document.querySelectorAll("[data-p63-set]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\63.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";

  const state = {
    id2: " 2 ",      // 2. lokācijas id CSV failā: "2" vai " 2 "
    id4: "abc",      // 4. lokācijas id: "4", "abc" vai "" (tukšs)
    galvene: "id",   // pirmās kolonnas galvene: "id" vai "ID"
    tryblok: "ja"    // ja: int() ir try/except ValueError blokā
  };

  // Lokācijas: [id, nosaukums, teksts, izvele_a, merkis_a]; id 2. un 4. rindai nāk no state.
  function locations() {
    return [
      ["1", "Krustceles", "Tu stāvi pie upes, un tilts ir sabrucis.", "Peldēt", "2"],
      [state.id2, "Otrs krasts", "Tu esi slapjš, bet tiki pāri.", "Atgriezties", "1"],
      ["3", "Vecais mežs", "Koki aug tik cieši, ka nav redzama debess.", "Atgriezties", "1"],
      [state.id4, "Ala", "Alā ir tumšs un mitrs.", "Iziet ārā", "3"]
    ];
  }

  function csvField(text) {
    return /[",\r\n]/.test(text) ? "\"" + text.replace(/"/g, "\"\"") + "\"" : text;
  }

  function csvLines() {
    return [[state.galvene, "nosaukums", "teksts", "izvele_a", "merkis_a"].join(",")].concat(locations().map(function (row) {
      return row.map(csvField).join(",");
    }));
  }

  function code() {
    const lines = [
      "import csv",
      "",
      "with open('63_pasaule.csv', mode='r', encoding='utf-8') as f:",
      "    rindas = list(csv.DictReader(f))",
      "",
      "for rinda in rindas:",
      "    teksts = rinda['id']",
      "    print(repr(teksts), repr(teksts.strip()))",
      "print(int(\" 2 \"), \" 2 \" == \"2\")",
      "",
      "pasaules_karte = {}",
      "for rinda in rindas:"
    ];
    if (state.tryblok === "ja") {
      lines.push(
        "    try:",
        "        id_skaitlis = int(rinda['id'].strip())",
        "    except ValueError:",
        "        print(f\"Brīdinājums: bojāts id {repr(rinda['id'])}, rindu izlaižu\")",
        "        continue"
      );
    } else {
      lines.push("    id_skaitlis = int(rinda['id'].strip())");
    }
    lines.push(
      "    print(id_skaitlis, type(id_skaitlis))",
      "    pasaules_karte[id_skaitlis] = rinda",
      "",
      "print(pasaules_karte[2]['teksts'])",
      "print(len(pasaules_karte))",
      "",
      "parbaudes = 0",
      "for rinda in rindas:",
      "    parbaudes += 1",
      "    if rinda['id'].strip() == \"3\":",
      "        print(f\"Sarakstā atradu pēc {parbaudes} pārbaudēm: {rinda['nosaukums']}\")",
      "        break",
      "istaba = pasaules_karte[3]",
      "print(f\"Vārdnīcā uzreiz: {istaba['nosaukums']}\")"
    );
    return lines;
  }

  function pyRepr(text) {
    if (text.indexOf("'") !== -1 && text.indexOf("\"") === -1) { return "\"" + text + "\""; }
    return "'" + text.replace(/'/g, "\\'") + "'";
  }

  // Tāpat kā Python int(): vesels skaitlis ar zīmi, drīkst būt atstarpes malās un _ starp cipariem.
  function pyInt(text) {
    const t = text.trim();
    return /^[+-]?\d+(_\d+)*$/.test(t) ? Number(t.replace(/_/g, "")) : null;
  }

  function addLine(target, text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    target.appendChild(line);
  }

  function showFile() {
    fileView.textContent = "";
    addLine(fileView, "63_pasaule.csv", "duel-terminal-note");
    addLine(fileView, csvLines().map(function (line, index) { return (index + 1) + "  " + line; }).join("\n"), "duel-terminal-pre");
  }

  function runProgram() {
    const lines = code();
    const printed = [];
    let error = null;

    function fail(text, marks, message) {
      error = [
        "Traceback (most recent call last):",
        "  File \"" + filePath + "\", line " + (lines.indexOf(text) + 1) + ", in <module>",
        "    " + text.trim(),
        "    " + marks,
        message
      ];
    }

    const rows = locations();
    if (state.galvene !== "id") {
      fail("    teksts = rinda['id']", " ".repeat(9) + "~".repeat(5) + "^".repeat(6), "KeyError: 'id'");
    } else {
      rows.forEach(function (row) { printed.push(pyRepr(row[0]) + " " + pyRepr(row[0].trim())); });
      printed.push("2 False");
      const karte = {};
      rows.some(function (row) {
        const id = pyInt(row[0]);
        if (id === null) {
          if (state.tryblok === "ja") {
            printed.push("Brīdinājums: bojāts id " + pyRepr(row[0]) + ", rindu izlaižu");
            return false;
          }
          const text = "    id_skaitlis = int(rinda['id'].strip())";
          fail(text, " ".repeat(14) + "^".repeat(24), "ValueError: invalid literal for int() with base 10: " + pyRepr(row[0].trim()));
          return true;
        }
        printed.push(id + " <class 'int'>");
        karte[id] = row;
        return false;
      });
      if (!error) {
        printed.push(karte[2][2], String(Object.keys(karte).length));
        let parbaudes = 0;
        rows.some(function (row) {
          parbaudes += 1;
          if (row[0].trim() === "3") {
            printed.push("Sarakstā atradu pēc " + parbaudes + " pārbaudēm: " + row[1]);
            return true;
          }
          return false;
        });
        printed.push("Vārdnīcā uzreiz: " + karte[3][1]);
      }
    }
    if (printed.length) { addLine(output, printed.join("\n"), "duel-terminal-pre"); }
    if (error) { addLine(output, error.join("\n"), "duel-terminal-pre duel-terminal-error"); }
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(output, shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "").toLowerCase();

    if (command === "help") {
      addLine(output, "Izmēģini: python 63.py · type 63.py · type 63_pasaule.csv · dir · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine(output, "Python 3.12.1");
      } else if (arg === "63.py") {
        runProgram();
      } else if (!arg) {
        addLine(output, "Piemērā palaid failu: python 63.py", "duel-terminal-note");
      } else {
        addLine(output, "C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "63.py") {
        addLine(output, code().join("\n"), "duel-terminal-pre");
      } else if (arg === "63_pasaule.csv") {
        addLine(output, csvLines().join("\n"), "duel-terminal-pre");
      } else {
        addLine(output, "type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else if (command === "dir" || command === "ls") {
      const names = ["61.py", "62.py", "62_pasaule.csv", "63.py", "63_pasaule.csv", "README.md"];
      addLine(output, ["    Directory: " + root, "", "Mode    Name", "----    ----"].concat(names.map(function (name) { return "-a---   " + name; })).join("\n"), "duel-terminal-pre");
    } else {
      addLine(output, "Šis piemērs saprot tikai komandas python, type, dir, cls un help.", "duel-terminal-error");
    }
  }

  function submit(text) {
    runCommand(text);
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  p63Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () { submit(chip.dataset.p63Command); });
  });

  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const at = button.dataset.p63Set.indexOf("=");
      const key = button.dataset.p63Set.slice(0, at);
      state[key] = button.dataset.p63Set.slice(at + 1);
      setButtons.forEach(function (other) {
        const otherKey = other.dataset.p63Set.slice(0, other.dataset.p63Set.indexOf("="));
        if (otherKey === key) { other.setAttribute("aria-pressed", String(other === button)); }
      });
      showFile();
      submit("python 63.py");
    });
  });

  showFile();
  runCommand("python 63.py");
}

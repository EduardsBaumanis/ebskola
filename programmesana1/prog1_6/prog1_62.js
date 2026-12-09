"use strict";

// 6.2 piemērs: stāsta tabula izklājlapā, tās CSV eksports un 62.py, kas to nolasa ar csv.DictReader.
// Šūnas var labot; Python redz izmaiņas tikai pēc "Lejupielādēt CSV" (tāpat kā īstenībā).
// Terminālis saprot: python, py, type, dir, cls, help.
const p62Form = document.getElementById("p62-terminal-form");

if (p62Form) {
  const input = document.getElementById("p62-terminal-input");
  const output = document.getElementById("p62-terminal-output");
  const grid = document.getElementById("p62-sheet-grid");
  const chips = document.querySelectorAll("[data-p62-command]");
  const setButtons = document.querySelectorAll("[data-p62-set]");
  const exportButtons = document.querySelectorAll("[data-p62-export]");
  const sheetButtons = document.querySelectorAll("[data-p62-sheet]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const letters = "ABCDEFG";

  const allHeaders = ["id", "nosaukums", "teksts", "izvele_a", "merkis_a", "izvele_b", "merkis_b"];
  const startRows = [
    ["1", "Krustceles", "Tu stāvi pie upes, un tilts ir sabrucis.", "Peldēt", "2", "Iet gar krastu", "3"],
    ["2", "Otrs krasts", "Tu esi slapjš, bet tiki pāri.", "Atgriezties", "1", "Iet mežā", "3"],
    ["3", "Vecais mežs", "Koki aug tik cieši, ka nav redzama debess.", "Atgriezties", "1", "Peldēt pāri upei", "2"]
  ];

  const state = {
    b: "ja",          // ja: tabulā un kodā ir izvele_b un merkis_b
    cikls: "saraksts" // saraksts: rindas = list(csv.DictReader(f)); lasitajs: bez list
  };
  let rows = startRows.map(function (row) { return row.slice(); });
  let csvFile = "";     // pēdējais eksportētais 62_pasaule.csv (teksts)

  function headers() {
    return state.b === "ja" ? allHeaders : allHeaders.slice(0, 5);
  }

  // ---------- Izklājlapa ----------

  function el(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) { node.textContent = text; }
    return node;
  }

  function showSheet() {
    const count = headers().length;
    grid.textContent = "";
    const table = el("table");
    const head = el("thead");
    const headRow = el("tr");
    headRow.appendChild(el("th", ""));
    for (let c = 0; c < count; c += 1) { headRow.appendChild(el("th", letters[c])); }
    head.appendChild(headRow);
    table.appendChild(head);
    const body = el("tbody");
    const titleRow = el("tr");
    titleRow.className = "sheet-head";
    titleRow.appendChild(el("th", "1"));
    headers().forEach(function (name) { titleRow.appendChild(el("td", name)); });
    body.appendChild(titleRow);
    rows.forEach(function (row, r) {
      const tr = el("tr");
      tr.appendChild(el("th", String(r + 2)));
      for (let c = 0; c < count; c += 1) {
        const td = el("td");
        const cell = el("input");
        cell.type = "text";
        cell.value = row[c];
        cell.maxLength = 60;
        if (allHeaders[c] === "teksts") { cell.className = "sheet-wide"; }
        cell.setAttribute("aria-label", letters[c] + (r + 2) + " (" + allHeaders[c] + ")");
        cell.addEventListener("input", function () { rows[r][c] = cell.value; });
        td.appendChild(cell);
        tr.appendChild(td);
      }
      body.appendChild(tr);
    });
    table.appendChild(body);
    grid.appendChild(table);
  }

  // CSV kā izklājlapas eksportā: komati atdala, lauku ar komatu vai pēdiņām liek pēdiņās, rindas beidzas ar \r\n.
  function csvField(text) {
    return /[",\r\n]/.test(text) ? "\"" + text.replace(/"/g, "\"\"") + "\"" : text;
  }

  function exportCsv() {
    const count = headers().length;
    const lines = [headers().map(csvField).join(",")];
    rows.forEach(function (row) { lines.push(row.slice(0, count).map(csvField).join(",")); });
    csvFile = lines.join("\r\n");
  }

  // ---------- 62.py ----------

  function code() {
    const b = state.b === "ja";
    const body = [
      "for rinda in rindas:",
      "    print(rinda)",
      "",
      "for rinda in rindas:",
      b ? "    print(f\"{rinda['id']}. {rinda['nosaukums']}: {rinda['izvele_a']} -> {rinda['merkis_a']}, {rinda['izvele_b']} -> {rinda['merkis_b']}\")"
        : "    print(f\"{rinda['id']}. {rinda['nosaukums']}: {rinda['izvele_a']} -> {rinda['merkis_a']}\")",
      "",
      "visi_id = []",
      "for rinda in rindas:",
      "    visi_id.append(rinda['id'])",
      "",
      "kludas = 0",
      "for rinda in rindas:",
      "    if rinda['merkis_a'] not in visi_id:",
      "        print(f\"Brīdinājums: {rinda['id']}. lokācijas izvēle A ved uz neesošu id {rinda['merkis_a']}\")",
      "        kludas += 1"
    ];
    if (b) {
      body.push(
        "    if rinda['merkis_b'] not in visi_id:",
        "        print(f\"Brīdinājums: {rinda['id']}. lokācijas izvēle B ved uz neesošu id {rinda['merkis_b']}\")",
        "        kludas += 1"
      );
    }
    body.push("if kludas == 0:", "    print(\"Visas saites ved uz esošām lokācijām.\")");
    const lines = ["import csv", "", "with open('62_pasaule.csv', mode='r', encoding='utf-8') as f:"];
    if (state.cikls === "saraksts") {
      lines.push("    rindas = list(csv.DictReader(f))", "");
      return lines.concat(body);
    }
    // Kļūdainā versija: DictReader bez list, tāpēc visi cikli ir with blokā, un tikai pirmais kaut ko atrod.
    lines.push("    rindas = csv.DictReader(f)", "");
    return lines.concat(body.map(function (line) { return line ? "    " + line : line; }));
  }

  // Python csv modulis: nolasa eksportēto tekstu atpakaļ par rindām (pēdiņās drīkst būt komati un "").
  function parseCsv(text) {
    const records = [];
    let field = "";
    let record = [];
    let quoted = false;
    for (let i = 0; i < text.length; i += 1) {
      const ch = text[i];
      if (quoted) {
        if (ch === "\"" && text[i + 1] === "\"") { field += "\""; i += 1; }
        else if (ch === "\"") { quoted = false; }
        else { field += ch; }
      } else if (ch === "\"") {
        quoted = true;
      } else if (ch === ",") {
        record.push(field); field = "";
      } else if (ch === "\r") {
        // \r\n rindas beigas: \r izlaiž
      } else if (ch === "\n") {
        record.push(field); records.push(record); record = []; field = "";
      } else {
        field += ch;
      }
    }
    record.push(field);
    records.push(record);
    return records;
  }

  function pyRepr(text) {
    const escaped = text.replace(/\\/g, "\\\\");
    if (text.indexOf("'") !== -1 && text.indexOf("\"") === -1) { return "\"" + escaped + "\""; }
    return "'" + escaped.replace(/'/g, "\\'") + "'";
  }

  function addLine(text, className) {
    const line = el("p", text);
    line.className = className || "duel-terminal-line";
    output.appendChild(line);
  }

  function runProgram() {
    const records = parseCsv(csvFile);
    const keys = records[0];
    const data = records.slice(1).map(function (record) {
      const row = {};
      keys.forEach(function (key, i) { row[key] = record[i]; });
      return row;
    });
    const printed = data.map(function (row) {
      return "{" + keys.map(function (key) { return pyRepr(key) + ": " + pyRepr(row[key]); }).join(", ") + "}";
    });
    if (state.cikls === "saraksts") {
      const b = state.b === "ja";
      data.forEach(function (row) {
        printed.push(row.id + ". " + row.nosaukums + ": " + row.izvele_a + " -> " + row.merkis_a + (b ? ", " + row.izvele_b + " -> " + row.merkis_b : ""));
      });
      const ids = data.map(function (row) { return row.id; });
      let kludas = 0;
      data.forEach(function (row) {
        if (ids.indexOf(row.merkis_a) === -1) {
          printed.push("Brīdinājums: " + row.id + ". lokācijas izvēle A ved uz neesošu id " + row.merkis_a);
          kludas += 1;
        }
        if (b && ids.indexOf(row.merkis_b) === -1) {
          printed.push("Brīdinājums: " + row.id + ". lokācijas izvēle B ved uz neesošu id " + row.merkis_b);
          kludas += 1;
        }
      });
      if (kludas === 0) { printed.push("Visas saites ved uz esošām lokācijām."); }
    } else {
      printed.push("Visas saites ved uz esošām lokācijām.");
    }
    addLine(printed.join("\n"), "duel-terminal-pre");
    if (state.cikls === "lasitajs") {
      addLine("# DictReader izstaigāja failu tikai pirmajā ciklā. Pārējie cikli neizpildījās ne reizi, tāpēc pārbaude neko neatrada.", "duel-terminal-note");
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
      addLine("Izmēģini: python 62.py · type 62.py · type 62_pasaule.csv · dir · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "62.py") {
        runProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: python 62.py", "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "62.py") {
        addLine(code().join("\n"), "duel-terminal-pre");
      } else if (arg === "62_pasaule.csv") {
        addLine(csvFile.split("\r\n").join("\n"), "duel-terminal-pre");
      } else {
        addLine("type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else if (command === "dir" || command === "ls") {
      const names = ["61.py", "62.py", "62_pasaule.csv", "README.md"];
      addLine(["    Directory: " + root, "", "Mode    Name", "----    ----"].concat(names.map(function (name) { return "-a---   " + name; })).join("\n"), "duel-terminal-pre");
    } else {
      addLine("Šis piemērs saprot tikai komandas python, type, dir, cls un help.", "duel-terminal-error");
    }
  }

  function submit(text) {
    runCommand(text);
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  p62Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () { submit(chip.dataset.p62Command); });
  });

  function exportAndRun() {
    exportCsv();
    addLine("# Lejupielādēts 62_pasaule.csv un ielikts projekta mapē.", "duel-terminal-note");
    submit("python 62.py");
  }

  exportButtons.forEach(function (button) {
    button.addEventListener("click", exportAndRun);
  });

  // Ātrās tabulas darbības: ierakstīt kļūdu 99 vai atjaunot sākuma tabulu (bez eksporta).
  sheetButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      if (button.dataset.p62Sheet === "99") {
        rows[0][4] = "99";
      } else {
        rows = startRows.map(function (row) { return row.slice(); });
      }
      showSheet();
      addLine("# Tabula izmainīta. Python to redzēs tikai pēc \"Lejupielādēt CSV\".", "duel-terminal-note");
      output.scrollTop = output.scrollHeight;
    });
  });

  // Kolonnu vai koda maiņa: tabulu pārzīmē, CSV eksportē no jauna un palaiž 62.py.
  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const parts = button.dataset.p62Set.split("=");
      state[parts[0]] = parts[1];
      setButtons.forEach(function (other) {
        const otherParts = other.dataset.p62Set.split("=");
        if (otherParts[0] === parts[0]) {
          other.setAttribute("aria-pressed", String(otherParts[1] === parts[1]));
        }
      });
      if (parts[0] === "b") {
        showSheet();
        exportAndRun();
      } else {
        submit("python 62.py");
      }
    });
  });

  showSheet();
  exportCsv();
  runCommand("python 62.py");
}

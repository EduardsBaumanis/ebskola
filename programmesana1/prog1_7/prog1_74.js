"use strict";

// 7.4 piemērs: GitHub Projects dēlis "Tēma 7", fails termini_74.csv, gatavais kalendars_74.py,
// kas izveido termini_74.ics, un Google kalendāra imports, kas notikumus atpazīst pēc UID.
// "Šodien" ir izvēlams datums, lai stundas datumi nekļūtu pagājuši.
// Terminālis saprot: python, py, type, dir, cls, help.
const p74Form = document.getElementById("p74-terminal-form");

if (p74Form) {
  const input = document.getElementById("p74-terminal-input");
  const output = document.getElementById("p74-terminal-output");
  const fileView = document.getElementById("p74-file-output");
  const board = document.getElementById("p74-board");
  const calendar = document.getElementById("p74-calendar");
  const chips = document.querySelectorAll("[data-p74-command]");
  const setButtons = document.querySelectorAll("[data-p74-set]");
  const calendarButtons = document.querySelectorAll("[data-p74-calendar]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\tema07\\kalendars_74.py";
  const libPath = "C:\\...\\Lib\\_strptime.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const runHint = "python tema07/kalendars_74.py";
  const DIENAS = ["svētdiena", "pirmdiena", "otrdiena", "trešdiena", "ceturtdiena", "piektdiena", "sestdiena"];

  const state = {
    sodien: "2026-11-23",
    datums76: "2026-12-07",
    kontroldarbs: "ja",  // rinda 15.12.2026,Kontroldarbs
    vecs: "ja",          // rinda 2026-09-01,Vecs termiņš
    tryblok: "ja",       // try/except ValueError
    pagajis: "ja",       // if datums < date.today()
    dienas: "ne"         // papildu uzdevums: pēc N dienām
  };
  let ics = null;          // termini_74.ics saturs (rindu saraksts) vai null, ja faila vēl nav
  let events = {};         // Google kalendārs: UID → [datums, virsraksts]
  const cards = [["7.4 Kalendāra programma", 1], ["7.5 Apps Script apkopojums", 0], ["7.6 Pasākuma plānotājs", 0]];
  const COLUMNS = ["Todo", "In Progress", "Done"];

  function csvRows() {
    const rows = [["2026-11-26", "7.4 Kalendāra programma"], ["2026-12-01", "7.5 Apps Script apkopojums"], [state.datums76, "7.6 Pasākuma plānotājs"]];
    if (state.kontroldarbs === "ja") { rows.push(["15.12.2026", "Kontroldarbs"]); }
    if (state.vecs === "ja") { rows.push(["2026-09-01", "Vecs termiņš"]); }
    return rows;
  }

  function csvLines() {
    return ["datums,uzdevums"].concat(csvRows().map(function (row) { return row.join(","); }));
  }

  function code() {
    const lines = [
      "import csv",
      "from datetime import date, datetime",
      "from pathlib import Path",
      "",
      "MAPE = Path(__file__).parent",
      "CSV_FAILS = MAPE / \"termini_74.csv\"",
      "ICS_FAILS = MAPE / \"termini_74.ics\"",
      "SODIEN = date.today().strftime(\"%Y%m%d\")",
      "",
      "",
      "def nolasit_terminus():",
      "    termini = []",
      "    with open(CSV_FAILS, encoding=\"utf-8\") as f:",
      "        for nr, rinda in enumerate(csv.DictReader(f), start=2):"
    ];
    if (state.tryblok === "ja") {
      lines.push(
        "            try:",
        "                datums = datetime.strptime(rinda[\"datums\"], \"%Y-%m-%d\").date()",
        "            except ValueError:",
        "                print(f\"Izlaižu {nr}. rindu: {rinda['datums']} nav formātā GGGG-MM-DD\")",
        "                continue"
      );
    } else {
      lines.push("            datums = datetime.strptime(rinda[\"datums\"], \"%Y-%m-%d\").date()");
    }
    if (state.pagajis === "ja") {
      lines.push(
        "            if datums < date.today():",
        "                print(f\"Izlaižu {nr}. rindu: {datums} jau ir pagājis\")",
        "                continue"
      );
    }
    lines.push(
      "            termini.append((nr, datums, rinda[\"uzdevums\"]))",
      "    return termini",
      "",
      "",
      "def notikums(nr, datums, teksts):",
      "    diena = datums.strftime(\"%Y%m%d\")",
      "    return [",
      "        \"BEGIN:VEVENT\",",
      "        f\"UID:termins-{nr}-{diena}@kalendars74\",",
      "        f\"DTSTAMP:{SODIEN}T000000Z\",",
      "        f\"DTSTART;VALUE=DATE:{diena}\",",
      "        f\"SUMMARY:{teksts}\",",
      "        \"END:VEVENT\",",
      "    ]",
      "",
      "",
      "def main():",
      "    rindas = [\"BEGIN:VCALENDAR\", \"VERSION:2.0\", \"PRODID:-//ebSkola//kalendars_74//LV\"]",
      "    termini = nolasit_terminus()",
      "    for nr, datums, teksts in termini:"
    );
    if (state.dienas === "ja") {
      lines.push(
        "        dienas = (datums - date.today()).days",
        "        print(f\"{datums}  pēc {dienas} dienām  {teksts}\")"
      );
    } else {
      lines.push("        print(datums, teksts)");
    }
    lines.push(
      "        rindas += notikums(nr, datums, teksts)",
      "    rindas.append(\"END:VCALENDAR\")",
      "    # .ics failā katra rinda beidzas ar \\r\\n, tā prasa standarts",
      "    with open(ICS_FAILS, \"w\", encoding=\"utf-8\", newline=\"\\r\\n\") as f:",
      "        f.write(\"\\n\".join(rindas) + \"\\n\")",
      "    print(f\"Ierakstīju {len(termini)} notikumus failā {ICS_FAILS.name}\")",
      "",
      "",
      "main()"
    );
    return lines;
  }

  // datetime.strptime(teksts, "%Y-%m-%d"): tieši 4 cipari, 1–2 cipari mēnesim un dienai, īsts datums.
  function parseDate(text) {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text);
    if (!m) { return null; }
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    const days = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    if (mo < 1 || mo > 12 || d < 1 || d > days) { return null; }
    return y + "-" + String(mo).padStart(2, "0") + "-" + String(d).padStart(2, "0");
  }

  function dayNumber(iso) {
    const p = iso.split("-").map(Number);
    return Date.UTC(p[0], p[1] - 1, p[2]) / 86400000;
  }

  function addLine(target, text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    target.appendChild(line);
  }

  function runProgram() {
    const lines = code();
    const printed = [];
    const termini = [];
    let error = null;
    csvRows().some(function (row, index) {
      const nr = index + 2;
      const datums = parseDate(row[0]);
      if (datums === null) {
        if (state.tryblok === "ja") {
          printed.push("Izlaižu " + nr + ". rindu: " + row[0] + " nav formātā GGGG-MM-DD");
          return false;
        }
        const at = function (text) { return lines.indexOf(text) + 1; };
        const call = "datums = datetime.strptime(rinda[\"datums\"], \"%Y-%m-%d\").date()";
        error = [
          "Traceback (most recent call last):",
          "  File \"" + filePath + "\", line " + at("main()") + ", in <module>",
          "    main()",
          "  File \"" + filePath + "\", line " + at("    termini = nolasit_terminus()") + ", in main",
          "    termini = nolasit_terminus()",
          "              " + "^".repeat(18),
          "  File \"" + filePath + "\", line " + at("            " + call) + ", in nolasit_terminus",
          "    " + call,
          "    " + " ".repeat(9) + "^".repeat(call.indexOf(".date()") - 9),
          "  File \"" + libPath + "\", line 567, in _strptime_datetime",
          "    tt, fraction, gmtoff_fraction = _strptime(data_string, format)",
          "                                    " + "^".repeat(30),
          "  File \"" + libPath + "\", line 349, in _strptime",
          "    raise ValueError(\"time data %r does not match format %r\" %",
          "ValueError: time data '" + row[0] + "' does not match format '%Y-%m-%d'"
        ];
        return true;
      }
      if (state.pagajis === "ja" && dayNumber(datums) < dayNumber(state.sodien)) {
        printed.push("Izlaižu " + nr + ". rindu: " + datums + " jau ir pagājis");
        return false;
      }
      termini.push([nr, datums, row[1]]);
      return false;
    });
    if (error) {
      if (printed.length) { addLine(output, printed.join("\n"), "duel-terminal-pre"); }
      addLine(output, error.join("\n"), "duel-terminal-pre duel-terminal-error");
      return;
    }
    const rindas = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ebSkola//kalendars_74//LV"];
    const stamp = state.sodien.split("-").join("");
    termini.forEach(function (item) {
      const diena = item[1].split("-").join("");
      if (state.dienas === "ja") {
        printed.push(item[1] + "  pēc " + (dayNumber(item[1]) - dayNumber(state.sodien)) + " dienām  " + item[2]);
      } else {
        printed.push(item[1] + " " + item[2]);
      }
      rindas.push("BEGIN:VEVENT", "UID:termins-" + item[0] + "-" + diena + "@kalendars74", "DTSTAMP:" + stamp + "T000000Z",
        "DTSTART;VALUE=DATE:" + diena, "SUMMARY:" + item[2], "END:VEVENT");
    });
    rindas.push("END:VCALENDAR");
    ics = rindas;
    printed.push("Ierakstīju " + termini.length + " notikumus failā termini_74.ics");
    addLine(output, printed.join("\n"), "duel-terminal-pre");
  }

  function showFile() {
    fileView.textContent = "";
    addLine(fileView, "tema07/termini_74.csv", "duel-terminal-note");
    addLine(fileView, csvLines().map(function (line, index) { return (index + 1) + "  " + line; }).join("\n"), "duel-terminal-pre");
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(output, shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "").toLowerCase();

    if (command === "help") {
      addLine(output, "Izmēģini: " + runHint + " · type tema07/termini_74.ics · type tema07/termini_74.csv · type tema07/kalendars_74.py · dir tema07 · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine(output, "Python 3.12.1");
      } else if (arg === "tema07/kalendars_74.py") {
        runProgram();
      } else if (!arg) {
        addLine(output, "Piemērā palaid failu: " + runHint, "duel-terminal-note");
      } else {
        addLine(output, "C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "tema07/kalendars_74.py") {
        addLine(output, code().join("\n"), "duel-terminal-pre");
      } else if (arg === "tema07/termini_74.csv") {
        addLine(output, csvLines().join("\n"), "duel-terminal-pre");
      } else if (arg === "tema07/termini_74.ics" && ics !== null) {
        addLine(output, ics.join("\n"), "duel-terminal-pre");
      } else {
        addLine(output, "type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else if (command === "dir" || command === "ls") {
      if (arg === "tema07") {
        const names = ["kalendars_74.py", "kartot_71.py", "projekta_apraksts_73.docx", "projekta_apraksts_73.pdf", "termini_74.csv"].concat(ics !== null ? ["termini_74.ics"] : []);
        addLine(output, ["    Directory: " + root + "\\tema07", "", "Mode    Name", "----    ----", "d----   prakse_71"].concat(names.map(function (name) { return "-a---   " + name; })).join("\n"), "duel-terminal-pre");
      } else {
        addLine(output, "# Piemērā apskati mapi: dir tema07", "duel-terminal-note");
      }
    } else {
      addLine(output, "Šis piemērs saprot tikai komandas python, type, dir, cls un help.", "duel-terminal-error");
    }
  }

  function submit(text) {
    runCommand(text);
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  function showBoard() {
    board.textContent = "";
    COLUMNS.forEach(function (title, column) {
      const col = document.createElement("div");
      col.className = "kanban-col";
      addLine(col, title + " " + cards.filter(function (card) { return card[1] === column; }).length, "kanban-title");
      cards.forEach(function (card) {
        if (card[1] !== column) { return; }
        const item = document.createElement("div");
        item.className = "kanban-card";
        addLine(item, card[0], "kanban-card-title");
        const moves = document.createElement("div");
        moves.className = "kanban-moves";
        [[-1, "◀"], [1, "▶"]].forEach(function (move) {
          const target = column + move[0];
          if (target < 0 || target >= COLUMNS.length) { return; }
          const button = document.createElement("button");
          button.type = "button";
          button.textContent = move[1] + " " + COLUMNS[target];
          button.setAttribute("aria-label", "Pārvietot " + card[0] + " uz " + COLUMNS[target]);
          button.addEventListener("click", function () {
            card[1] = target;
            showBoard();
          });
          moves.appendChild(button);
        });
        item.appendChild(moves);
        col.appendChild(item);
      });
      board.appendChild(col);
    });
  }

  function showCalendar(message, className) {
    calendar.textContent = "";
    if (message) { addLine(calendar, message, className || "duel-terminal-result"); }
    const list = Object.keys(events).map(function (uid) { return events[uid]; }).sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; });
    if (!list.length) {
      addLine(calendar, "# Kalendārā vēl nav šo notikumu. Nospied Import.", "duel-terminal-note");
      return;
    }
    const counts = {};
    list.forEach(function (event) { counts[event[0]] = (counts[event[0]] || 0) + 1; });
    addLine(calendar, list.map(function (event) {
      const day = new Date(dayNumber(event[0]) * 86400000).getUTCDay();
      return event[0] + " (" + DIENAS[day] + ") · visa diena · " + event[1] + (counts[event[0]] > 1 ? "   ← " + counts[event[0]] + " notikumi šajā dienā" : "");
    }).join("\n"), "duel-terminal-pre");
    const old = list.filter(function (event) { return event[1] === "7.6 Pasākuma plānotājs"; });
    if (old.length > 1) { addLine(calendar, "# 7.6 ir divreiz: datums mainījās, tāpēc mainījās UID, un Google to uzskata par jaunu notikumu.", "duel-terminal-note"); }
  }

  function importIcs() {
    if (ics === null) {
      showCalendar("Fails termini_74.ics vēl nav izveidots. Palaid programmu.", "duel-terminal-error");
      return;
    }
    let count = 0;
    for (let i = 0; i < ics.length; i += 1) {
      if (ics[i] !== "BEGIN:VEVENT") { continue; }
      const uid = ics[i + 1].slice(4);
      const day = ics[i + 3].slice("DTSTART;VALUE=DATE:".length);
      events[uid] = [day.slice(0, 4) + "-" + day.slice(4, 6) + "-" + day.slice(6), ics[i + 4].slice(8)];
      count += 1;
    }
    showCalendar("Imported " + count + " out of " + count + " events.");
  }

  p74Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () { submit(chip.dataset.p74Command); });
  });

  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const at = button.dataset.p74Set.indexOf("=");
      const key = button.dataset.p74Set.slice(0, at);
      state[key] = button.dataset.p74Set.slice(at + 1);
      setButtons.forEach(function (other) {
        if (other.dataset.p74Set.slice(0, other.dataset.p74Set.indexOf("=")) === key) {
          other.setAttribute("aria-pressed", String(other === button));
        }
      });
      if (key === "sodien") { addLine(output, "# Šodien ir " + state.sodien + " (" + DIENAS[new Date(dayNumber(state.sodien) * 86400000).getUTCDay()] + ").", "duel-terminal-note"); }
      showFile();
      submit(runHint);
    });
  });

  calendarButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      if (button.dataset.p74Calendar === "import") {
        importIcs();
      } else {
        events = {};
        showCalendar("Visi importētie notikumi izdzēsti.", "duel-terminal-note");
      }
    });
  });

  showBoard();
  showFile();
  showCalendar();
  runCommand(runHint);
}

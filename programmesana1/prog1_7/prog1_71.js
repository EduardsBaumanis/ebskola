"use strict";

// 7.1 piemērs: README.md analīzes tabula (Markdown priekšskatījums) un gatavais tema07/kartot_71.py,
// kas kārto mapi tema07/prakse_71. Mape saglabājas starp palaišanām. Koda pogas maina kartot_71.py,
// failu pogas dara to, ko VS Code kreisajā pusē (New File, Delete); palaiž tikai komanda python.
// Terminālis saprot: python, py, type, dir, cls, help.
const p71Form = document.getElementById("p71-terminal-form");

if (p71Form) {
  const input = document.getElementById("p71-terminal-input");
  const output = document.getElementById("p71-terminal-output");
  const tree = document.getElementById("p71-tree-output");
  const preview = document.getElementById("p71-preview");
  const chips = document.querySelectorAll("[data-p71-command]");
  const setButtons = document.querySelectorAll("[data-p71-set]");
  const fsButtons = document.querySelectorAll("[data-p71-fs]");
  const viewButtons = document.querySelectorAll("[data-p71-view]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const runHint = "python tema07/kartot_71.py";

  const readme = [
    "### 7.1 Ko var automatizēt?",
    "",
    "- **Process:** telefona foto sakārtošana pēc ekskursijas",
    "- **Ievade:** 120 foto telefonā",
    "- **Izvade:** foto datorā mapēs pa dienām",
    "",
    "| Nr. | Solis | A/D/N | Kāpēc |",
    "|---|---|---|---|",
    "| 1 | Pieslēdz telefonu datoram | N | Jāizdara ar rokām |",
    "| 2 | Nokopē visus foto datorā | A | Vienmēr visi faili no vienas mapes |",
    "| 3 | Saliek foto mapēs pēc uzņemšanas dienas | A | Datums jau ir saglabāts failā |",
    "| 4 | Izdzēš izplūdušos foto | D | Programma var atrast tumšos, bet izlemj cilvēks |",
    "| 5 | Izvēlas labākos foto klases grupai | N | Jāspriež, kuri foto ir labi |",
    "",
    "Programma varētu manā vietā izdarīt soli Nr. 3, jo tas atkārtojas katram foto pēc viena noteikuma.",
    "",
    "Programmu, kas pārvieto failus, vispirms palaiž ar TIKAI_PARADIT = True, jo tā var redzēt, ko tā darīs, pirms kaut kas tiek pārvietots.",
    "",
    "Bez pārbaudes exists() mana programma pārrakstītu veco failu ar tādu pašu nosaukumu un neko nepateiktu."
  ];

  const startFiles = ["foto1.jpg", "foto2.JPG", "referats.docx", "dziesma.mp3", "piezimes.txt"];
  const grupas = { jpg: "atteli", png: "atteli", docx: "dokumenti", txt: "dokumenti", mp3: "muzika" };
  const newFiles = { "LASI_MANI": "", "piezimes.txt": "Jaunās piezīmes", "plakats.png": "" };

  const state = {
    paradit: "False",  // TIKAI_PARADIT
    beztipa: "ja",     // ja: if pap == "": pap = "bez_tipa"
    exists: "ja",      // ja: izlaiž failu, ja mērķa mapē jau ir tāds
    grupas: "ne"       // ja: papildu uzdevuma GRUPAS vārdnīca
  };
  // Mape tema07/prakse_71: null, ja tās nav; citādi objekts, kur teksts ir fails, bet objekts ir mape.
  let prakse = null;
  let view = "preview";

  function code() {
    const lines = [
      "from pathlib import Path",
      "import shutil",
      "",
      "# Prakses mape atrodas blakus šim failam: tema07/prakse_71",
      "MAPE = Path(__file__).parent / \"prakse_71\"",
      "TIKAI_PARADIT = " + (state.paradit === "True" ? "True " : "False") + "   # True = tikai parāda, False = tiešām pārvieto"
    ];
    if (state.grupas === "ja") {
      lines.push(
        "GRUPAS = {",
        "    \"jpg\": \"atteli\",",
        "    \"png\": \"atteli\",",
        "    \"docx\": \"dokumenti\",",
        "    \"txt\": \"dokumenti\",",
        "    \"mp3\": \"muzika\",",
        "}"
      );
    }
    lines.push(
      "",
      "",
      "def izveido_prakses_failus():",
      "    MAPE.mkdir()",
      "    for nosaukums in [\"foto1.jpg\", \"foto2.JPG\", \"referats.docx\", \"dziesma.mp3\", \"piezimes.txt\"]:",
      "        (MAPE / nosaukums).write_text(\"prakses fails\", encoding=\"utf-8\")",
      "    print(\"Izveidoju prakses mapi ar 5 failiem.\")",
      "",
      "",
      "def kartot():",
      "    parvietoti = 0",
      "    for fails in MAPE.iterdir():",
      "        if not fails.is_file():",
      "            continue                        # mapes neaiztiek",
      "        pap = fails.suffix.lower()[1:]      # \".JPG\" -> \"jpg\""
    );
    if (state.beztipa === "ja") {
      lines.push("        if pap == \"\":", "            pap = \"bez_tipa\"");
    }
    if (state.grupas === "ja") {
      lines.push("        pap = GRUPAS.get(pap, pap)");
    }
    lines.push("        merkis = MAPE / pap");
    if (state.exists === "ja") {
      lines.push(
        "        if (merkis / fails.name).exists():",
        "            print(f\"Izlaižu {fails.name}: mapē {pap}/ jau ir šāds fails\")",
        "            continue"
      );
    }
    lines.push(
      "        if TIKAI_PARADIT:",
      "            print(f\"[tikai parādu] {fails.name} -> {pap}/\")",
      "        else:",
      "            merkis.mkdir(exist_ok=True)",
      "            shutil.move(fails, merkis / fails.name)",
      "            print(f\"{fails.name} -> {pap}/\")",
      "            parvietoti += 1",
      "    print(f\"Pārvietoti faili: {parvietoti}\")",
      "",
      "",
      "if not MAPE.exists():",
      "    izveido_prakses_failus()",
      "kartot()"
    );
    return lines;
  }

  // Windows (NTFS) nosaukumos lielos un mazos burtus neatšķir.
  function find(folder, name) {
    const lower = name.toLowerCase();
    return Object.keys(folder).find(function (key) { return key.toLowerCase() === lower; });
  }

  // Secība, kādā Windows atdod failus (MAPE.iterdir()): pēc lielajiem burtiem.
  function diskOrder(names) {
    return names.slice().sort(function (a, b) {
      const x = a.toUpperCase();
      const y = b.toUpperCase();
      return x < y ? -1 : x > y ? 1 : 0;
    });
  }

  // Path.suffix: pēdējais punkts, ja tas nav nosaukuma sākumā vai beigās.
  function suffix(name) {
    const dot = name.lastIndexOf(".");
    return dot > 0 && dot < name.length - 1 ? name.slice(dot) : "";
  }

  function addLine(target, text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    target.appendChild(line);
  }

  // VS Code Explorer: vispirms mapes, tad faili, katri pēc alfabēta.
  function showTree() {
    const rows = ["tema07"];
    function walk(folder, indent) {
      const names = Object.keys(folder).sort(function (a, b) {
        const da = typeof folder[a] === "object";
        const db = typeof folder[b] === "object";
        if (da !== db) { return da ? -1 : 1; }
        return a.toLowerCase() < b.toLowerCase() ? -1 : a.toLowerCase() > b.toLowerCase() ? 1 : 0;
      });
      names.forEach(function (name, index) {
        const last = index === names.length - 1;
        const isDir = typeof folder[name] === "object";
        rows.push(indent + (last ? "└── " : "├── ") + name + (isDir ? "/" : ""));
        if (isDir) { walk(folder[name], indent + (last ? "    " : "│   ")); }
      });
    }
    const top = prakse === null ? { "kartot_71.py": "" } : { "prakse_71": prakse, "kartot_71.py": "" };
    walk(top, "");
    tree.textContent = "";
    addLine(tree, "EXPLORER", "duel-terminal-note");
    addLine(tree, rows.join("\n"), "duel-terminal-pre");
  }

  function runProgram() {
    const printed = [];
    if (prakse === null) {
      prakse = {};
      startFiles.forEach(function (name) { prakse[name] = "prakses fails"; });
      printed.push("Izveidoju prakses mapi ar 5 failiem.");
    }
    let parvietoti = 0;
    diskOrder(Object.keys(prakse)).forEach(function (name) {
      if (typeof prakse[name] !== "string") { return; }
      let pap = suffix(name).toLowerCase().slice(1);
      if (state.beztipa === "ja" && pap === "") { pap = "bez_tipa"; }
      if (state.grupas === "ja" && Object.prototype.hasOwnProperty.call(grupas, pap)) { pap = grupas[pap]; }
      // MAPE / "" ir pati MAPE.
      const merkis = pap === "" ? prakse : (typeof prakse[find(prakse, pap)] === "object" ? prakse[find(prakse, pap)] : null);
      if (state.exists === "ja" && merkis !== null && find(merkis, name) !== undefined) {
        printed.push("Izlaižu " + name + ": mapē " + pap + "/ jau ir šāds fails");
        return;
      }
      if (state.paradit === "True") {
        printed.push("[tikai parādu] " + name + " -> " + pap + "/");
        return;
      }
      if (pap !== "") {
        let folder = merkis;
        if (folder === null) {
          folder = {};
          prakse[pap] = folder;
        }
        // shutil.move pārraksta failu ar tādu pašu nosaukumu un neko nesaka.
        const old = find(folder, name);
        if (old !== undefined) { delete folder[old]; }
        folder[name] = prakse[name];
        delete prakse[name];
      }
      printed.push(name + " -> " + pap + "/");
      parvietoti += 1;
    });
    printed.push("Pārvietoti faili: " + parvietoti);
    addLine(output, printed.join("\n"), "duel-terminal-pre");
    showTree();
  }

  // Ceļš no projekta mapes, piemēram, tema07/prakse_71/txt/piezimes.txt.
  function lookup(path) {
    const parts = path.split("/").filter(Boolean);
    let current = { "tema07": prakse === null ? { "kartot_71.py": null } : { "prakse_71": prakse, "kartot_71.py": null }, "README.md": null };
    for (let i = 0; i < parts.length; i += 1) {
      if (current === null || typeof current !== "object") { return undefined; }
      const key = find(current, parts[i]);
      if (key === undefined) { return undefined; }
      current = current[key];
    }
    return current;
  }

  function winPath(path) {
    return root + (path ? "\\" + path.split("/").filter(Boolean).join("\\") : "");
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(output, shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "").replace(/\/+$/, "");

    if (command === "help") {
      addLine(output, "Izmēģini: " + runHint + " · type tema07/kartot_71.py · type tema07/prakse_71/txt/piezimes.txt · dir tema07/prakse_71 · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-V") {
        addLine(output, "Python 3.12.1");
      } else if (arg.toLowerCase() === "tema07/kartot_71.py") {
        runProgram();
      } else if (!arg) {
        addLine(output, "Piemērā palaid failu: " + runHint, "duel-terminal-note");
      } else {
        addLine(output, "C:\\...\\python.exe: can't open file '" + winPath(arg).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      const found = lookup(arg);
      if (arg.toLowerCase() === "tema07/kartot_71.py") {
        addLine(output, code().join("\n"), "duel-terminal-pre");
      } else if (arg.toLowerCase() === "readme.md") {
        addLine(output, readme.join("\n"), "duel-terminal-pre");
      } else if (typeof found === "string") {
        if (found) { addLine(output, found, "duel-terminal-pre"); } else { addLine(output, "# Fails ir tukšs.", "duel-terminal-note"); }
      } else if (found && typeof found === "object") {
        addLine(output, "type : Unable to get content because it is a directory: '" + winPath(arg) + "'. Please use 'Get-ChildItem' instead.", "duel-terminal-error");
      } else {
        addLine(output, "type : Cannot find path '" + winPath(arg) + "' because it does not exist.", "duel-terminal-error");
      }
    } else if (command === "dir" || command === "ls") {
      const found = lookup(arg);
      if (found && typeof found === "object") {
        const names = Object.keys(found).sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1; });
        const dirs = names.filter(function (name) { return found[name] !== null && typeof found[name] === "object"; });
        const files = names.filter(function (name) { return dirs.indexOf(name) === -1; });
        const rows = dirs.map(function (name) { return "d----   " + name; }).concat(files.map(function (name) { return "-a---   " + name; }));
        addLine(output, ["    Directory: " + winPath(arg), "", "Mode    Name", "----    ----"].concat(rows).join("\n"), "duel-terminal-pre");
      } else {
        addLine(output, "dir : Cannot find path '" + winPath(arg) + "' because it does not exist.", "duel-terminal-error");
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

  function note(text) {
    addLine(output, "# " + text, "duel-terminal-note");
    output.scrollTop = output.scrollHeight;
  }

  // Teksts ar **treknrakstu** un `kodu`; viss tiek ielikts kā teksts, nevis HTML.
  function appendInline(parent, text) {
    const pattern = /(\*\*[^*]+\*\*|`[^`]+`)/g;
    let last = 0;
    text.replace(pattern, function (match, _group, index) {
      if (index > last) { parent.appendChild(document.createTextNode(text.slice(last, index))); }
      const element = document.createElement(match.charAt(0) === "`" ? "code" : "strong");
      element.textContent = match.charAt(0) === "`" ? match.slice(1, -1) : match.slice(2, -2);
      parent.appendChild(element);
      last = index + match.length;
      return match;
    });
    if (last < text.length) { parent.appendChild(document.createTextNode(text.slice(last))); }
  }

  function cells(line) {
    return line.replace(/^\||\|$/g, "").split("|").map(function (cell) { return cell.trim(); });
  }

  // Vienkāršs Markdown: virsraksti, saraksti, tabulas un rindkopas.
  function renderMarkdown(lines) {
    const rootElement = document.createElement("div");
    let block = null;
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      const heading = line.match(/^(#{1,6}) (.*)$/);
      const bullet = line.match(/^- (.*)$/);
      if (!line.trim()) {
        block = null;
      } else if (heading) {
        const element = document.createElement("h" + Math.min(heading[1].length + 1, 6));
        appendInline(element, heading[2]);
        rootElement.appendChild(element);
        block = null;
      } else if (line.charAt(0) === "|" && i + 1 < lines.length && /^\|[-|\s:]+\|$/.test(lines[i + 1])) {
        const table = document.createElement("table");
        const head = table.appendChild(document.createElement("thead")).appendChild(document.createElement("tr"));
        cells(line).forEach(function (cell) { appendInline(head.appendChild(document.createElement("th")), cell); });
        const body = table.appendChild(document.createElement("tbody"));
        i += 2;
        while (i < lines.length && lines[i].charAt(0) === "|") {
          const row = body.appendChild(document.createElement("tr"));
          cells(lines[i]).forEach(function (cell) { appendInline(row.appendChild(document.createElement("td")), cell); });
          i += 1;
        }
        const scroll = document.createElement("div");
        scroll.className = "table-scroll";
        scroll.appendChild(table);
        rootElement.appendChild(scroll);
        block = null;
        continue;
      } else if (bullet) {
        if (!block || block.tagName !== "UL") {
          block = document.createElement("ul");
          rootElement.appendChild(block);
        }
        appendInline(block.appendChild(document.createElement("li")), bullet[1]);
      } else {
        if (!block || block.tagName !== "P") {
          block = document.createElement("p");
          rootElement.appendChild(block);
        } else {
          block.appendChild(document.createTextNode(" "));
        }
        appendInline(block, line);
      }
      i += 1;
    }
    return rootElement;
  }

  function showReadme() {
    viewButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.p71View === view));
    });
    preview.textContent = "";
    if (view === "markdown") {
      preview.className = "md-source";
      preview.textContent = readme.join("\n");
    } else {
      preview.className = "md-preview";
      preview.appendChild(renderMarkdown(readme));
    }
  }

  p71Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () { submit(chip.dataset.p71Command); });
  });

  viewButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      view = button.dataset.p71View;
      showReadme();
    });
  });

  // Koda pogas tikai maina kartot_71.py; palaišana paliek skolēna ziņā, jo tā pārvieto failus.
  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const at = button.dataset.p71Set.indexOf("=");
      const key = button.dataset.p71Set.slice(0, at);
      state[key] = button.dataset.p71Set.slice(at + 1);
      setButtons.forEach(function (other) {
        if (other.dataset.p71Set.slice(0, other.dataset.p71Set.indexOf("=")) === key) {
          other.setAttribute("aria-pressed", String(other === button));
        }
      });
      note(key === "paradit" ? "TIKAI_PARADIT = " + state.paradit + ". Palaid: " + runHint : "kartot_71.py izmainīts. Palaid: " + runHint);
    });
  });

  // Tas pats, ko VS Code kreisajā pusē: New File mapē prakse_71 vai Delete visai mapei.
  fsButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const action = button.dataset.p71Fs;
      if (prakse === null) {
        note("Mapes prakse_71 vēl nav. Palaid: " + runHint);
        return;
      }
      if (action === "delete") {
        prakse = null;
        note("prakse_71 izdzēsta. Nākamā palaišana to izveidos no jauna.");
      } else if (find(prakse, action) !== undefined) {
        note("A file or folder " + action + " already exists at this location. Please choose a different name.");
        return;
      } else {
        prakse[action] = newFiles[action];
        note("Jauns fails prakse_71/" + action + (newFiles[action] ? " ar tekstu \"" + newFiles[action] + "\"" : " (tukšs)") + ". Palaid: " + runHint);
      }
      showTree();
    });
  });

  showReadme();
  showTree();
  runCommand(runHint);
}

"use strict";

// 4.3 piemērs: kā uzdevumi/43.py mainās pa uzdevumiem un kā tas izmanto citus failus (moduļus).
// Panelis "Versijas" rāda 43.py katru versiju un atšķirības no iepriekšējās (zaļš +, sarkans -).
// Terminālis (python, py, type, dir, cls, help) palaiž izvēlēto versiju. Pēc pirmā importa
// mapē uzdevumi parādās __pycache__, tāpat kā īstā datorā.
const p43Form = document.getElementById("p43-terminal-form");

if (p43Form) {
  const input = document.getElementById("p43-terminal-input");
  const output = document.getElementById("p43-terminal-output");
  const chips = document.querySelectorAll("[data-p43-command]");
  const versionButtons = document.querySelectorAll("[data-p43-version]");
  const fileView = document.getElementById("p43-file-output");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const order = ["uzd2", "uzd2_kluda", "uzd3", "uzd3_kluda", "uzd3_labots", "papildu"];

  const versions = {
    uzd2: {
      lines: [
        "import punkti_43",
        "",
        "rezultats = punkti_43.aprekinat_bonusus(\"marķieris\")",
        "print(rezultats)"
      ]
    },
    uzd2_kluda: {
      lines: [
        "import punkti_43",
        "",
        "rezultats = aprekinat_bonusus(\"marķieris\")",
        "print(rezultats)"
      ],
      error: { line: 3, name: "aprekinat_bonusus" }
    },
    uzd3: {
      lines: [
        "from punkti_43 import aprekinat_bonusus",
        "",
        "rezultats = aprekinat_bonusus(\"marķieris\")",
        "print(rezultats)"
      ]
    },
    uzd3_kluda: {
      lines: [
        "from punkti_43 import aprekinat_bonusus",
        "",
        "rezultats = aprekinat_bonusus(\"marķieris\")",
        "print(rezultats)",
        "print(aprekinat_sodu())"
      ],
      note: "punkti_43.py: pievienota def aprekinat_sodu()",
      error: { line: 5, name: "aprekinat_sodu", hint: "aprekinat_bonusus" }
    },
    uzd3_labots: {
      lines: [
        "from punkti_43 import aprekinat_bonusus, aprekinat_sodu",
        "",
        "rezultats = aprekinat_bonusus(\"marķieris\")",
        "print(rezultats)",
        "print(aprekinat_sodu())"
      ]
    },
    papildu: {
      lines: [
        "from punkti_43 import aprekinat_bonusus, aprekinat_sodu",
        "from izvade_43 import paradit_rezultatu",
        "",
        "rezultats = aprekinat_bonusus(\"marķieris\")",
        "sods = aprekinat_sodu()",
        "paradit_rezultatu(\"Bonuss\", rezultats)",
        "paradit_rezultatu(\"Sods\", sods)"
      ],
      note: "jauns fails izvade_43.py ar def paradit_rezultatu()"
    }
  };

  const outputs = {
    uzd2: ["15"],
    uzd2_kluda: [],
    uzd3: ["15"],
    uzd3_kluda: ["15"],
    uzd3_labots: ["15", "10"],
    papildu: ["Bonuss: 15 punkti", "Sods: 10 punkti"]
  };

  let current = "papildu";
  const cache = [];   // moduļi, kas jau ir importēti un saglabāti __pycache__

  function hasSods() { return order.indexOf(current) >= order.indexOf("uzd3_kluda"); }
  function hasIzvade() { return current === "papildu"; }

  function punktiFile() {
    const lines = [
      "def aprekinat_bonusus(riks):",
      "    if riks == \"marķieris\":",
      "        return 15",
      "    return 5"
    ];
    if (hasSods()) { lines.push("", "def aprekinat_sodu():", "    return 10"); }
    return lines.join("\n");
  }

  function izvadeFile() {
    return [
      "def paradit_rezultatu(nosaukums, vertiba):",
      "    print(f\"{nosaukums}: {vertiba} punkti\")"
    ].join("\n");
  }

  // Faili un mapes, kā tās izskatās šobrīd (atkarīgs no versijas un no tā, kas jau importēts).
  function files() {
    const list = {
      ".gitignore": ["14_noslepums.txt", "*.png", "__pycache__/"].join("\n"),
      "readme.md": null,
      "uzdevumi/41.py": null,
      "uzdevumi/42.py": null,
      "uzdevumi/43.py": versions[current].lines.join("\n"),
      "uzdevumi/punkti_43.py": punktiFile()
    };
    if (hasIzvade()) { list["uzdevumi/izvade_43.py"] = izvadeFile(); }
    return list;
  }

  function folders() {
    const tree = {
      "": ["dati/", "uzdevumi/", ".gitignore", "README.md"],
      "dati": ["14_noslepums.txt"],
      "uzdevumi": ["41.py", "42.py", "43.py"]
    };
    if (hasIzvade()) { tree.uzdevumi.push("izvade_43.py"); }
    tree.uzdevumi.push("punkti_43.py");
    if (cache.length) {
      tree.uzdevumi.unshift("__pycache__/");
      tree["uzdevumi/__pycache__"] = cache.slice().sort().map(function (name) { return name + ".cpython-312.pyc"; });
    }
    return tree;
  }

  function addLine(target, text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    target.appendChild(line);
  }

  // Rindu atšķirības ar garāko kopīgo apakšvirkni (LCS): " " nemainīta, "-" izdzēsta, "+" pievienota.
  function diffLines(before, after) {
    const table = [];
    for (let i = 0; i <= before.length; i += 1) {
      table.push(new Array(after.length + 1).fill(0));
    }
    for (let i = before.length - 1; i >= 0; i -= 1) {
      for (let j = after.length - 1; j >= 0; j -= 1) {
        table[i][j] = before[i] === after[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
      }
    }
    const result = [];
    let i = 0;
    let j = 0;
    while (i < before.length || j < after.length) {
      if (i < before.length && j < after.length && before[i] === after[j]) {
        result.push(" " + after[j]); i += 1; j += 1;
      } else if (i < before.length && (j >= after.length || table[i + 1][j] >= table[i][j + 1])) {
        result.push("-" + before[i]); i += 1;
      } else {
        result.push("+" + after[j]); j += 1;
      }
    }
    return result;
  }

  function showVersion(name) {
    current = name;
    versionButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.p43Version === name));
    });
    const index = order.indexOf(name);
    const lines = index > 0 ? diffLines(versions[order[index - 1]].lines, versions[name].lines) : versions[name].lines.map(function (line) { return " " + line; });
    fileView.textContent = "";
    addLine(fileView, "uzdevumi/43.py", "duel-terminal-note");
    lines.forEach(function (line) {
      const sign = line.charAt(0);
      const className = sign === "+" ? "duel-terminal-pre diff-add" : sign === "-" ? "duel-terminal-pre diff-del" : "duel-terminal-pre";
      addLine(fileView, line || " ", className);
    });
    if (versions[name].note) {
      addLine(fileView, "# Arī: " + versions[name].note, "duel-terminal-note");
    }
  }

  function runMain() {
    const version = versions[current];
    if (cache.indexOf("punkti_43") === -1) { cache.push("punkti_43"); }
    if (hasIzvade() && cache.indexOf("izvade_43") === -1) { cache.push("izvade_43"); }
    const printed = outputs[current];
    if (printed.length) { addLine(output, printed.join("\n"), "duel-terminal-pre"); }
    if (version.error) {
      const text = version.lines[version.error.line - 1];
      const start = text.indexOf(version.error.name);
      addLine(output, [
        "Traceback (most recent call last):",
        "  File \"" + root + "\\uzdevumi\\43.py\", line " + version.error.line + ", in <module>",
        "    " + text,
        "    " + " ".repeat(start) + "^".repeat(version.error.name.length),
        "NameError: name '" + version.error.name + "' is not defined" + (version.error.hint ? ". Did you mean: '" + version.error.hint + "'?" : "")
      ].join("\n"), "duel-terminal-pre duel-terminal-error");
    }
  }

  function windowsPath(path) {
    return path ? root + "\\" + path.split("/").join("\\") : root;
  }

  // Ceļš no lietotāja ievades: bez ./, ar / un mazajiem burtiem salīdzināšanai.
  function clean(arg) {
    return arg.replace(/^["']|["']$/g, "").replace(/^\.(\/|$)/, "").replace(/\/$/, "");
  }

  function findKey(object, path) {
    const lower = path.toLowerCase();
    return Object.keys(object).filter(function (key) { return key.toLowerCase() === lower; })[0];
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(output, shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : clean(text.slice(space + 1));
    const lower = arg.toLowerCase();

    if (command === "help") {
      addLine(output, "Izmēģini: python uzdevumi/43.py · python uzdevumi/punkti_43.py · type uzdevumi/punkti_43.py · dir uzdevumi · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (lower === "--version" || lower === "-v") {
        addLine(output, "Python 3.12.1");
      } else if (lower === "uzdevumi/43.py") {
        runMain();
      } else if (lower === "uzdevumi/punkti_43.py" || (lower === "uzdevumi/izvade_43.py" && hasIzvade())) {
        addLine(output, "# Fails tikai definē funkcijas, bet tās neizsauc, tāpēc nekas netiek izdrukāts.", "duel-terminal-note");
      } else if (!arg) {
        addLine(output, "Piemērā palaid failu: python uzdevumi/43.py", "duel-terminal-note");
      } else {
        addLine(output, "C:\\...\\python.exe: can't open file '" + windowsPath(arg).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      const all = files();
      const key = findKey(all, arg);
      if (key && all[key] !== null) {
        addLine(output, all[key], "duel-terminal-pre");
      } else if (key) {
        addLine(output, "# Šajā piemērā rādām tikai 4.3 failus un .gitignore.", "duel-terminal-note");
      } else {
        addLine(output, "type : Cannot find path '" + windowsPath(arg) + "' because it does not exist.", "duel-terminal-error");
      }
    } else if (command === "dir" || command === "ls") {
      const tree = folders();
      const key = findKey(tree, arg);
      if (key === undefined) {
        addLine(output, "dir : Cannot find path '" + windowsPath(arg) + "' because it does not exist.", "duel-terminal-error");
        return;
      }
      const lines = ["    Directory: " + windowsPath(key), "", "Mode    Name", "----    ----"];
      tree[key].forEach(function (name) {
        lines.push((name.endsWith("/") ? "d----   " : "-a---   ") + name.replace("/", ""));
      });
      addLine(output, lines.join("\n"), "duel-terminal-pre");
    } else {
      addLine(output, "Šis piemērs saprot tikai komandas python, type, dir, cls un help.", "duel-terminal-error");
    }
  }

  function submit(text) {
    runCommand(text);
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  p43Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      submit(chip.dataset.p43Command);
    });
  });

  versionButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      showVersion(button.dataset.p43Version);
      submit("python uzdevumi/43.py");
    });
  });

  showVersion("papildu");
  runCommand("python uzdevumi/43.py");
}

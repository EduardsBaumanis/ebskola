"use strict";

// 2.4 piemērs: kā fails uzdevumi/24.py mainās pa soļiem.
// Panelis "Versijas" rāda katru faila versiju un atšķirības no iepriekšējās (zaļš +, sarkans -).
// Terminālis (python, py, type, cls, help) palaiž izvēlēto versiju.
const p24Form = document.getElementById("p24-terminal-form");

if (p24Form) {
  const input = document.getElementById("p24-terminal-input");
  const output = document.getElementById("p24-terminal-output");
  const chips = document.querySelectorAll("[data-p24-command]");
  const versionButtons = document.querySelectorAll("[data-p24-version]");
  const fileView = document.getElementById("p24-file-output");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\uzdevumi\\24.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";

  const docstring = [
    "\"\"\"",
    "Cīņas aprēķins: cik HP ienaidniekam paliek pēc mana uzbrukuma.",
    "Autore: Anna Kalniņa",
    "\"\"\""
  ];
  const printLine = "print(f\"{speletaja_vards} uzbrūk! Ienaidniekam palika {atlikums} HP.\")";

  // Katrai versijai: faila rindas, ar kuru versiju salīdzināt un ko izdrukā palaišana.
  const versions = {
    sakums: {
      lines: ["SpeletajaVards = \"Anna\"", "HPpunkti = 100", "x = 25"],
      compare: null,
      run: ""
    },
    uzd1: {
      lines: ["speletaja_vards = \"Anna\"", "hp_punkti = 100", "uzbrukuma_jauda = 25"],
      compare: "sakums",
      run: ""
    },
    nekartigs: {
      lines: [
        "speletaja_vards = \"Anna\"",
        "hp_punkti = 100",
        "uzbrukuma_jauda = 25",
        "# atņem jaudu",
        "atlikums=hp_punkti-uzbrukuma_jauda",
        printLine
      ],
      compare: "uzd1",
      run: "Anna uzbrūk! Ienaidniekam palika 75 HP."
    },
    uzd2: {
      lines: docstring.concat([
        "",
        "speletaja_vards = \"Anna\"",
        "hp_punkti = 100",
        "uzbrukuma_jauda = 25",
        "",
        "# Ienaidnieks zaudē tik HP, cik spēcīgs ir mans uzbrukums",
        "atlikums = hp_punkti - uzbrukuma_jauda",
        printLine
      ]),
      compare: "nekartigs",
      run: "Anna uzbrūk! Ienaidniekam palika 75 HP."
    },
    kluda: {
      lines: docstring.concat([
        "",
        "speletaja_vards = \"Anna\"",
        "ienaidnieka_hp = 100",
        "uzbrukuma_jauda = 25",
        "",
        "# Ienaidnieks zaudē tik HP, cik spēcīgs ir mans uzbrukums",
        "atlikums = hp_punkti - uzbrukuma_jauda",
        printLine
      ]),
      compare: "uzd2",
      error: { line: 11, name: "hp_punkti" }
    },
    uzd3: {
      lines: docstring.concat([
        "",
        "speletaja_vards = \"Anna\"",
        "ienaidnieka_hp = 100",
        "uzbrukuma_jauda = 25",
        "",
        "# Ienaidnieks zaudē tik HP, cik spēcīgs ir mans uzbrukums",
        "atlikums = ienaidnieka_hp - uzbrukuma_jauda",
        printLine
      ]),
      compare: "uzd2",
      run: "Anna uzbrūk! Ienaidniekam palika 75 HP."
    }
  };

  let current = "uzd3";

  function addLine(target, text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    target.appendChild(line);
  }

  // Rindu atšķirības ar garāko kopīgo apakšvirkni (LCS): " " nemainīta, "+" pievienota, "-" izdzēsta.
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
      button.setAttribute("aria-pressed", String(button.dataset.p24Version === name));
    });
    const version = versions[name];
    const lines = version.compare ? diffLines(versions[version.compare].lines, version.lines) : version.lines.map(function (line) { return " " + line; });
    fileView.textContent = "";
    addLine(fileView, "uzdevumi/24.py", "duel-terminal-note");
    lines.forEach(function (line) {
      const sign = line.charAt(0);
      const className = sign === "+" ? "duel-terminal-pre diff-add" : sign === "-" ? "duel-terminal-pre diff-del" : "duel-terminal-pre";
      addLine(fileView, line || " ", className);
    });
  }

  function runFile() {
    const version = versions[current];
    if (version.error) {
      const line = version.lines[version.error.line - 1];
      const start = line.indexOf(version.error.name);
      addLine(output, [
        "Traceback (most recent call last):",
        "  File \"" + filePath + "\", line " + version.error.line + ", in <module>",
        "    " + line,
        "    " + " ".repeat(start) + "^".repeat(version.error.name.length),
        "NameError: name '" + version.error.name + "' is not defined"
      ].join("\n"), "duel-terminal-pre duel-terminal-error");
    } else if (version.run) {
      addLine(output, version.run, "duel-terminal-pre");
    } else {
      addLine(output, "# Programma izpildījās bez kļūdām, bet tai vēl nav print rindas, tāpēc nekas netika izdrukāts.", "duel-terminal-note");
    }
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(output, shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "").toLowerCase();

    if (command === "help") {
      addLine(output, "Izmēģini: python uzdevumi/24.py · type uzdevumi/24.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine(output, "Python 3.12.1");
      } else if (arg === "uzdevumi/24.py") {
        runFile();
      } else if (!arg) {
        addLine(output, "Piemērā palaid failu: python uzdevumi/24.py", "duel-terminal-note");
      } else {
        addLine(output, "C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "uzdevumi/24.py") {
        addLine(output, versions[current].lines.join("\n"), "duel-terminal-pre");
      } else {
        addLine(output, "type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else {
      addLine(output, "Šis piemērs saprot tikai komandas python, type, cls un help.", "duel-terminal-error");
    }
  }

  function submit(command) {
    runCommand(command);
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  p24Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      submit(chip.dataset.p24Command);
    });
  });

  versionButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      showVersion(button.dataset.p24Version);
      submit("python uzdevumi/24.py");
    });
  });

  showVersion("uzd3");
  runCommand("python uzdevumi/24.py");
}

"use strict";

// 1.3 piemērs: klonētā krātuve programmesana-pamatkurss pēc visiem uzdevumiem.
// Terminālis saprot tikai dažas komandas: python, py, dir, type, cls, help.
// Panelis "History" rāda commit sarakstu un katra commit atšķirības (diff).
const p13Form = document.getElementById("p13-terminal-form");

if (p13Form) {
  const input = document.getElementById("p13-terminal-input");
  const output = document.getElementById("p13-terminal-output");
  const chips = document.querySelectorAll("[data-p13-command]");
  const commitButtons = document.querySelectorAll("[data-p13-commit]");
  const diffOutput = document.getElementById("p13-diff-output");
  const folder = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const prompt = "PS " + folder + ">";

  const files = {
    "11.py": "print(\"Sveika, pasaule!\")",
    "12.py": [
      "lietotajvards = \"janis-programmetajs\"",
      "kratuve = \"programmesana-pamatkurss\"",
      "saite = f\"https://github.com/{lietotajvards}/{kratuve}\"",
      "print(saite)"
    ].join("\n"),
    "13.py": [
      "print(\"Sveiki no VS Code!\")",
      "print(\"Šis ir mans otrais labojums.\")"
    ].join("\n"),
    "README.md": [
      "# programmesana-pamatkurss",
      "",
      "## Piezīmes",
      "",
      "### 1.3 Koda sinhronizācija",
      "",
      "Commit ziņai jābūt konkrētai, jo vēsturē uzreiz redzams, kas mainīts, neatverot failu.",
      "",
      "Pēc Commit vēl jānospiež Push origin, jo Commit saglabā versiju tikai manā datorā."
    ].join("\n")
  };

  const runOutput = {
    "11.py": "Sveika, pasaule!",
    "12.py": "https://github.com/janis-programmetajs/programmesana-pamatkurss",
    "13.py": "Sveiki no VS Code!\nŠis ir mans otrais labojums."
  };

  // Katram commit: faili un to rindas. "+" pievienota, "-" izdzēsta, " " nemainīta.
  const commits = {
    piezimes: [
      { file: "README.md", lines: [
        " # programmesana-pamatkurss",
        "+",
        "+## Piezīmes",
        "+",
        "+### 1.3 Koda sinhronizācija",
        "+",
        "+Commit ziņai jābūt konkrētai, jo vēsturē uzreiz redzams, kas mainīts, neatverot failu.",
        "+",
        "+Pēc Commit vēl jānospiež Push origin, jo Commit saglabā versiju tikai manā datorā."
      ] }
    ],
    otra: [
      { file: "13.py", lines: [
        " print(\"Sveiki no VS Code!\")",
        "+print(\"Šis ir mans otrais labojums.\")"
      ] }
    ],
    izmainas: [
      { file: "13.py", lines: [
        "-print(\"Mans pirmais commit!\")",
        "+print(\"Sveiki no VS Code!\")"
      ] }
    ],
    pirmie: [
      { file: "11.py", lines: ["+print(\"Sveika, pasaule!\")"] },
      { file: "12.py", lines: files["12.py"].split("\n").map(function (line) { return "+" + line; }) },
      { file: "13.py", lines: ["+print(\"Mans pirmais commit!\")"] }
    ],
    initial: [
      { file: "README.md", lines: ["+# programmesana-pamatkurss"] }
    ]
  };

  function addLine(target, text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    target.appendChild(line);
  }

  function findFile(arg) {
    const name = Object.keys(files).find(function (key) { return key.toLowerCase() === arg.toLowerCase(); });
    return name || "";
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(output, prompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "");
    const file = findFile(arg);

    if (command === "help") {
      addLine(output, "Izmēģini: python 13.py · type 13.py · type README.md · dir · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-V") {
        addLine(output, "Python 3.12.1");
      } else if (!arg) {
        addLine(output, "Piemērā palaid failu, piemēram: python 13.py", "duel-terminal-note");
      } else if (Object.prototype.hasOwnProperty.call(runOutput, file)) {
        addLine(output, runOutput[file], "duel-terminal-pre");
      } else {
        addLine(output, "C:\\...\\python.exe: can't open file '" + (folder + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "dir" || command === "ls") {
      if (arg && arg !== ".") {
        addLine(output, "dir : Cannot find path '" + folder + "\\" + arg + "' because it does not exist.", "duel-terminal-error");
        return;
      }
      addLine(output, ["    Directory: " + folder, "", "Mode    Name", "----    ----", "-a---   11.py", "-a---   12.py", "-a---   13.py", "-a---   README.md"].join("\n"), "duel-terminal-pre");
    } else if (command === "type" || command === "cat") {
      if (file) {
        addLine(output, files[file], "duel-terminal-pre");
      } else {
        addLine(output, "type : Cannot find path '" + folder + "\\" + arg + "' because it does not exist.", "duel-terminal-error");
      }
    } else if (command === "git") {
      addLine(output, "Šajā kursā Git lieto ar GitHub Desktop. Vēsturi apskati panelī History zem termināļa.", "duel-terminal-note");
    } else {
      addLine(output, "Šis piemērs saprot tikai komandas python, dir, type, cls un help.", "duel-terminal-error");
    }
  }

  function submit(command) {
    runCommand(command);
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  function showCommit(name) {
    commitButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.p13Commit === name));
    });
    diffOutput.textContent = "";
    commits[name].forEach(function (change) {
      addLine(diffOutput, change.file, "duel-terminal-note");
      change.lines.forEach(function (line) {
        const sign = line.charAt(0);
        const className = sign === "+" ? "duel-terminal-pre diff-add" : sign === "-" ? "duel-terminal-pre diff-del" : "duel-terminal-pre";
        addLine(diffOutput, line, className);
      });
    });
  }

  p13Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      submit(chip.dataset.p13Command);
    });
  });

  commitButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      showCommit(button.dataset.p13Commit);
    });
  });

  document.getElementById("p13-terminal-prompt").textContent = "PS ...\\programmesana-pamatkurss>";
  runCommand("python 13.py");
  showCommit("izmainas");
}

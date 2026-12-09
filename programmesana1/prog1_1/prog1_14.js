"use strict";

// 1.4 piemērs: krātuve programmesana-pamatkurss ar mapēm uzdevumi un dati.
// Terminālis saprot tikai dažas komandas: python, py, cd, dir, type, cls, help.
// Panelis "Changes" rāda, kā rinda failā .gitignore paslēpj 14_noslepums.txt.
const p14Form = document.getElementById("p14-terminal-form");

if (p14Form) {
  const input = document.getElementById("p14-terminal-input");
  const promptLabel = document.getElementById("p14-terminal-prompt");
  const output = document.getElementById("p14-terminal-output");
  const chips = document.querySelectorAll("[data-p14-command]");
  const ignoreButtons = document.querySelectorAll("[data-p14-ignore]");
  const changesOutput = document.getElementById("p14-changes-output");
  const rootName = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";

  // Mapes un faili. Mapes beidzas ar "/".
  const tree = {
    "": [".gitignore", "README.md", "dati/", "uzdevumi/"],
    "dati": ["14_noslepums.txt"],
    "uzdevumi": ["11.py", "12.py", "13.py", "14.py"]
  };

  const files = {
    ".gitignore": ["14_noslepums.txt", "*.png", "__pycache__/"].join("\n"),
    "README.md": [
      "# programmesana-pamatkurss",
      "",
      "## Piezīmes",
      "",
      "### 1.3 Koda sinhronizācija",
      "",
      "Commit ziņai jābūt konkrētai, jo vēsturē uzreiz redzams, kas mainīts, neatverot failu.",
      "",
      "Pēc Commit vēl jānospiež Push origin, jo Commit saglabā versiju tikai manā datorā.",
      "",
      "### 1.4 Failu sistēma",
      "",
      "Relatīvais ceļš tiek skaitīts no mapes, kurā atrodas terminālis, tāpēc uzdevumi/14.py strādā tikai no projekta saknes."
    ].join("\n"),
    "dati/14_noslepums.txt": "Mana parole ir ******** - šis fails nedrīkst nonākt GitHub.",
    "uzdevumi/11.py": "print(\"Sveika, pasaule!\")",
    "uzdevumi/12.py": [
      "lietotajvards = \"janis-programmetajs\"",
      "kratuve = \"programmesana-pamatkurss\"",
      "saite = f\"https://github.com/{lietotajvards}/{kratuve}\"",
      "print(saite)"
    ].join("\n"),
    "uzdevumi/13.py": "print(\"Sveiki no VS Code!\")\nprint(\"Šis ir mans otrais labojums.\")",
    "uzdevumi/14.py": "print(\"Strādāju no apakšmapes\")"
  };

  const runOutput = {
    "uzdevumi/11.py": "Sveika, pasaule!",
    "uzdevumi/12.py": "https://github.com/janis-programmetajs/programmesana-pamatkurss",
    "uzdevumi/13.py": "Sveiki no VS Code!\nŠis ir mans otrais labojums.",
    "uzdevumi/14.py": "Strādāju no apakšmapes"
  };

  // GitHub Desktop saraksts Changes 2. uzdevuma 3.–5. solī (pirms commit).
  const changedFiles = [".gitignore", "dati/14_noslepums.txt", "uzdevumi/11.py", "uzdevumi/12.py", "uzdevumi/13.py", "uzdevumi/14.py"];

  let cwd = "";

  function windowsPath(path) {
    return path ? rootName + "\\" + path.split("/").join("\\") : rootName;
  }

  function promptText() {
    const shortRoot = "...\\programmesana-pamatkurss";
    return "PS " + (cwd ? shortRoot + "\\" + cwd.split("/").join("\\") : shortRoot) + ">";
  }

  // Apvieno pašreizējo mapi ar lietotāja ceļu; ".." iet vienu mapi augšup.
  function resolve(path) {
    const parts = cwd ? cwd.split("/") : [];
    path.split("/").forEach(function (part) {
      if (part === "" || part === ".") { return; }
      if (part === "..") { parts.pop(); } else { parts.push(part); }
    });
    return parts.join("/");
  }

  function has(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key);
  }

  function findKey(object, path) {
    return Object.keys(object).find(function (key) { return key.toLowerCase() === path.toLowerCase(); });
  }

  function addLine(target, text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    target.appendChild(line);
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(output, promptText() + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "");

    if (command === "help") {
      addLine(output, "Izmēģini: python uzdevumi/14.py · cd uzdevumi · python 14.py · cd .. · dir · type .gitignore · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      const target = findKey(runOutput, resolve(arg));
      if (arg === "--version" || arg === "-V") {
        addLine(output, "Python 3.12.1");
      } else if (!arg) {
        addLine(output, "Piemērā palaid failu, piemēram: python uzdevumi/14.py", "duel-terminal-note");
      } else if (target) {
        addLine(output, runOutput[target], "duel-terminal-pre");
      } else {
        addLine(output, "C:\\...\\python.exe: can't open file '" + windowsPath(resolve(arg)).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "cd") {
      if (!arg) { addLine(output, windowsPath(cwd)); return; }
      const target = findKey(tree, resolve(arg));
      if (target !== undefined) {
        cwd = target;
        promptLabel.textContent = promptText();
      } else {
        addLine(output, "cd : Cannot find path '" + windowsPath(resolve(arg)) + "' because it does not exist.", "duel-terminal-error");
      }
    } else if (command === "dir" || command === "ls") {
      const target = findKey(tree, resolve(arg));
      if (target === undefined) {
        addLine(output, "dir : Cannot find path '" + windowsPath(resolve(arg)) + "' because it does not exist.", "duel-terminal-error");
        return;
      }
      const lines = ["    Directory: " + windowsPath(target), "", "Mode    Name", "----    ----"];
      tree[target].forEach(function (name) {
        lines.push((name.endsWith("/") ? "d----   " : "-a---   ") + name.replace("/", ""));
      });
      addLine(output, lines.join("\n"), "duel-terminal-pre");
    } else if (command === "type" || command === "cat") {
      const target = findKey(files, resolve(arg));
      if (target) {
        addLine(output, files[target], "duel-terminal-pre");
      } else {
        addLine(output, "type : Cannot find path '" + windowsPath(resolve(arg)) + "' because it does not exist.", "duel-terminal-error");
      }
    } else {
      addLine(output, "Šis piemērs saprot tikai komandas python, cd, dir, type, cls un help.", "duel-terminal-error");
    }
  }

  function submit(command) {
    runCommand(command);
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  function showChanges(ignored) {
    ignoreButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String((button.dataset.p14Ignore === "ar") === ignored));
    });
    changesOutput.textContent = "";
    const visible = changedFiles.filter(function (name) {
      return !(ignored && name === "dati/14_noslepums.txt");
    });
    addLine(changesOutput, visible.length + " changed files", "duel-terminal-note");
    visible.forEach(function (name) {
      addLine(changesOutput, "☑ " + name, "duel-terminal-pre");
    });
  }

  p14Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      submit(chip.dataset.p14Command);
    });
  });

  ignoreButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      showChanges(button.dataset.p14Ignore === "ar");
    });
  });

  promptLabel.textContent = promptText();
  runCommand("python uzdevumi/14.py");
  showChanges(true);
}

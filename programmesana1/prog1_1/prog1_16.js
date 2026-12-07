"use strict";

// 1.6 piemērs: neliels PowerShell terminālis ar gatavo PD1 projektu.
// Saprot tikai dažas komandas: python, cd, dir, type, cls, help.
const pd1Form = document.getElementById("pd1-terminal-form");

if (pd1Form) {
  const input = document.getElementById("pd1-terminal-input");
  const promptLabel = document.getElementById("pd1-terminal-prompt");
  const output = document.getElementById("pd1-terminal-output");
  const chips = document.querySelectorAll("[data-pd1-command]");
  const rootName = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";

  const vizitkarte = [
    "PROGRAMMĒTĀJA VIZĪTKARTE",
    "Vārds: Jānis Programmētājs",
    "Klase: 10.b",
    "GitHub: janisprog",
    "Rīki: VS Code, Python, GitHub Desktop",
    "Darba vieta: monitors acu līmenī, pauze ik pēc 20 minūtēm"
  ].join("\n");

  // Mapes un faili. Mapes beidzas ar "/".
  const tree = {
    "": [".gitignore", "LICENSE", "README.md", "dati/", "pd1/", "uzdevumi/"],
    "dati": ["14_noslepums.txt"],
    "uzdevumi": ["11.py", "12.py", "13.py", "14.py", "15.py"],
    "pd1": ["16_piezimes.txt", "README.md", "kods/"],
    "pd1/kods": ["16.py"]
  };

  const files = {
    ".gitignore": [
      "# Privāts fails no 1.4 stundas",
      "14_noslepums.txt",
      "",
      "# Attēli un Python pagaidu faili",
      "*.png",
      "__pycache__/",
      "",
      "# Mani 1.6 pieraksti paliek tikai datorā",
      "16_piezimes.txt"
    ].join("\n"),
    "LICENSE": "MIT License\n\nCopyright (c) 2026 Jānis Programmētājs\n\nPermission is hereby granted, free of charge, ...",
    "README.md": "# Programmēšana - pamatkurss\nAutors: **Jānis Programmētājs**\n\n## Kā palaist\n...\n\n## Piezīmes\n...",
    "dati/14_noslepums.txt": "Šis fails nav GitHub - to aptur .gitignore.",
    "pd1/16_piezimes.txt": "Mani pieraksti: Commit saglabā versiju datorā, Push origin to nosūta uz GitHub.\nŠis fails paliek tikai manā datorā.",
    "pd1/README.md": [
      "# Programmētāja vizītkarte",
      "",
      "Autors: **Jānis Programmētājs**",
      "",
      "Python programma, kas izdrukā manu vizītkarti. 1. tēmas noslēguma darbs.",
      "",
      "## Palaišana",
      "",
      "- Atver krātuvi VS Code no GitHub Desktop.",
      "- Terminālī krātuves saknē ieraksti `python pd1/kods/16.py`.",
      "",
      "## Ergonomika",
      "",
      "- Monitora augšmala ir acu līmenī, lai kakls nav saliekts.",
      "- Ik pēc 20 minūtēm 20 sekundes skatos tālumā, lai acis atpūšas.",
      "- Sēžu ar kājām uz grīdas un muguru pret atzveltni, lai nesāp mugura.",
      "",
      "## Licence",
      "",
      "Projektam ir MIT licence - skat. failu `LICENSE` krātuves saknē."
    ].join("\n"),
    "pd1/kods/16.py": [
      "# Programmētāja vizītkarte - 1.6 noslēguma darbs",
      "# Autors: Jānis Programmētājs",
      "",
      "# Galva",
      "print(\"PROGRAMMĒTĀJA VIZĪTKARTE\")",
      "",
      "# Par mani",
      "print(\"Vārds: Jānis Programmētājs\")",
      "print(\"Klase: 10.b\")",
      "print(\"GitHub: janisprog\")",
      "",
      "# Darba vide",
      "print(\"Rīki: VS Code, Python, GitHub Desktop\")",
      "print(\"Darba vieta: monitors acu līmenī, pauze ik pēc 20 minūtēm\")"
    ].join("\n")
  };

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

  function isFolder(path) {
    return Object.prototype.hasOwnProperty.call(tree, path);
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(promptText() + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "");

    if (command === "help") {
      addLine("Izmēģini: python pd1/kods/16.py · dir pd1 · type pd1/README.md · type .gitignore · cd pd1 · cd .. · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      const target = resolve(arg);
      if (!arg) {
        addLine("Piemērā palaid failu, piemēram: python pd1/kods/16.py", "duel-terminal-note");
      } else if (target === "pd1/kods/16.py") {
        addLine(vizitkarte, "duel-terminal-pre");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + windowsPath(target).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "cd") {
      if (!arg) { addLine(windowsPath(cwd), "duel-terminal-line"); return; }
      const target = resolve(arg);
      if (isFolder(target)) {
        cwd = target;
        promptLabel.textContent = promptText();
      } else {
        addLine("cd : Cannot find path '" + windowsPath(target) + "' because it does not exist.", "duel-terminal-error");
      }
    } else if (command === "dir" || command === "ls") {
      const target = resolve(arg);
      if (!isFolder(target)) {
        addLine("dir : Cannot find path '" + windowsPath(target) + "' because it does not exist.", "duel-terminal-error");
        return;
      }
      const lines = ["    Directory: " + windowsPath(target), "", "Mode    Name", "----    ----"];
      tree[target].forEach(function (name) {
        lines.push((name.endsWith("/") ? "d----   " : "-a---   ") + name.replace("/", ""));
      });
      addLine(lines.join("\n"), "duel-terminal-pre");
    } else if (command === "type" || command === "cat") {
      const target = resolve(arg);
      if (Object.prototype.hasOwnProperty.call(files, target)) {
        addLine(files[target], "duel-terminal-pre");
      } else {
        addLine("type : Cannot find path '" + windowsPath(target) + "' because it does not exist.", "duel-terminal-error");
      }
    } else {
      addLine("Šis piemērs saprot tikai komandas python, cd, dir, type, cls un help.", "duel-terminal-error");
    }
  }

  function submit(command) {
    runCommand(command);
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  pd1Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      submit(chip.dataset.pd1Command);
    });
  });

  promptLabel.textContent = promptText();
  runCommand("python pd1/kods/16.py");
}

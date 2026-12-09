"use strict";

// 1.5 piemērs: krātuve programmesana-pamatkurss ar LICENSE, 15.py un noformētu README.
// Terminālis saprot tikai dažas komandas: python, py, cd, dir, type, cls, help.
// Panelis "README.md" rāda Markdown pierakstu vai to, kā to parāda GitHub,
// un divas 3. uzdevuma formatējuma kļūdas.
const p15Form = document.getElementById("p15-terminal-form");

if (p15Form) {
  const input = document.getElementById("p15-terminal-input");
  const promptLabel = document.getElementById("p15-terminal-prompt");
  const output = document.getElementById("p15-terminal-output");
  const chips = document.querySelectorAll("[data-p15-command]");
  const viewButtons = document.querySelectorAll("[data-p15-view]");
  const variantButtons = document.querySelectorAll("[data-p15-variant]");
  const preview = document.getElementById("p15-preview");
  const rootName = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";

  const tree = {
    "": [".gitignore", "LICENSE", "README.md", "dati/", "uzdevumi/"],
    "dati": ["14_noslepums.txt"],
    "uzdevumi": ["11.py", "12.py", "13.py", "14.py", "15.py"]
  };

  const readmeTop = {
    labs: [
      "# Programmēšana - pamatkurss",
      "",
      "Autors: **Jānis Programmētājs**",
      "",
      "## Kā palaist",
      "",
      "- Atver krātuvi VS Code no GitHub Desktop.",
      "- Terminālī projekta saknē ieraksti `python uzdevumi/15.py`.",
      "",
      "## Licence",
      "",
      "Projektam ir **MIT** licence - skat. failu `LICENSE`."
    ],
    domuzime: [
      "# Programmēšana - pamatkurss",
      "",
      "Autors: **Jānis Programmētājs**",
      "",
      "## Kā palaist",
      "",
      "-Atver krātuvi VS Code no GitHub Desktop.",
      "-Terminālī projekta saknē ieraksti `python uzdevumi/15.py`.",
      "",
      "## Licence",
      "",
      "Projektam ir **MIT** licence - skat. failu `LICENSE`."
    ],
    rezgis: [
      "# Programmēšana - pamatkurss",
      "",
      "Autors: **Jānis Programmētājs**",
      "",
      "##Kā palaist",
      "",
      "- Atver krātuvi VS Code no GitHub Desktop.",
      "- Terminālī projekta saknē ieraksti `python uzdevumi/15.py`.",
      "",
      "##Licence",
      "",
      "Projektam ir **MIT** licence - skat. failu `LICENSE`."
    ]
  };

  const readmeNotes = [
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
    "Relatīvais ceļš tiek skaitīts no mapes, kurā atrodas terminālis, tāpēc uzdevumi/14.py strādā tikai no projekta saknes.",
    "",
    "### 1.5 Dokumentēšana",
    "",
    "Fails .md nav parasts teksta fails, jo GitHub zīmes #, - un ** pārvērš par virsrakstiem, sarakstiem un treknrakstu."
  ];

  const license = [
    "MIT License",
    "",
    "Copyright (c) 2026 Jānis Programmētājs",
    "",
    "Permission is hereby granted, free of charge, to any person obtaining a copy",
    "of this software and associated documentation files (the \"Software\"), to deal",
    "in the Software without restriction, including without limitation the rights",
    "to use, copy, modify, merge, publish, distribute, sublicense, and/or sell",
    "copies of the Software, and to permit persons to whom the Software is",
    "furnished to do so, subject to the following conditions:",
    "",
    "The above copyright notice and this permission notice shall be included in all",
    "copies or substantial portions of the Software.",
    "",
    "THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR",
    "IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,",
    "FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE",
    "AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER",
    "LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,",
    "OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE",
    "SOFTWARE."
  ].join("\n");

  const runOutput = {
    "uzdevumi/11.py": "Sveika, pasaule!",
    "uzdevumi/12.py": "https://github.com/janis-programmetajs/programmesana-pamatkurss",
    "uzdevumi/13.py": "Sveiki no VS Code!\nŠis ir mans otrais labojums.",
    "uzdevumi/14.py": "Strādāju no apakšmapes",
    "uzdevumi/15.py": "Projekts darbojas!"
  };

  let cwd = "";
  let view = "github";
  let variant = "labs";

  function readmeText() {
    return readmeTop[variant].concat(readmeNotes).join("\n");
  }

  function files() {
    return {
      ".gitignore": "14_noslepums.txt\n*.png\n__pycache__/",
      "LICENSE": license,
      "README.md": readmeText(),
      "dati/14_noslepums.txt": "Mana parole ir ******** - šis fails nedrīkst nonākt GitHub.",
      "uzdevumi/15.py": "print(\"Projekts darbojas!\")"
    };
  }

  function windowsPath(path) {
    return path ? rootName + "\\" + path.split("/").join("\\") : rootName;
  }

  function promptText() {
    const shortRoot = "...\\programmesana-pamatkurss";
    return "PS " + (cwd ? shortRoot + "\\" + cwd.split("/").join("\\") : shortRoot) + ">";
  }

  function resolve(path) {
    const parts = cwd ? cwd.split("/") : [];
    path.split("/").forEach(function (part) {
      if (part === "" || part === ".") { return; }
      if (part === "..") { parts.pop(); } else { parts.push(part); }
    });
    return parts.join("/");
  }

  function findKey(object, path) {
    return Object.keys(object).find(function (key) { return key.toLowerCase() === path.toLowerCase(); });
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
      addLine("Izmēģini: python uzdevumi/15.py · dir · type LICENSE · type README.md · cd uzdevumi · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      const target = findKey(runOutput, resolve(arg));
      if (arg === "--version" || arg === "-V") {
        addLine("Python 3.12.1");
      } else if (!arg) {
        addLine("Piemērā palaid failu, piemēram: python uzdevumi/15.py", "duel-terminal-note");
      } else if (target) {
        addLine(runOutput[target], "duel-terminal-pre");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + windowsPath(resolve(arg)).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "cd") {
      if (!arg) { addLine(windowsPath(cwd)); return; }
      const target = findKey(tree, resolve(arg));
      if (target !== undefined) {
        cwd = target;
        promptLabel.textContent = promptText();
      } else {
        addLine("cd : Cannot find path '" + windowsPath(resolve(arg)) + "' because it does not exist.", "duel-terminal-error");
      }
    } else if (command === "dir" || command === "ls") {
      const target = findKey(tree, resolve(arg));
      if (target === undefined) {
        addLine("dir : Cannot find path '" + windowsPath(resolve(arg)) + "' because it does not exist.", "duel-terminal-error");
        return;
      }
      const lines = ["    Directory: " + windowsPath(target), "", "Mode    Name", "----    ----"];
      tree[target].forEach(function (name) {
        lines.push((name.endsWith("/") ? "d----   " : "-a---   ") + name.replace("/", ""));
      });
      addLine(lines.join("\n"), "duel-terminal-pre");
    } else if (command === "type" || command === "cat") {
      const all = files();
      const target = findKey(all, resolve(arg));
      if (target) {
        addLine(all[target], "duel-terminal-pre");
      } else {
        addLine("type : Cannot find path '" + windowsPath(resolve(arg)) + "' because it does not exist.", "duel-terminal-error");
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

  // Teksta rinda ar **treknrakstu** un `kodu`; viss teksts tiek ielikts kā teksts, nevis HTML.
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

  // Ļoti vienkāršs Markdown: virsraksti ar "# ", saraksti ar "- ", pārējais - rindkopas.
  // Blakus esošas teksta rindas saplūst vienā rindkopā, tāpat kā GitHub.
  function renderMarkdown(lines) {
    const root = document.createElement("div");
    let paragraph = null;
    let list = null;
    lines.forEach(function (line) {
      const heading = line.match(/^(#{1,6}) (.*)$/);
      const item = line.match(/^- (.*)$/);
      if (!line.trim()) {
        paragraph = null;
        list = null;
      } else if (heading) {
        const element = document.createElement("h" + (heading[1].length + 2));
        appendInline(element, heading[2]);
        root.appendChild(element);
        paragraph = null;
        list = null;
      } else if (item) {
        if (!list) {
          list = document.createElement("ul");
          root.appendChild(list);
        }
        const li = document.createElement("li");
        appendInline(li, item[1]);
        list.appendChild(li);
        paragraph = null;
      } else {
        if (!paragraph) {
          paragraph = document.createElement("p");
          root.appendChild(paragraph);
        } else {
          paragraph.appendChild(document.createTextNode(" "));
        }
        appendInline(paragraph, line);
        list = null;
      }
    });
    return root;
  }

  function showPreview() {
    viewButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.p15View === view));
    });
    variantButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.p15Variant === variant));
    });
    preview.textContent = "";
    if (view === "markdown") {
      preview.className = "md-source";
      preview.textContent = readmeText();
    } else {
      preview.className = "md-preview";
      preview.appendChild(renderMarkdown(readmeText().split("\n")));
    }
  }

  p15Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      submit(chip.dataset.p15Command);
    });
  });

  viewButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      view = button.dataset.p15View;
      showPreview();
    });
  });

  variantButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      variant = button.dataset.p15Variant;
      showPreview();
    });
  });

  promptLabel.textContent = promptText();
  runCommand("python uzdevumi/15.py");
  showPreview();
}

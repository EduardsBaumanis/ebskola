"use strict";

// 1.2 piemērs: VS Code terminālis ar gatavo 12.py mapē python_darbi.
// Saprot tikai dažas komandas: python, py, dir, type, cls, help.
// Pogas maina vienu faila 12.py rindu, lai parādītu biežākās 3. uzdevuma kļūdas.
const p12Form = document.getElementById("p12-terminal-form");

if (p12Form) {
  const input = document.getElementById("p12-terminal-input");
  const output = document.getElementById("p12-terminal-output");
  const chips = document.querySelectorAll("[data-p12-command]");
  const variantButtons = document.querySelectorAll("[data-p12-variant]");
  const folder = "C:\\Users\\skolens\\Desktop\\python_darbi";
  const prompt = "PS " + folder + ">";
  const repo = "programmesana-pamatkurss";

  // Katrai versijai: lietotājvārds un vai saites rindā ir burts f.
  const variants = {
    labs: { user: "janis-programmetajs", f: true },
    bezf: { user: "janis-programmetajs", f: false },
    tavs: { user: "tavs_vards", f: true }
  };

  let variant = "labs";

  function fileLines() {
    const v = variants[variant];
    return [
      "lietotajvards = \"" + v.user + "\"",
      "kratuve = \"" + repo + "\"",
      "saite = " + (v.f ? "f" : "") + "\"https://github.com/{lietotajvards}/{kratuve}\"",
      "print(saite)"
    ];
  }

  function runFile(name) {
    if (name === "11.py") { return "Sveika, pasaule!"; }
    const v = variants[variant];
    return v.f ? "https://github.com/" + v.user + "/" + repo : "https://github.com/{lietotajvards}/{kratuve}";
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(prompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "");
    const file = arg.toLowerCase();

    if (command === "help") {
      addLine("Izmēģini: python 12.py · type 12.py · python 11.py · dir · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-V") {
        addLine("Python 3.12.1", "duel-terminal-line");
      } else if (!arg) {
        addLine("Piemērā palaid failu, piemēram: python 12.py", "duel-terminal-note");
      } else if (file === "11.py" || file === "12.py") {
        addLine(runFile(file), "duel-terminal-pre");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (folder + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "dir" || command === "ls") {
      if (arg && arg !== ".") {
        addLine("dir : Cannot find path '" + folder + "\\" + arg + "' because it does not exist.", "duel-terminal-error");
        return;
      }
      addLine(["    Directory: " + folder, "", "Mode    Name", "----    ----", "-a---   11.py", "-a---   12.py"].join("\n"), "duel-terminal-pre");
    } else if (command === "type" || command === "cat") {
      if (file === "12.py") {
        addLine(fileLines().join("\n"), "duel-terminal-pre");
      } else if (file === "11.py") {
        addLine("print(\"Sveika, pasaule!\")", "duel-terminal-pre");
      } else {
        addLine("type : Cannot find path '" + folder + "\\" + arg + "' because it does not exist.", "duel-terminal-error");
      }
    } else {
      addLine("Šis piemērs saprot tikai komandas python, dir, type, cls un help.", "duel-terminal-error");
    }
  }

  function submit(command) {
    runCommand(command);
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  function setVariant(name) {
    variant = name;
    variantButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.p12Variant === name));
    });
    submit("python 12.py");
  }

  p12Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      submit(chip.dataset.p12Command);
    });
  });

  variantButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      setVariant(button.dataset.p12Variant);
    });
  });

  document.getElementById("p12-terminal-prompt").textContent = "PS ...\\python_darbi>";
  runCommand("type 12.py");
  runCommand("python 12.py");
}

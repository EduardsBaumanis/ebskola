"use strict";

// 1.1 piemērs: VS Code terminālis ar gatavo 11.py mapē python_darbi.
// Saprot tikai dažas komandas: python, py, dir, type, cls, help.
// Pogas "1. rinda" nomaina faila pirmo rindu, lai parādītu 3. uzdevuma kļūdas.
const p11Form = document.getElementById("p11-terminal-form");

if (p11Form) {
  const input = document.getElementById("p11-terminal-input");
  const output = document.getElementById("p11-terminal-output");
  const chips = document.querySelectorAll("[data-p11-command]");
  const variantButtons = document.querySelectorAll("[data-p11-variant]");
  const folder = "C:\\Users\\skolens\\Desktop\\python_darbi";
  const prompt = "PS " + folder + ">";

  // Faila 11.py pirmā rinda: pareiza un divas 3. uzdevuma "salauztās" versijas.
  const variants = {
    labs: "print(\"Sveika, pasaule!\")",
    pedina: "print(\"Sveika, pasaule!)",
    prnt: "prnt(\"Sveika, pasaule!\")"
  };

  // Pārējās rindas ir no papildu uzdevuma (20-20-20 noteikums).
  const restOfFile = [
    "",
    "# 20-20-20 noteikums: ik pēc 20 minūtēm 20 sekundes skatos",
    "# uz kaut ko vismaz 6 metru (20 pēdu) attālumā, lai acis atpūšas."
  ];

  let variant = "labs";

  function fileText() {
    return [variants[variant]].concat(restOfFile).join("\n");
  }

  function runFile() {
    const filePath = folder + "\\11.py";
    if (variant === "labs") {
      return { text: "Sveika, pasaule!", className: "duel-terminal-pre" };
    }
    if (variant === "pedina") {
      return {
        text: [
          "  File \"" + filePath + "\", line 1",
          "    " + variants.pedina,
          "          ^",
          "SyntaxError: unterminated string literal (detected at line 1)"
        ].join("\n"),
        className: "duel-terminal-pre duel-terminal-error"
      };
    }
    return {
      text: [
        "Traceback (most recent call last):",
        "  File \"" + filePath + "\", line 1, in <module>",
        "    " + variants.prnt,
        "    ^^^^",
        "NameError: name 'prnt' is not defined. Did you mean: 'print'?"
      ].join("\n"),
      className: "duel-terminal-pre duel-terminal-error"
    };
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

    if (command === "help") {
      addLine("Izmēģini: python --version · python 11.py · type 11.py · dir · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-V") {
        addLine("Python 3.12.1", "duel-terminal-line");
      } else if (!arg) {
        addLine("Piemērā palaid failu, piemēram: python 11.py", "duel-terminal-note");
      } else if (arg.toLowerCase() === "11.py") {
        const result = runFile();
        addLine(result.text, result.className);
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (folder + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "dir" || command === "ls") {
      if (arg && arg !== ".") {
        addLine("dir : Cannot find path '" + folder + "\\" + arg + "' because it does not exist.", "duel-terminal-error");
        return;
      }
      addLine(["    Directory: " + folder, "", "Mode    Name", "----    ----", "-a---   11.py"].join("\n"), "duel-terminal-pre");
    } else if (command === "type" || command === "cat") {
      if (arg.toLowerCase() === "11.py") {
        addLine(fileText(), "duel-terminal-pre");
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
      button.setAttribute("aria-pressed", String(button.dataset.p11Variant === name));
    });
    submit("python 11.py");
  }

  p11Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      submit(chip.dataset.p11Command);
    });
  });

  variantButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      setVariant(button.dataset.p11Variant);
    });
  });

  document.getElementById("p11-terminal-prompt").textContent = "PS ...\\python_darbi>";
  runCommand("python --version");
  runCommand("python 11.py");
}

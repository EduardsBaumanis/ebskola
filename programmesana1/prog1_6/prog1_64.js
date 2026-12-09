"use strict";

// 6.4 piemērs: gatavais 64.py un fails 64_scores.json, kas saglabājas starp palaišanām
// (lasīt → mainīt → rakstīt). Pogas maina 64.py rindas, bet to nepalaiž: katra palaišana
// pievieno failam rezultātu, tāpēc to dara tikai komanda python 64.py.
// Terminālis saprot: python, py, type, dir, del, cls, help.
const p64Form = document.getElementById("p64-terminal-form");

if (p64Form) {
  const input = document.getElementById("p64-terminal-input");
  const output = document.getElementById("p64-terminal-output");
  const chips = document.querySelectorAll("[data-p64-command]");
  const setButtons = document.querySelectorAll("[data-p64-set]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\64.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const fileName = "64_scores.json";

  const state = {
    vards: "Drosmīgais",
    punkti: "120",
    tryblok: "ja",    // ja: FileNotFoundError tiek noķerts
    reverse: "True",  // True vai False
    top5: "ja",       // ja: top = top[:5] pirms saglabāšanas
    dublikati: "ja"   // ja: papildu uzdevuma pārbaude, vai vārds jau ir sarakstā
  };
  let scores = null;  // 64_scores.json saturs (saraksts ar [vards, punkti]) vai null, ja faila nav

  function code() {
    const lines = ["import json", ""];
    if (state.tryblok === "ja") {
      lines.push(
        "try:",
        "    with open(\"64_scores.json\", \"r\", encoding=\"utf-8\") as f:",
        "        top = json.load(f)",
        "except FileNotFoundError:",
        "    top = []"
      );
    } else {
      lines.push(
        "with open(\"64_scores.json\", \"r\", encoding=\"utf-8\") as f:",
        "    top = json.load(f)"
      );
    }
    lines.push("print(top)", "", "jauns = {\"vards\": \"" + state.vards + "\", \"punkti\": " + state.punkti + "}", "");
    if (state.dublikati === "ja") {
      lines.push(
        "atrasts = False",
        "for ieraksts in top:",
        "    if ieraksts[\"vards\"] == jauns[\"vards\"]:",
        "        atrasts = True",
        "        if jauns[\"punkti\"] > ieraksts[\"punkti\"]:",
        "            ieraksts[\"punkti\"] = jauns[\"punkti\"]",
        "if not atrasts:",
        "    top.append(jauns)"
      );
    } else {
      lines.push("top.append(jauns)");
    }
    lines.push("", "top.sort(key=lambda x: x[\"punkti\"], reverse=" + state.reverse + ")");
    if (state.top5 === "ja") { lines.push("top = top[:5]"); }
    lines.push(
      "",
      "with open(\"64_scores.json\", \"w\", encoding=\"utf-8\") as f:",
      "    json.dump(top, f, indent=4)",
      "",
      "for nr, ieraksts in enumerate(top[:5], 1):",
      "    print(f\"{nr}. {ieraksts['vards']} - {ieraksts['punkti']}\")"
    );
    return lines;
  }

  // json.dump(top, f, indent=4) bez ensure_ascii=False: garumzīmes kļūst par \uXXXX.
  function jsonText(list) {
    if (!list.length) { return "[]"; }
    const ascii = function (text) {
      return text.replace(/[^\x00-\x7f]/g, function (ch) { return "\\u" + ch.charCodeAt(0).toString(16).padStart(4, "0"); });
    };
    return "[\n" + list.map(function (item) {
      return "    {\n        \"vards\": \"" + ascii(item[0]) + "\",\n        \"punkti\": " + item[1] + "\n    }";
    }).join(",\n") + "\n]";
  }

  function pyList(list) {
    return "[" + list.map(function (item) { return "{'vards': '" + item[0] + "', 'punkti': " + item[1] + "}"; }).join(", ") + "]";
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function runProgram() {
    let top;
    if (scores === null) {
      if (state.tryblok !== "ja") {
        const text = "with open(\"64_scores.json\", \"r\", encoding=\"utf-8\") as f:";
        addLine([
          "Traceback (most recent call last):",
          "  File \"" + filePath + "\", line 3, in <module>",
          "    " + text,
          "    " + " ".repeat(5) + "^".repeat(text.indexOf(" as f:") - 5),
          "FileNotFoundError: [Errno 2] No such file or directory: '" + fileName + "'"
        ].join("\n"), "duel-terminal-pre duel-terminal-error");
        return;
      }
      top = [];
    } else {
      top = scores.map(function (item) { return item.slice(); });
    }
    const printed = [pyList(top)];
    const jauns = [state.vards, Number(state.punkti)];
    if (state.dublikati === "ja") {
      let atrasts = false;
      top.forEach(function (item) {
        if (item[0] === jauns[0]) {
          atrasts = true;
          if (jauns[1] > item[1]) { item[1] = jauns[1]; }
        }
      });
      if (!atrasts) { top.push(jauns); }
    } else {
      top.push(jauns);
    }
    // Python sort ir stabils: vienādiem punktiem paliek iepriekšējā secība (arī ar reverse=True).
    top.sort(state.reverse === "True" ? function (a, b) { return b[1] - a[1]; } : function (a, b) { return a[1] - b[1]; });
    if (state.top5 === "ja") { top = top.slice(0, 5); }
    scores = top;
    top.slice(0, 5).forEach(function (item, index) {
      printed.push((index + 1) + ". " + item[0] + " - " + item[1]);
    });
    addLine(printed.join("\n"), "duel-terminal-pre");
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "").toLowerCase();

    if (command === "help") {
      addLine("Izmēģini: python 64.py · type 64_scores.json · type 64.py · del 64_scores.json · dir · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "64.py") {
        runProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: python 64.py", "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "64.py") {
        addLine(code().join("\n"), "duel-terminal-pre");
      } else if (arg === fileName && scores !== null) {
        addLine(jsonText(scores), "duel-terminal-pre");
      } else {
        addLine("type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else if (command === "dir" || command === "ls") {
      const names = ["63.py", "63_pasaule.csv", "64.py"].concat(scores !== null ? [fileName] : []).concat(["README.md"]);
      addLine(["    Directory: " + root, "", "Mode    Name", "----    ----"].concat(names.map(function (name) { return "-a---   " + name; })).join("\n"), "duel-terminal-pre");
    } else if (command === "del" || command === "rm") {
      if (arg === fileName && scores !== null) {
        scores = null;
        addLine("# " + fileName + " izdzēsts. Nākamā palaišana būs kā pirmā reize.", "duel-terminal-note");
      } else if (arg === fileName) {
        addLine("del : Cannot find path '" + root + "\\" + fileName + "' because it does not exist.", "duel-terminal-error");
      } else {
        addLine("# Šajā piemērā var dzēst tikai " + fileName + ".", "duel-terminal-note");
      }
    } else {
      addLine("Šis piemērs saprot tikai komandas python, type, dir, del, cls un help.", "duel-terminal-error");
    }
  }

  function submit(text) {
    runCommand(text);
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  p64Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () { submit(chip.dataset.p64Command); });
  });

  // Pogas tikai maina 64.py; palaišana paliek skolēna ziņā.
  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const at = button.dataset.p64Set.indexOf("=");
      const key = button.dataset.p64Set.slice(0, at);
      state[key] = button.dataset.p64Set.slice(at + 1);
      setButtons.forEach(function (other) {
        if (other.dataset.p64Set.slice(0, other.dataset.p64Set.indexOf("=")) === key) {
          other.setAttribute("aria-pressed", String(other === button));
        }
      });
      const changed = key === "vards" || key === "punkti" ? "jauns = {\"vards\": \"" + state.vards + "\", \"punkti\": " + state.punkti + "}" : "64.py izmainīts";
      addLine("# " + changed + ". Palaid: python 64.py", "duel-terminal-note");
      output.scrollTop = output.scrollHeight;
    });
  });

  runCommand("python 64.py");
}

"use strict";

// 6.5 piemērs: gatavais 65.py, kas nolasa 65_scores.json, izrēķina summu, vidējo un biežumu,
// zīmē stabiņu diagrammu ar # un izdara secinājumu. Pogas maina failu, kodu vai statistiku
// un palaiž 65.py vēlreiz. Terminālis saprot: python, py, type, dir, cls, help.
const p65Form = document.getElementById("p65-terminal-form");

if (p65Form) {
  const input = document.getElementById("p65-terminal-input");
  const output = document.getElementById("p65-terminal-output");
  const chips = document.querySelectorAll("[data-p65-command]");
  const setButtons = document.querySelectorAll("[data-p65-set]");
  const addButtons = document.querySelectorAll("[data-p65-add]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\65.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const maxBar = 40;

  const scores = [
    ["Anna", 120], ["Jānis", 95], ["Eva", 145], ["Anna", 80], ["Marta", 60],
    ["Jānis", 110], ["Anna", 135], ["Eva", 70], ["Asdf", 0], ["Marta", 100]
  ];
  const startStats = [["Mežs", 15], ["Ala", 8], ["Pils", 3]];

  const state = {
    fails: "pilns",    // pilns: 10 ieraksti; tukss: []
    tiri: "ne",        // ja: ieraksts "Asdf" tiek izlaists
    parbaude: "ja",    // ja: if len(dati) > 0 pirms dalīšanas
    platums: "10"      // 10: {vieta:10}; bez: {vieta}
  };
  let stats = startStats.map(function (item) { return item.slice(); });

  function statsText() {
    return "{" + stats.map(function (item) { return "\"" + item[0] + "\": " + item[1]; }).join(", ") + "}";
  }

  function jsonText() {
    if (state.fails !== "pilns") { return "[]"; }
    return "[\n" + scores.map(function (item) {
      return "    {\"vards\": \"" + item[0] + "\", \"punkti\": " + item[1] + "}";
    }).join(",\n") + "\n]";
  }

  function code() {
    const lines = [
      "import json",
      "",
      "with open(\"65_scores.json\", \"r\", encoding=\"utf-8\") as f:",
      "    top = json.load(f)",
      "",
      "print(\"--- REZULTĀTI ---\")"
    ];
    if (state.tiri === "ja") {
      lines.push(
        "dati = []",
        "for ieraksts in top:",
        "    if ieraksts[\"vards\"] != \"Asdf\":",
        "        dati.append(ieraksts)"
      );
    } else {
      lines.push("dati = top");
    }
    lines.push(
      "",
      "kopa = 0",
      "for ieraksts in dati:",
      "    kopa += ieraksts[\"punkti\"]",
      "print(\"Summa:\", kopa)"
    );
    if (state.parbaude === "ja") {
      lines.push(
        "if len(dati) > 0:",
        "    videjais = kopa / len(dati)",
        "    print(f\"Vidējais: {videjais:.1f}\")",
        "else:",
        "    print(\"Nav datu, vidējo nevar izrēķināt\")"
      );
    } else {
      lines.push(
        "videjais = kopa / len(dati)",
        "print(f\"Vidējais: {videjais:.1f}\")"
      );
    }
    lines.push(
      "",
      "biezums = {}",
      "for ieraksts in dati:",
      "    vards = ieraksts[\"vards\"]",
      "    if vards in biezums:",
      "        biezums[vards] += 1",
      "    else:",
      "        biezums[vards] = 1",
      "for vards, skaits in biezums.items():",
      "    print(vards, skaits)",
      "",
      "statistika = " + statsText(),
      "",
      "print(\"--- LOKĀCIJU POPULARITĀTE ---\")",
      "for vieta, skaits in statistika.items():",
      "    stabins = \"#\" * skaits",
      state.platums === "10" ? "    print(f\"{vieta:10} {stabins}\")" : "    print(f\"{vieta} {stabins}\")",
      "",
      "lielaka_vieta = \"\"",
      "lielakais = 0",
      "visi = 0",
      "for vieta, skaits in statistika.items():",
      "    visi += skaits",
      "    if skaits > lielakais:",
      "        lielakais = skaits",
      "        lielaka_vieta = vieta",
      "procenti = lielakais / visi * 100",
      "print(f\"Visbiežāk: {lielaka_vieta} ({lielakais}), tas ir {procenti:.0f}% no {visi}\")",
      "if procenti > 50:",
      "    print(f\"Secinājums: vairāk nekā puse spēlētāju nonāk vietā {lielaka_vieta}.\")",
      "    print(\"Ieteikums: padarīt pārējos ceļus interesantākus.\")",
      "else:",
      "    print(\"Secinājums: neviena vieta nav vairāk par pusi, spēle ir līdzsvarota.\")",
      "",
      "print(\"--- SAKĀRTOTS ---\")",
      "for vieta, skaits in sorted(statistika.items(), key=lambda x: x[1], reverse=True):",
      "    stabins = \"#\" * skaits",
      "    print(f\"{vieta:10} {stabins}\")",
      "print(f\"{'Kopā':10} {visi}\")"
    );
    return lines;
  }

  // Python f"{x:.1f}" / f"{x:.0f}": tieši pa vidu noapaļo uz pāra cipariem.
  function fixed(x, digits) {
    const exact = x.toFixed(100);
    const cut = exact.indexOf(".") + 1 + digits;
    if (/^50*$/.test(exact.slice(cut))) {
      const kept = exact.slice(0, digits ? cut : cut - 1);
      if (Number(kept.slice(-1)) % 2 === 0) { return kept; }
    }
    return x.toFixed(digits);
  }

  function pad(text, width) {
    return text.length >= width ? text : text + " ".repeat(width - text.length);
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function runProgram() {
    const lines = code();
    const printed = ["--- REZULTĀTI ---"];
    const top = state.fails === "pilns" ? scores : [];
    const dati = state.tiri === "ja" ? top.filter(function (item) { return item[0] !== "Asdf"; }) : top;
    let kopa = 0;
    dati.forEach(function (item) { kopa += item[1]; });
    printed.push("Summa: " + kopa);
    if (dati.length > 0) {
      printed.push("Vidējais: " + fixed(kopa / dati.length, 1));
    } else if (state.parbaude === "ja") {
      printed.push("Nav datu, vidējo nevar izrēķināt");
    } else {
      const text = "videjais = kopa / len(dati)";
      addLine(printed.join("\n"), "duel-terminal-pre");
      addLine([
        "Traceback (most recent call last):",
        "  File \"" + filePath + "\", line " + (lines.indexOf(text) + 1) + ", in <module>",
        "    " + text,
        "    " + " ".repeat(11) + "~".repeat(5) + "^" + "~".repeat(10),
        "ZeroDivisionError: division by zero"
      ].join("\n"), "duel-terminal-pre duel-terminal-error");
      return;
    }
    const names = [];
    const counts = {};
    dati.forEach(function (item) {
      if (Object.prototype.hasOwnProperty.call(counts, item[0])) {
        counts[item[0]] += 1;
      } else {
        counts[item[0]] = 1;
        names.push(item[0]);
      }
    });
    names.forEach(function (name) { printed.push(name + " " + counts[name]); });

    printed.push("--- LOKĀCIJU POPULARITĀTE ---");
    stats.forEach(function (item) {
      printed.push((state.platums === "10" ? pad(item[0], 10) : item[0]) + " " + "#".repeat(item[1]));
    });
    let lielakaVieta = "";
    let lielakais = 0;
    let visi = 0;
    stats.forEach(function (item) {
      visi += item[1];
      if (item[1] > lielakais) {
        lielakais = item[1];
        lielakaVieta = item[0];
      }
    });
    const procenti = lielakais / visi * 100;
    printed.push("Visbiežāk: " + lielakaVieta + " (" + lielakais + "), tas ir " + fixed(procenti, 0) + "% no " + visi);
    if (procenti > 50) {
      printed.push("Secinājums: vairāk nekā puse spēlētāju nonāk vietā " + lielakaVieta + ".");
      printed.push("Ieteikums: padarīt pārējos ceļus interesantākus.");
    } else {
      printed.push("Secinājums: neviena vieta nav vairāk par pusi, spēle ir līdzsvarota.");
    }
    printed.push("--- SAKĀRTOTS ---");
    // Python sorted ir stabils arī ar reverse=True: vienādiem skaitļiem paliek sākotnējā secība.
    stats.slice().sort(function (a, b) { return b[1] - a[1]; }).forEach(function (item) {
      printed.push(pad(item[0], 10) + " " + "#".repeat(item[1]));
    });
    printed.push(pad("Kopā", 10) + " " + visi);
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
      addLine("Izmēģini: python 65.py · type 65.py · type 65_scores.json · dir · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "65.py") {
        runProgram();
      } else if (!arg) {
        addLine("Piemērā palaid failu: python 65.py", "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "65.py") {
        addLine(code().join("\n"), "duel-terminal-pre");
      } else if (arg === "65_scores.json") {
        addLine(jsonText(), "duel-terminal-pre");
      } else {
        addLine("type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else if (command === "dir" || command === "ls") {
      const names = ["64.py", "64_scores.json", "65.py", "65_scores.json", "README.md"];
      addLine(["    Directory: " + root, "", "Mode    Name", "----    ----"].concat(names.map(function (name) { return "-a---   " + name; })).join("\n"), "duel-terminal-pre");
    } else {
      addLine("Šis piemērs saprot tikai komandas python, type, dir, cls un help.", "duel-terminal-error");
    }
  }

  function submit(text) {
    runCommand(text);
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  p65Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () { submit(chip.dataset.p65Command); });
  });

  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const at = button.dataset.p65Set.indexOf("=");
      const key = button.dataset.p65Set.slice(0, at);
      state[key] = button.dataset.p65Set.slice(at + 1);
      setButtons.forEach(function (other) {
        if (other.dataset.p65Set.slice(0, other.dataset.p65Set.indexOf("=")) === key) {
          other.setAttribute("aria-pressed", String(other === button));
        }
      });
      if (key === "fails") { addLine("# 65_scores.json: " + (state.fails === "pilns" ? "10 ieraksti" : "[]"), "duel-terminal-note"); }
      submit("python 65.py");
    });
  });

  // Statistikas pogas: "Mežs=1" pieskaita 1 Mežam, "reset" atjauno sākuma vērtības.
  addButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const value = button.dataset.p65Add;
      if (value === "reset") {
        stats = startStats.map(function (item) { return item.slice(); });
      } else {
        const at = value.indexOf("=");
        const item = stats.find(function (row) { return row[0] === value.slice(0, at); });
        const next = item[1] + Number(value.slice(at + 1));
        if (next > maxBar) {
          addLine("# Piemērā stabiņš var būt līdz " + maxBar + " simboliem. Nospied \"Atjaunot\".", "duel-terminal-note");
          output.scrollTop = output.scrollHeight;
          return;
        }
        item[1] = next;
      }
      addLine("# statistika = " + statsText(), "duel-terminal-note");
      submit("python 65.py");
    });
  });

  runCommand("python 65.py");
}

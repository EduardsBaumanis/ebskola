"use strict";

// 5.4 piemērs: aptaujas atbilžu kopsavilkums un uzdevumi/54.py, kurā tās pārrakstītas
// Python sarakstā un vārdnīcās. Pogas "+1" pievieno balsi; tad 54.py dati tiek pārrakstīti
// (TOP 3 saraksts un balsu vārdnīca) un fails palaists vēlreiz.
// Terminālis saprot: python, py, type, cls, help.
const p54Form = document.getElementById("p54-terminal-form");

if (p54Form) {
  const input = document.getElementById("p54-terminal-input");
  const output = document.getElementById("p54-terminal-output");
  const summary = document.getElementById("p54-summary-output");
  const chips = document.querySelectorAll("[data-p54-command]");
  const voteButtons = document.querySelectorAll("[data-p54-vote]");
  const resetButtons = document.querySelectorAll("[data-p54-reset]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const maxVotes = 30;

  const startVotes = [["zobens", 6], ["loks", 3], ["burvju nūjiņa", 4], ["vairogs", 2]];
  const ieteikumi = [["R1", "Pievieno pūķi"], ["R2", "Vairāk līmeņu"], ["R3", "Dārgumu lādes"]];
  let votes = startVotes.map(function (pair) { return pair.slice(); });

  function addLine(target, text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    target.appendChild(line);
  }

  // Trīs populārākās atbildes; vienādam balsu skaitam paliek atbilžu secība.
  function top3() {
    return votes.map(function (pair, index) { return [pair[0], pair[1], index]; })
      .sort(function (a, b) { return b[1] - a[1] || a[2] - b[2]; })
      .slice(0, 3)
      .map(function (item) { return item[0]; });
  }

  // Python f"{x:.0f}": tuvākais vesels; tieši pa vidu — uz pāra skaitli.
  function fixed0(x) {
    const exact = x.toFixed(100);
    const dot = exact.indexOf(".");
    if (/^50*$/.test(exact.slice(dot + 1))) {
      const down = Math.floor(x);
      return String(down % 2 === 0 ? down : down + 1);
    }
    return x.toFixed(0);
  }

  function code() {
    return [
      "# Aptaujas jautājumi:",
      "# 1. Kuru rīku tavs varonis ņemtu līdzi? (zobens / loks / burvju nūjiņa / vairogs) - skaitāms",
      "# 2. Cik bieži tu spēlē datorspēles? (katru dienu / dažreiz / gandrīz nekad) - skaitāms",
      "# 3. Kāda grūtības pakāpe tev patīk? (viegla / vidēja / grūta) - skaitāms",
      "# 4. Ko tu pievienotu spēlei? - teksts",
      "# 5. Kas tev spēlēs visvairāk traucē? - teksts",
      "",
      "popularakie_riki = [" + top3().map(function (name) { return "\"" + name + "\""; }).join(", ") + "]",
      "ieteikumi = {" + ieteikumi.map(function (pair) { return "\"" + pair[0] + "\": \"" + pair[1] + "\""; }).join(", ") + "}",
      "",
      "print(\"TOP 3 rīki:\")",
      "for riks in popularakie_riki:",
      "    print(riks)",
      "",
      "print(\"Ieteikumi:\")",
      "for respondents, ieteikums in ieteikumi.items():",
      "    print(f\"{respondents}: {ieteikums}\")",
      "",
      "balsis = {" + votes.map(function (pair) { return "\"" + pair[0] + "\": " + pair[1]; }).join(", ") + "}",
      "kopa = 0",
      "for atbilde, skaits in balsis.items():",
      "    kopa += skaits",
      "print(f\"Balsis kopā: {kopa}\")",
      "for atbilde, skaits in balsis.items():",
      "    procenti = skaits / kopa * 100",
      "    print(f\"{atbilde}: {procenti:.0f}%\")"
    ];
  }

  function runProgram() {
    const printed = ["TOP 3 rīki:"].concat(top3());
    printed.push("Ieteikumi:");
    ieteikumi.forEach(function (pair) { printed.push(pair[0] + ": " + pair[1]); });
    const kopa = votes.reduce(function (sum, pair) { return sum + pair[1]; }, 0);
    printed.push("Balsis kopā: " + kopa);
    let total = 0;
    votes.forEach(function (pair) {
      const text = fixed0(pair[1] / kopa * 100);
      total += Number(text);
      printed.push(pair[0] + ": " + text + "%");
    });
    addLine(output, printed.join("\n"), "duel-terminal-pre");
    addLine(output, "# Noapaļotie procenti kopā: " + total + (total === 100 ? "" : " (noapaļošanas dēļ ne tieši 100)"), "duel-terminal-note");
  }

  function showSummary() {
    summary.textContent = "";
    const kopa = votes.reduce(function (sum, pair) { return sum + pair[1]; }, 0);
    addLine(summary, "1. Kuru rīku tavs varonis ņemtu līdzi? (" + kopa + " atbildes)", "duel-terminal-note");
    const width = Math.max.apply(null, votes.map(function (pair) { return pair[0].length; }));
    addLine(summary, votes.map(function (pair) {
      return pair[0] + " ".repeat(width - pair[0].length + 2) + "█".repeat(pair[1]) + " " + pair[1];
    }).join("\n"), "duel-terminal-pre");
    addLine(summary, "4. Ko tu pievienotu spēlei? (brīvs teksts)", "duel-terminal-note");
    addLine(summary, ieteikumi.map(function (pair) { return pair[0] + "  " + pair[1]; }).join("\n"), "duel-terminal-pre");
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(output, shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "").toLowerCase();

    if (command === "help") {
      addLine(output, "Izmēģini: python uzdevumi/54.py · type uzdevumi/54.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine(output, "Python 3.12.1");
      } else if (arg === "uzdevumi/54.py") {
        runProgram();
      } else if (!arg) {
        addLine(output, "Piemērā palaid failu: python uzdevumi/54.py", "duel-terminal-note");
      } else {
        addLine(output, "C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "uzdevumi/54.py") {
        addLine(output, code().join("\n"), "duel-terminal-pre");
      } else {
        addLine(output, "type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else {
      addLine(output, "Šis piemērs saprot tikai komandas python, type, cls un help.", "duel-terminal-error");
    }
  }

  function submit(text) {
    runCommand(text);
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  p54Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      submit(chip.dataset.p54Command);
    });
  });

  voteButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const pair = votes.find(function (item) { return item[0] === button.dataset.p54Vote; });
      if (pair[1] >= maxVotes) {
        addLine(output, "# Piemērā katrai atbildei ne vairāk kā " + maxVotes + " balsis.", "duel-terminal-note");
        output.scrollTop = output.scrollHeight;
        return;
      }
      pair[1] += 1;
      showSummary();
      addLine(output, "# Jauna atbilde: " + pair[0] + ". 54.py datus pārraksta no kopsavilkuma.", "duel-terminal-note");
      submit("python uzdevumi/54.py");
    });
  });

  resetButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      votes = startVotes.map(function (pair) { return pair.slice(); });
      showSummary();
      submit("python uzdevumi/54.py");
    });
  });

  showSummary();
  runCommand("python uzdevumi/54.py");
}

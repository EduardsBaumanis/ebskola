"use strict";

// 2.5 piemērs: skaitļu duelīša plāns uzdevumi/25_plans.md un formulas pārbaude uzdevumi/25.py.
// Panelis rāda plānu kā Markdown pierakstu vai noformētu (tāpat kā GitHub).
// Terminālis (python, py, type, cls, help) palaiž 25.py ar izvēlēto testa komplektu.
const p25Form = document.getElementById("p25-terminal-form");

if (p25Form) {
  const input = document.getElementById("p25-terminal-input");
  const output = document.getElementById("p25-terminal-output");
  const chips = document.querySelectorAll("[data-p25-command]");
  const testButtons = document.querySelectorAll("[data-p25-test]");
  const viewButtons = document.querySelectorAll("[data-p25-view]");
  const preview = document.getElementById("p25-preview");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";

  const plan = [
    "# Skaitļu duelīša plāns",
    "",
    "## Ievade",
    "",
    "1. Pajautāt varoņa vārdu.",
    "2. Pajautāt uzbrukuma spēku (vesels skaitlis).",
    "3. Pajautāt veiksmes koeficientu (daļskaitlis).",
    "",
    "## Apstrāde",
    "",
    "4. Izrēķināt pamata punktus: spēks kvadrātā.",
    "5. Izrēķināt punktus: pamata punkti reiz veiksme.",
    "6. Izrēķināt zvaigznes: cik pilnu desmitu ir pamata punktos.",
    "7. Izrēķināt atlikumu: cik pamata punktu paliek pāri.",
    "",
    "## Izvade",
    "",
    "8. Parādīt varoņa vārdu un punktus.",
    "9. Parādīt zvaigznes un atlikumu.",
    "",
    "## Mainīgie",
    "",
    "| Mainīgais | Tips | Ko glabā |",
    "|---|---|---|",
    "| speletaja_vards | str | varoņa vārds no input() |",
    "| speks | int | uzbrukuma spēks no input() |",
    "| veiksme | float | veiksmes koeficients no input() |",
    "| pamata_punkti | int | izrēķināts: spēks kvadrātā |",
    "| punkti | float | izrēķināts: pamata punkti reiz veiksme |",
    "| zvaigznes | int | izrēķināts: pilnie desmiti |",
    "| atlikums | int | izrēķināts: kas paliek pāri |",
    "",
    "## Formula",
    "",
    "- `pamata_punkti = speks ** 2`",
    "- `punkti = pamata_punkti * veiksme`",
    "- `zvaigznes = pamata_punkti // 10`",
    "- `atlikums = pamata_punkti % 10`",
    "",
    "## Pārbaude ar roku",
    "",
    "| Tests | speks | veiksme | pamata_punkti | punkti | zvaigznes | atlikums |",
    "|---|---|---|---|---|---|---|",
    "| mazs | 3 | 2.0 | 9 | 18.0 | 0 | 9 |",
    "| vidējs | 7 | 1.5 | 49 | 73.5 | 4 | 9 |",
    "| liels | 10 | 0.8 | 100 | 80.0 | 10 | 0 |",
    "",
    "Dators (`25.py`) visos trīs testos deva tos pašus skaitļus.",
    "",
    "## Secinājums",
    "",
    "Formulu vērts pārbaudīt pirms visas programmas, jo kļūdu vienā aprēķina rindā ir vieglāk atrast nekā programmā ar ievadi un izvadi."
  ];

  const tests = {
    mazs: { name: "mazais", vards: "Ezis", speks: "3", veiksme: "2.0", out: "pamata_punkti: 9, punkti: 18.0, zvaigznes: 0, atlikums: 9" },
    videjs: { name: "vidējais", vards: "Lācis", speks: "7", veiksme: "1.5", out: "pamata_punkti: 49, punkti: 73.5, zvaigznes: 4, atlikums: 9" },
    liels: { name: "lielais", vards: "Vilks", speks: "10", veiksme: "0.8", out: "pamata_punkti: 100, punkti: 80.0, zvaigznes: 10, atlikums: 0" }
  };

  let test = "videjs";
  let view = "preview";

  function code() {
    const t = tests[test];
    return [
      "# 1. Pajautāt varoņa vārdu.",
      "# 2. Pajautāt uzbrukuma spēku (vesels skaitlis).",
      "# 3. Pajautāt veiksmes koeficientu (daļskaitlis).",
      "# 4. Izrēķināt pamata punktus: spēks kvadrātā.",
      "# 5. Izrēķināt punktus: pamata punkti reiz veiksme.",
      "# 6. Izrēķināt zvaigznes: cik pilnu desmitu ir pamata punktos.",
      "# 7. Izrēķināt atlikumu: cik pamata punktu paliek pāri.",
      "# 8. Parādīt varoņa vārdu un punktus.",
      "# 9. Parādīt zvaigznes un atlikumu.",
      "",
      "# Pagaidām cietkodēti skaitļi input() vietā (" + t.name + " tests)",
      "speletaja_vards = \"" + t.vards + "\"",
      "speks = " + t.speks,
      "veiksme = " + t.veiksme,
      "",
      "pamata_punkti = speks ** 2",
      "punkti = pamata_punkti * veiksme",
      "zvaigznes = pamata_punkti // 10",
      "atlikums = pamata_punkti % 10",
      "",
      "print(f\"pamata_punkti: {pamata_punkti}, punkti: {punkti}, zvaigznes: {zvaigznes}, atlikums: {atlikums}\")"
    ];
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  // Teksts ar **treknrakstu** un `kodu`; viss tiek ielikts kā teksts, nevis HTML.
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

  function cells(line) {
    return line.replace(/^\||\|$/g, "").split("|").map(function (cell) { return cell.trim(); });
  }

  // Vienkāršs Markdown: virsraksti, numurēti un parasti saraksti, tabulas un rindkopas.
  function renderMarkdown(lines) {
    const rootElement = document.createElement("div");
    let block = null;     // pašreizējais <p>, <ol> vai <ul>
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      const heading = line.match(/^(#{1,6}) (.*)$/);
      const numbered = line.match(/^(\d+)\. (.*)$/);
      const bullet = line.match(/^- (.*)$/);
      if (!line.trim()) {
        block = null;
      } else if (heading) {
        const element = document.createElement("h" + Math.min(heading[1].length + 2, 6));
        appendInline(element, heading[2]);
        rootElement.appendChild(element);
        block = null;
      } else if (line.charAt(0) === "|" && i + 1 < lines.length && /^\|[-|\s:]+\|$/.test(lines[i + 1])) {
        const table = document.createElement("table");
        const head = table.appendChild(document.createElement("thead")).appendChild(document.createElement("tr"));
        cells(line).forEach(function (cell) { appendInline(head.appendChild(document.createElement("th")), cell); });
        const body = table.appendChild(document.createElement("tbody"));
        i += 2;
        while (i < lines.length && lines[i].charAt(0) === "|") {
          const row = body.appendChild(document.createElement("tr"));
          cells(lines[i]).forEach(function (cell) { appendInline(row.appendChild(document.createElement("td")), cell); });
          i += 1;
        }
        const scroll = document.createElement("div");
        scroll.className = "table-scroll";
        scroll.appendChild(table);
        rootElement.appendChild(scroll);
        block = null;
        continue;
      } else if (numbered || bullet) {
        const tag = numbered ? "ol" : "ul";
        if (!block || block.tagName !== tag.toUpperCase()) {
          block = document.createElement(tag);
          if (numbered && numbered[1] !== "1") { block.setAttribute("start", numbered[1]); }
          rootElement.appendChild(block);
        }
        appendInline(block.appendChild(document.createElement("li")), numbered ? numbered[2] : bullet[1]);
      } else {
        if (!block || block.tagName !== "P") {
          block = document.createElement("p");
          rootElement.appendChild(block);
        } else {
          block.appendChild(document.createTextNode(" "));
        }
        appendInline(block, line);
      }
      i += 1;
    }
    return rootElement;
  }

  function showPlan() {
    viewButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.p25View === view));
    });
    preview.textContent = "";
    if (view === "markdown") {
      preview.className = "md-source";
      preview.textContent = plan.join("\n");
    } else {
      preview.className = "md-preview";
      preview.appendChild(renderMarkdown(plan));
    }
  }

  function runCommand(raw) {
    const text = raw.trim().replace(/\\/g, "/").replace(/\s+/g, " ");
    addLine(shellPrompt + " " + raw.trim(), "duel-terminal-command");
    if (!text) { return; }
    const space = text.indexOf(" ");
    const command = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const arg = space === -1 ? "" : text.slice(space + 1).replace(/^["']|["']$/g, "").replace(/^\.\//, "").toLowerCase();

    if (command === "help") {
      addLine("Izmēģini: python uzdevumi/25.py · type uzdevumi/25.py · type uzdevumi/25_plans.md · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "uzdevumi/25.py") {
        addLine(tests[test].out, "duel-terminal-pre");
      } else if (!arg) {
        addLine("Piemērā palaid failu: python uzdevumi/25.py", "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "uzdevumi/25.py") {
        addLine(code().join("\n"), "duel-terminal-pre");
      } else if (arg === "uzdevumi/25_plans.md") {
        addLine(plan.join("\n"), "duel-terminal-pre");
      } else {
        addLine("type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else {
      addLine("Šis piemērs saprot tikai komandas python, type, cls un help.", "duel-terminal-error");
    }
  }

  function submit(command) {
    runCommand(command);
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  p25Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      submit(chip.dataset.p25Command);
    });
  });

  testButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      test = button.dataset.p25Test;
      testButtons.forEach(function (other) {
        other.setAttribute("aria-pressed", String(other === button));
      });
      submit("python uzdevumi/25.py");
    });
  });

  viewButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      view = button.dataset.p25View;
      showPlan();
    });
  });

  showPlan();
  runCommand("python uzdevumi/25.py");
}

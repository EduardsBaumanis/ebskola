"use strict";

// 7.2 piemērs: Google Drive koplietošanas iestatījumi mapei "7.2 Projekts" un failam
// "Projekta apraksts.pdf", GitHub krātuves redzamība un līdzstrādnieks, pārbaude pārī un
// privātajā logā un README.md tabula, kuras aile "Faktiski" aizpildās tikai pēc pārbaudes.
const p72Share = document.getElementById("p72-share");

if (p72Share) {
  const log = document.getElementById("p72-log");
  const preview = document.getElementById("p72-preview");
  const controls = {
    biedrs: document.getElementById("p72-biedrs"),
    skolotajs: document.getElementById("p72-skolotajs"),
    mapeAccess: document.getElementById("p72-mape-access"),
    mapeRole: document.getElementById("p72-mape-role"),
    pdfAccess: document.getElementById("p72-pdf-access"),
    pdfRole: document.getElementById("p72-pdf-role"),
    pdfDownload: document.getElementById("p72-pdf-download"),
    github: document.getElementById("p72-github"),
    collab: document.getElementById("p72-collab")
  };
  const testButtons = document.querySelectorAll("[data-p72-test]");
  const viewButtons = document.querySelectorAll("[data-p72-view]");
  const ROLES = ["Viewer", "Commenter", "Editor"];

  // README tabulas rindas: [kas, darbība, gaidīts]; faktiskais rezultāts nāk no pārbaudes.
  const rows = [
    ["biedrs-raksta", "Komandas biedrs (Editor)", "raksta dokumentā", "var"],
    ["skolotajs-raksta", "Skolotājs (Commenter)", "raksta dokumentā", "tikai ieteikums"],
    ["skolotajs-komente", "Skolotājs (Commenter)", "pievieno komentāru", "var"],
    ["saite-pdf", "Ikviens ar saiti", "atver PDF", "var"],
    ["saite-lejupielade", "Ikviens ar saiti", "lejupielādē PDF", "nevar"],
    ["saite-mape", "Ikviens ar saiti", "atver mapi", "nevar"],
    ["github", "Ikviens", "lasa manu GitHub krātuvi", "var"]
  ];
  let faktiski = {};
  let lejupieladeBijaVar = false;
  let view = "preview";

  function rank(role) { return ROLES.indexOf(role); }

  // Labākā loma, kas cilvēkam ir: paša loma vai saites loma, ja mapei ir "Anyone with the link".
  function personRole(own) {
    let best = rank(own);
    if (controls.mapeAccess.value === "anyone") { best = Math.max(best, rank(controls.mapeRole.value)); }
    return ROLES[best];
  }

  // Svešiniekam PDF loma: no faila saites vai no mapes saites (fails mapē to manto); null, ja nevar atvērt.
  function strangerPdfRole() {
    let best = -1;
    if (controls.pdfAccess.value === "anyone") { best = rank(controls.pdfRole.value); }
    if (controls.mapeAccess.value === "anyone") { best = Math.max(best, rank(controls.mapeRole.value)); }
    return best === -1 ? null : ROLES[best];
  }

  function writeResult(who, own) {
    const role = personRole(own);
    if (role === "Editor") { return ["var", who + " ieraksta tekstu: tas parādās parastā krāsā, un versiju vēsturē redzams viņa vārds."]; }
    if (role === "Commenter") { return ["tikai ieteikums", who + " ieraksta tekstu: tas parādās krāsains, kā ieteikums (Suggesting), ko pieņems vai noraidīs īpašnieks."]; }
    return ["nevar", who + " mēģina rakstīt: augšā ir View only, un teksts nemainās."];
  }

  // Katra pārbaude atgriež [rezultāts tabulai, ko cilvēks redz].
  const tests = {
    "biedrs-raksta": function () { return writeResult("Komandas biedrs", controls.biedrs.value); },
    "skolotajs-raksta": function () { return writeResult("Skolotājs", controls.skolotajs.value); },
    "skolotajs-komente": function () {
      return personRole(controls.skolotajs.value) === "Viewer"
        ? ["nevar", "Skolotājs nospiež Ctrl+Alt+M: nekas nenotiek, jo viņam ir tikai skatīšana (View only)."]
        : ["var", "Skolotājs nospiež Ctrl+Alt+M un pievieno komentāru. Tas parādās labajā malā ar viņa vārdu."];
    },
    "saite-pdf": function () {
      return strangerPdfRole() === null
        ? ["nevar", "Privātajā logā Google prasa pieteikties: You need access."]
        : ["var", "Privātajā logā PDF atveras bez pieteikšanās."];
    },
    "saite-lejupielade": function () {
      const role = strangerPdfRole();
      if (role === null) { return ["nevar", "PDF neatveras vispār, tāpēc lejupielādēt arī nevar."]; }
      if (role === "Editor" || controls.pdfDownload.checked) { return ["var", "Augšējā labajā stūrī ir lejupielādes ikona (bultiņa uz leju), un PDF var saglabāt."]; }
      return ["nevar", "PDF atveras, bet lejupielādes ikonas nav. (Ekrānuzņēmumu gan var uztaisīt.)", true];
    },
    "saite-mape": function () {
      return controls.mapeAccess.value === "anyone"
        ? ["var", "Privātajā logā mape atveras: redzami abi faili, arī dokuments Projekta apraksts."]
        : ["nevar", "Privātajā logā Google prasa pieteikties vai raksta, ka vajag piekļuvi."];
    },
    "github": function () {
      return controls.github.value === "public"
        ? ["var", "Privātajā logā github.com/lietotajs/programmesana-pamatkurss atveras, kods ir redzams."]
        : ["nevar", "Privātajā logā GitHub rāda 404: krātuve ir privāta, un to redz tikai īpašnieks un līdzstrādnieki."];
    }
  };

  function addLog(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    log.appendChild(line);
    log.scrollTop = log.scrollHeight;
  }

  function runTest(id) {
    const row = rows.find(function (item) { return item[0] === id; });
    const result = tests[id]();
    let fakts = result[0];
    if (id === "saite-lejupielade") {
      if (fakts === "var") { lejupieladeBijaVar = true; }
      // "pēc labojuma" tikai tad, ja lejupielādi aizliedza ⚙ ķeksītis pēc tam, kad tā bija atļauta.
      if (result[2] && lejupieladeBijaVar) { fakts = "nevar (pēc labojuma)"; }
    }
    faktiski[id] = fakts;
    const ok = fakts.split(" (")[0] === row[3];
    addLog(row[1] + " · " + row[2], "duel-terminal-command");
    addLog(result[1] + " Faktiski: " + fakts + (ok ? " ✓" : " ✗ (gaidīts: " + row[3] + ")"), ok ? "duel-terminal-result" : "duel-terminal-error");
  }

  // Papildu uzdevums: klasesbiedrs mēģina izveidot failu tavā krātuvē.
  function runCollab() {
    addLog("Klasesbiedrs · izveido tema07/sveiciens_72.txt tavā krātuvē", "duel-terminal-command");
    if (controls.collab.value === "ja") {
      addLog("Add file → Create new file → Commit changes: fails ir tavā krātuvē. Pēc Fetch origin un Pull origin tas parādās arī VS Code.", "duel-terminal-result");
    } else if (controls.github.value === "public") {
      addLog("GitHub raksta: You need to fork this repository to propose changes. Tieši tavā krātuvē viņš rakstīt nevar.", "duel-terminal-error");
    } else {
      addLog("GitHub rāda 404: krātuve ir privāta, un viņš nav līdzstrādnieks.", "duel-terminal-error");
    }
  }

  function readme() {
    const lines = [
      "### 7.2 Koplietošana",
      "",
      "- PDF saite: https://drive.google.com/file/d/.../view?usp=sharing",
      "- Mapes saite: https://drive.google.com/drive/folders/...?usp=sharing",
      "",
      "| Kas | Darbība | Gaidīts | Faktiski |",
      "|---|---|---|---|"
    ];
    rows.forEach(function (row) {
      lines.push("| " + row[1] + " | " + row[2] + " | " + row[3] + " | " + (faktiski[row[0]] || "") + " |");
    });
    lines.push(
      "",
      "Saite \"Anyone with the link\" ir risks, ja failā ir personas dati vai atzīmes, jo saiti var pārsūtīt jebkuram, un es neredzu, kas to atvēra. Piemēram, klases saraksts ar telefona numuriem nonāk publiskā čatā."
    );
    return lines;
  }

  function showReadme() {
    viewButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.p72View === view));
    });
    preview.textContent = "";
    if (view === "markdown") {
      preview.className = "md-source";
      preview.textContent = readme().join("\n");
      return;
    }
    preview.className = "md-preview";
    const heading = document.createElement("h4");
    heading.textContent = "7.2 Koplietošana";
    preview.appendChild(heading);
    const list = document.createElement("ul");
    ["PDF saite: https://drive.google.com/file/d/.../view?usp=sharing", "Mapes saite: https://drive.google.com/drive/folders/...?usp=sharing"].forEach(function (text) {
      list.appendChild(document.createElement("li")).textContent = text;
    });
    preview.appendChild(list);
    const table = document.createElement("table");
    const head = table.appendChild(document.createElement("thead")).appendChild(document.createElement("tr"));
    ["Kas", "Darbība", "Gaidīts", "Faktiski"].forEach(function (text) { head.appendChild(document.createElement("th")).textContent = text; });
    const body = table.appendChild(document.createElement("tbody"));
    rows.forEach(function (row) {
      const tr = body.appendChild(document.createElement("tr"));
      [row[1], row[2], row[3]].forEach(function (text) { tr.appendChild(document.createElement("td")).textContent = text; });
      const cell = tr.appendChild(document.createElement("td"));
      const fakts = faktiski[row[0]];
      cell.textContent = fakts || "";
      if (fakts) { cell.className = fakts.split(" (")[0] === row[3] ? "is-match" : "is-mismatch"; }
    });
    const scroll = document.createElement("div");
    scroll.className = "table-scroll";
    scroll.appendChild(table);
    preview.appendChild(scroll);
    const done = rows.filter(function (row) { return faktiski[row[0]]; });
    const bad = done.filter(function (row) { return faktiski[row[0]].split(" (")[0] !== row[3]; });
    const status = document.createElement("p");
    status.textContent = !done.length
      ? "Aile Faktiski vēl ir tukša: palaid pārbaudes."
      : bad.length
        ? "Nesakrīt: " + bad.map(function (row) { return row[1] + " · " + row[2]; }).join("; ") + ". Salabo iestatījumu un pārbaudi vēlreiz."
        : (done.length === rows.length ? "Visas rindas sakrīt ar gaidīto." : "Pārbaudītās rindas sakrīt. Pārbaudi arī pārējās.");
    preview.appendChild(status);
    const sentence = document.createElement("p");
    sentence.textContent = readme()[readme().length - 1];
    preview.appendChild(sentence);
  }

  function syncRoles() {
    controls.mapeRole.disabled = controls.mapeAccess.value !== "anyone";
    controls.pdfRole.disabled = controls.pdfAccess.value !== "anyone";
  }

  // Iestatījumu maiņa padara vecos rezultātus nederīgus: aile "Faktiski" jāaizpilda no jauna.
  Object.keys(controls).forEach(function (key) {
    controls[key].addEventListener("change", function () {
      syncRoles();
      if (key === "collab") {
        addLog(controls.collab.value === "ja" ? "# Klasesbiedrs pieņēma uzaicinājumu (Accept invitation) un ir līdzstrādnieks." : "# Klasesbiedrs noņemts (Remove): viņa tiesības beidzās.", "duel-terminal-note");
        return;
      }
      const hadResults = Object.keys(faktiski).length > 0;
      faktiski = {};
      if (hadResults) { addLog("# Iestatījumi mainīti. Aile Faktiski notīrīta: pārbaudi vēlreiz.", "duel-terminal-note"); }
      showReadme();
    });
  });

  testButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const id = button.dataset.p72Test;
      if (id === "visi") {
        rows.forEach(function (row) { runTest(row[0]); });
      } else if (id === "collab") {
        runCollab();
      } else if (id === "notirit") {
        log.textContent = "";
        faktiski = {};
        lejupieladeBijaVar = false;
      } else {
        runTest(id);
      }
      showReadme();
    });
  });

  viewButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      view = button.dataset.p72View;
      showReadme();
    });
  });

  syncRoles();
  showReadme();
  addLog("# Iestatījumi ir tādi, kā pēc 2. uzdevuma. Nospied \"Pārbaudīt visu\".", "duel-terminal-note");
}

"use strict";

// 9.3 piemērs: (1) svari un svērtais kopvērtējums: maini svarus, un reitings mainās;
// (2) "Ko tas saka par dizaina procesu?": pierādījumi lietotnē;
// (3) gatavais tema09/salidzinat_93.py terminālī pa 3. uzdevuma soļiem, ar biežām kļūdām no "Iestrēgi?"
// un ar sum() pret ciklu svaru summai. Terminālis saprot: python, py, type, cls, help.
const p93Form = document.getElementById("p93-terminal-form");

if (p93Form) {
  const input = document.getElementById("p93-terminal-input");
  const output = document.getElementById("p93-terminal-output");
  const chips = document.querySelectorAll("[data-p93-command]");
  const setButtons = document.querySelectorAll("[data-p93-set]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\tema09\\salidzinat_93.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const runHint = "python tema09/salidzinat_93.py";
  const CRITERIA = ["funkcijas", "pieejamība", "bezsaiste", "cena", "privātums"];
  const APPS = {
    "Lietotne A": [5, 4, 2, 2, 3],
    "Lietotne B": [3, 3, 4, 5, 2],
    "Lietotne C": [4, 3, 5, 3, 4]
  };

  function el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) { element.className = className; }
    if (text !== undefined) { element.textContent = text; }
    return element;
  }

  // Python float izdruka: 1.0, 0.9999999999999999, 1.2000000000000002.
  function pyFloat(x) { return Number.isInteger(x) ? x.toFixed(1) : String(x); }

  // Tāpat kā kopvertejums(): summa = 0; summa += svars * vertejums kritēriju secībā.
  function score(weights, ratings) {
    let summa = 0;
    weights.forEach(function (w, k) { summa += w * ratings[k]; });
    return summa;
  }

  // ---------- 1. daļa: svari ----------
  const weighBox = document.getElementById("p93-weigh");
  const presetButtons = document.querySelectorAll("[data-p93-preset]");
  const PRESETS = {
    stunda: [3, 2, 2, 2, 1],
    nauda: [1, 2, 2, 4, 1],
    redze: [2, 5, 1, 1, 1],
    lauki: [2, 1, 5, 1, 1]
  };
  let tenths = PRESETS.stunda.slice();

  function drawWeigh() {
    weighBox.textContent = "";
    const weights = tenths.map(function (t) { return t / 10; });
    const controls = el("div", "weigh-controls");
    CRITERIA.forEach(function (name, k) {
      const row = el("div", "weigh-control");
      row.appendChild(el("span", "weigh-swatch k" + k));
      row.appendChild(el("span", "weigh-label", name));
      ["-1", "+1"].forEach(function (delta) {
        const button = el("button", "", delta === "-1" ? "−" : "+");
        button.type = "button";
        button.setAttribute("aria-label", name + (delta === "-1" ? " mazāks svars" : " lielāks svars"));
        button.disabled = delta === "-1" ? tenths[k] === 0 : tenths[k] === 10;
        button.addEventListener("click", function () {
          tenths[k] += Number(delta);
          presetButtons.forEach(function (p) { p.setAttribute("aria-pressed", "false"); });
          drawWeigh();
        });
        row.appendChild(button);
      });
      row.insertBefore(el("span", "weigh-value", (tenths[k] / 10).toFixed(1)), row.lastChild);
      controls.appendChild(row);
    });
    weighBox.appendChild(controls);
    // Svaru summa kā parbaudit(): kopa += svars
    let kopa = 0;
    weights.forEach(function (w) { kopa += w; });
    const ok = Math.round(kopa * 100) / 100 === 1;
    weighBox.appendChild(el("p", ok ? "duel-terminal-result" : "duel-terminal-error",
      ok ? "✓ Svaru summa ir " + pyFloat(kopa) + ", round(kopa, 2) == 1."
        : "Svaru summa ir " + pyFloat(kopa) + ", nevis 1: parbaudit() reitingu neizdrukātu." + (kopa > 1 ? " Kopvērtējums tagad var pārsniegt 5." : "")));
    const list = Object.keys(APPS).map(function (name) { return [name, score(weights, APPS[name])]; });
    list.sort(function (a, b) { return b[1] - a[1]; });
    const scale = Math.max(5, list[0][1]);
    list.forEach(function (pair, index) {
      const row = el("div", "weigh-row" + (index === 0 && ok ? " is-winner" : ""));
      row.appendChild(el("span", "weigh-name", (index + 1) + ". " + pair[0]));
      const track = el("span", "weigh-track");
      const parts = [];
      CRITERIA.forEach(function (name, k) {
        const part = weights[k] * APPS[pair[0]][k];
        if (part > 0) {
          const seg = el("span", "weigh-seg k" + k);
          seg.style.width = (part / scale * 100) + "%";
          seg.title = name + ": " + APPS[pair[0]][k] + " × " + weights[k] + " = " + part.toFixed(2);
          track.appendChild(seg);
        }
        parts.push(part.toFixed(2));
      });
      row.appendChild(track);
      row.appendChild(el("span", "weigh-score", pair[1].toFixed(2)));
      row.appendChild(el("small", "weigh-parts", parts.join(" + ") + " = " + pair[1].toFixed(2)));
      weighBox.appendChild(row);
    });
  }

  presetButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      tenths = PRESETS[button.dataset.p93Preset].slice();
      presetButtons.forEach(function (other) { other.setAttribute("aria-pressed", String(other === button)); });
      drawWeigh();
    });
  });

  // ---------- 2. daļa: pierādījumi dizaina procesam ----------
  const quiz = document.getElementById("p93-quiz");
  const quizButtons = document.querySelectorAll("[data-p93-quiz]");
  const STEPS = ["testēja ar lietotājiem", "izstrādāja iteratīvi", "pēta lietotājus pēc izlaišanas", "pētīja pieejamību", "pētīja tirgu", "dizaina sistēma un prototipi"];
  const EVIDENCE = [
    { text: "Pēc atjauninājuma parādās logs \"Kas jauns versijā 5.2\".", answer: "izstrādāja iteratīvi", why: "Versiju numuri un izmaiņu saraksts rāda, ka lietotni uzlabo pa kārtām." },
    { text: "Iestatījumos var ieslēgt lielāku burtu izmēru un fontu, ko vieglāk lasīt cilvēkiem ar disleksiju.", answer: "pētīja pieejamību", why: "Kāds padomāja par lietotājiem, kam parastais teksts ir grūti lasāms." },
    { text: "Cenu lapā ir trīs plāni: Free, Students un Business.", answer: "pētīja tirgu", why: "Dažādi plāni dažādiem lietotāju veidiem nozīmē, ka tirgu un lietotājus izpētīja." },
    { text: "Pirmo reizi atverot, lietotne parāda trīs kartītes ar padomiem.", answer: "testēja ar lietotājiem", why: "Pamācību parasti pievieno, kad testos redz, ka jauni lietotāji apmaldās." },
    { text: "Lietotnē ir poga \"Ziņot par kļūdu\" un dažreiz aptauja \"Cik ērti bija?\".", answer: "pēta lietotājus pēc izlaišanas", why: "Atsauksmes vāc no tiem, kas lietotni jau lieto." },
    { text: "Pogas, krāsas un ikonas pārlūkā un telefonā izskatās vienādi.", answer: "dizaina sistēma un prototipi", why: "Vienādu izskatu dažādos ekrānos panāk ar kopīgu dizaina sistēmu." }
  ];
  const guesses = {};
  let checked = false;

  function drawQuiz() {
    quiz.textContent = "";
    EVIDENCE.forEach(function (item, index) {
      const card = el("div", "bigo-card");
      card.appendChild(el("p", "duel-terminal-line", (index + 1) + ". " + item.text));
      const row = el("div", "terminal-chips");
      STEPS.forEach(function (step) {
        const button = el("button", "", step);
        button.type = "button";
        button.setAttribute("aria-pressed", String(guesses[index] === step));
        button.addEventListener("click", function () {
          guesses[index] = step;
          drawQuiz();
        });
        row.appendChild(button);
      });
      card.appendChild(row);
      if (checked) {
        const guess = guesses[index];
        if (!guess) {
          card.appendChild(el("p", "duel-terminal-note", "# Nav izvēles. Pareizi: " + item.answer + ". " + item.why));
        } else if (guess === item.answer) {
          card.appendChild(el("p", "duel-terminal-result", "✓ " + item.answer + ". " + item.why));
        } else {
          card.appendChild(el("p", "duel-terminal-error", "✗ Tu izvēlējies: " + guess + ". Pareizi: " + item.answer + ". " + item.why));
        }
      }
      quiz.appendChild(card);
    });
    if (checked) {
      const right = EVIDENCE.filter(function (item, index) { return guesses[index] === item.answer; }).length;
      quiz.appendChild(el("p", right === EVIDENCE.length ? "duel-terminal-result" : "duel-terminal-line", "Pareizi: " + right + " no " + EVIDENCE.length));
    }
  }

  quizButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      if (button.dataset.p93Quiz === "check") { checked = true; }
      if (button.dataset.p93Quiz === "reset") {
        checked = false;
        Object.keys(guesses).forEach(function (key) { delete guesses[key]; });
      }
      drawQuiz();
    });
  });

  // ---------- 3. daļa: gatavais salidzinat_93.py ----------
  const state = {
    versija: "s9",   // u2: 2. uzdevums; s3, s5, s7, s9, s11: 3. uzdevuma solis; papild: s9 + papildu uzdevums
    summa: "cikls",  // cikls: kopa += svars (kā stundā); sum: kopa = sum(KRITERIJI.values()) (Python 3.12+)
    kluda: "nav"     // nav, bezreturn, returncikla, bezreverse, round (round(kopa) bez , 2)
  };
  const SORT_LINE = "rezultati = sorted(rezultati, key=lambda x: x[1]" + ", reverse=True)";
  const VERSION_LABEL = { u2: "2. uzdevuma", s3: "3. uzdevuma 3. soļa", s5: "3. uzdevuma 5. soļa", s7: "3. uzdevuma 7. soļa", s9: "3. uzdevuma 9. soļa", s11: "3. uzdevuma 11. soļa", papild: "papildu uzdevuma" };

  function hasCheck() { return state.versija !== "u2"; }
  function hasRound() { return ["s5", "s7", "s9", "s11", "papild"].indexOf(state.versija) !== -1; }
  function weightTexts() {
    const w = ["0.3", "0.2", "0.2", "0.2", "0.1"];
    if (["s7", "s9", "s11", "papild"].indexOf(state.versija) !== -1) { w[3] = "0.4"; }
    if (["s9", "s11", "papild"].indexOf(state.versija) !== -1) { w[0] = "0.1"; }
    return w;
  }
  function ratings() {
    const copy = {};
    Object.keys(APPS).forEach(function (name) { copy[name] = APPS[name].slice(); });
    if (state.versija === "s11") { copy["Lietotne B"][4] = 22; }
    return copy;
  }
  function kludaApplies() {
    if (state.kluda === "round") { return hasRound(); }
    return state.kluda !== "nav";
  }

  function code() {
    const w = weightTexts();
    const r = ratings();
    const lines = ["# Kritēriji un to svari: cik svarīgs ir katrs kritērijs (kopā 1, tas ir, 100%)", "KRITERIJI = {"];
    CRITERIA.forEach(function (name, k) { lines.push("    \"" + name + "\": " + w[k] + ","); });
    lines.push("}", "", "# Katras lietotnes vērtējums katrā kritērijā no 1 (slikti) līdz 5 (ļoti labi)", "VERTEJUMI = {");
    Object.keys(r).forEach(function (name) {
      lines.push("    \"" + name + "\": {" + CRITERIA.map(function (c, k) { return "\"" + c + "\": " + r[name][k]; }).join(", ") + "},");
    });
    lines.push("}", "", "", "def kopvertejums(vertejumi):", "    summa = 0", "    for kriterijs, svars in KRITERIJI.items():", "        summa += svars * vertejumi[kriterijs]");
    if (state.kluda === "returncikla") { lines.push("        return summa"); } else if (state.kluda !== "bezreturn") { lines.push("    return summa"); }
    if (hasCheck()) {
      lines.push("", "", "def parbaudit():", "    kludas = []");
      if (state.summa === "sum") {
        lines.push("    kopa = sum(KRITERIJI.values())");
      } else {
        lines.push("    kopa = 0", "    for svars in KRITERIJI.values():", "        kopa += svars");
      }
      lines.push(
        hasRound() ? (state.kluda === "round" ? "    if round(kopa) != 1:" : "    if round(kopa, 2) != 1:") : "    if kopa != 1:",
        "        kludas.append(f\"svaru summa ir {kopa}, nevis 1\")",
        "    for nosaukums, vertejumi in VERTEJUMI.items():",
        "        for kriterijs in KRITERIJI:",
        "            vertejums = vertejumi[kriterijs]",
        "            if vertejums < 1 or vertejums > 5:",
        "                kludas.append(f\"{nosaukums}: {kriterijs} = {vertejums}, jābūt no 1 līdz 5\")",
        "    return kludas"
      );
    }
    lines.push("", "");
    const pad = hasCheck() ? "    " : "";
    if (hasCheck()) {
      lines.push("kludas = parbaudit()", "if len(kludas) > 0:", "    print(\"Dati nav pareizi:\")", "    for kluda in kludas:", "        print(\"-\", kluda)", "else:");
    }
    lines.push(
      pad + "rezultati = []",
      pad + "for nosaukums, vertejumi in VERTEJUMI.items():",
      pad + "    rezultati.append((nosaukums, kopvertejums(vertejumi)))",
      pad + (state.kluda === "bezreverse" ? "rezultati = sorted(rezultati, key=lambda x: x[1])" : SORT_LINE),
      "",
      pad + "for nr, (nosaukums, punkti) in enumerate(rezultati, start=1):",
      pad + "    print(f\"{nr}. {nosaukums} - {punkti:.2f} no 5\")"
    );
    if (state.versija === "papild") {
      lines.push(
        "    uzvaretajs = rezultati[0][0]",
        "    print(f\"Kāpēc uzvar {uzvaretajs}:\")",
        "    for kriterijs, svars in KRITERIJI.items():",
        "        vertejums = VERTEJUMI[uzvaretajs][kriterijs]",
        "        print(f\"  {kriterijs}: {vertejums} x {svars} = {vertejums * svars:.2f}\")"
      );
    }
    return lines;
  }

  // Python 3.12+ sum() daļskaitļiem: Neimaiera saskaitīšana ar kļūdas korekciju.
  function pySum(values) {
    let f = 0;
    let c = 0;
    values.forEach(function (x) {
      const t = f + x;
      if (Math.abs(f) >= Math.abs(x)) { c += (f - t) + x; } else { c += (x - t) + f; }
      f = t;
    });
    return c ? f + c : f;
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function run() {
    const lines = code();
    const weights = weightTexts().map(Number);
    const r = ratings();
    const printed = [];
    if (hasCheck()) {
      let kopa = 0;
      if (state.summa === "sum") { kopa = pySum(weights); } else { weights.forEach(function (w) { kopa += w; }); }
      let rounded = kopa;
      if (hasRound()) { rounded = state.kluda === "round" ? Math.round(kopa) : Math.round(kopa * 100) / 100; }
      const kludas = [];
      if (rounded !== 1) { kludas.push("svaru summa ir " + pyFloat(kopa) + ", nevis 1"); }
      Object.keys(r).forEach(function (name) {
        CRITERIA.forEach(function (c, k) {
          if (r[name][k] < 1 || r[name][k] > 5) { kludas.push(name + ": " + c + " = " + r[name][k] + ", jābūt no 1 līdz 5"); }
        });
      });
      if (kludas.length > 0) {
        printed.push("Dati nav pareizi:");
        kludas.forEach(function (k) { printed.push("- " + k); });
        addLine(printed.join("\n"), "duel-terminal-pre");
        return;
      }
    }
    if (state.kluda === "bezreturn") {
      const sortText = lines.find(function (line) { return line.trim().indexOf("rezultati = sorted(") === 0; }).trim();
      const start = sortText.indexOf("sorted(");
      addLine([
        "Traceback (most recent call last):",
        "  File \"" + filePath + "\", line " + (lines.findIndex(function (line) { return line.trim() === sortText; }) + 1) + ", in <module>",
        "    " + sortText,
        "    " + " ".repeat(start) + "^".repeat(sortText.length - start),
        "TypeError: '<' not supported between instances of 'NoneType' and 'NoneType'"
      ].join("\n"), "duel-terminal-pre duel-terminal-error");
      return;
    }
    const list = Object.keys(r).map(function (name) {
      const value = state.kluda === "returncikla" ? weights[0] * r[name][0] : score(weights, r[name]);
      return [name, value];
    });
    list.sort(function (a, b) { return state.kluda === "bezreverse" ? a[1] - b[1] : b[1] - a[1]; });
    list.forEach(function (pair, index) { printed.push((index + 1) + ". " + pair[0] + " - " + pair[1].toFixed(2) + " no 5"); });
    if (state.versija === "papild") {
      const winner = list[0][0];
      printed.push("Kāpēc uzvar " + winner + ":");
      CRITERIA.forEach(function (c, k) {
        printed.push("  " + c + ": " + r[winner][k] + " x " + pyFloat(weights[k]) + " = " + (r[winner][k] * weights[k]).toFixed(2));
      });
    }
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
      addLine("Izmēģini: " + runHint + " · type tema09/salidzinat_93.py · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "tema09/salidzinat_93.py") {
        if (state.kluda !== "nav" && !kludaApplies()) {
          addLine("# Failā pēc " + VERSION_LABEL[state.versija] + " vēl nav round(kopa, 2), tāpēc šī kļūda te nevar rasties.", "duel-terminal-note");
        }
        run();
      } else if (!arg) {
        addLine("Piemērā palaid failu: " + runHint, "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "tema09/salidzinat_93.py") {
        addLine(code().join("\n"), "duel-terminal-pre");
      } else {
        addLine("type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
      }
    } else {
      addLine("Šis piemērs saprot tikai komandas python, type, cls un help.", "duel-terminal-error");
    }
  }

  function submit(text) {
    runCommand(text);
    input.value = "";
    output.scrollTop = output.scrollHeight;
  }

  p93Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () { submit(chip.dataset.p93Command); });
  });

  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const parts = button.dataset.p93Set.split("=");
      state[parts[0]] = parts[1];
      setButtons.forEach(function (other) {
        const otherParts = other.dataset.p93Set.split("=");
        if (otherParts[0] === parts[0]) {
          other.setAttribute("aria-pressed", String(otherParts[1] === parts[1]));
        }
      });
      submit(runHint);
    });
  });

  drawWeigh();
  drawQuiz();
  runCommand(runHint);
}

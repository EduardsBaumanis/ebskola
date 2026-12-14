"use strict";

// 9.4 piemērs: (1) "Kurš princips?": seši elementi skolas ēdnīcas lietotnē;
// (2) kontrasta kalkulators ar tādu pašu formulu kā kontrasts_94.py;
// (3) koncerta lapa afisa_94.html ar sākotnējām un salabotajām krāsām;
// (4) gatavais tema09/kontrasts_94.py terminālī pa soļiem, ar biežām kļūdām no "Iestrēgi?".
// Terminālis saprot: python, py, type, cls, help.
const p94Form = document.getElementById("p94-terminal-form");

if (p94Form) {
  const input = document.getElementById("p94-terminal-input");
  const output = document.getElementById("p94-terminal-output");
  const chips = document.querySelectorAll("[data-p94-command]");
  const setButtons = document.querySelectorAll("[data-p94-set]");
  const root = "C:\\Users\\skolens\\Documents\\GitHub\\programmesana-pamatkurss";
  const filePath = root + "\\tema09\\kontrasts_94.py";
  const shellPrompt = "PS ...\\programmesana-pamatkurss>";
  const runHint = "python tema09/kontrasts_94.py";

  function el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) { element.className = className; }
    if (text !== undefined) { element.textContent = text; }
    return element;
  }

  function pyRepr(text) {
    const escaped = text.replace(/\\/g, "\\\\");
    if (text.indexOf("'") !== -1 && text.indexOf("\"") === -1) { return "\"" + escaped + "\""; }
    return "'" + escaped.replace(/'/g, "\\'") + "'";
  }

  // ---------- Formula, tāpat kā kontrasts_94.py ----------
  // Atgriež [r, g, b] vai { error: "..." } kā Python int(…, 16).
  function hexToRgb(color, expandShort) {
    let text = color.replace(/^#+/, "");
    if (expandShort && text.length === 3) { text = text[0] + text[0] + text[1] + text[1] + text[2] + text[2]; }
    const parts = [text.slice(0, 2), text.slice(2, 4), text.slice(4, 6)];
    for (let k = 0; k < 3; k += 1) {
      if (!/^[0-9a-fA-F]+$/.test(parts[k])) { return { error: "ValueError: invalid literal for int() with base 16: " + pyRepr(parts[k]) }; }
    }
    return parts.map(function (p) { return parseInt(p, 16); });
  }
  function channel(v) {
    const c = v / 255;
    if (c <= 0.04045) { return c / 12.92; }
    return Math.pow((c + 0.055) / 1.055, 2.4);
  }
  function luminance(rgb) { return 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2]); }
  function ratioOf(l1, l2) {
    if (l1 < l2) { const keep = l1; l1 = l2; l2 = keep; }
    return (l1 + 0.05) / (l2 + 0.05);
  }
  function verdict(k, big) {
    const limit = big ? 3 : 4.5;
    return k >= limit ? k.toFixed(2) + ":1 - der (AA)" : k.toFixed(2) + ":1 - nepietiek, vajag vismaz " + limit + ":1";
  }

  // ---------- 1. daļa: kurš princips? ----------
  const quiz = document.getElementById("p94-quiz");
  const quizButtons = document.querySelectorAll("[data-p94-quiz]");
  const PRINCIPLES = ["Hierarhija", "Kontrasts", "Izlīdzinājums", "Tuvums", "Atkārtojums"];
  const ITEMS = [
    { text: "Dienas nosaukums \"Pirmdiena\" ir tikpat mazs un pelēks kā ēdienu cenas.", answer: "Hierarhija", why: "Pārkāpts: svarīgākais virsraksts neizceļas, acs to neatrod pirmo." },
    { text: "Cena stāv tieši blakus savam ēdienam, bet starp dienām ir liela atstarpe.", answer: "Tuvums", why: "Izmantots: kas saistīts, ir blakus, un atstarpe atdala dienas." },
    { text: "Visas pogas \"Pasūtīt\" ir vienā krāsā, formā un izmērā.", answer: "Atkārtojums", why: "Izmantots: vienādas darbības izskatās vienādi, tāpēc pogu atpazīst uzreiz." },
    { text: "Gaiši dzeltens uzraksts \"Izpārdots\" uz balta fona.", answer: "Kontrasts", why: "Pārkāpts: teksts gandrīz saplūst ar fonu, saulē to neizlasīs." },
    { text: "Ēdienu nosaukumi sākas dažādās vietās: viens pie malas, cits ar atkāpi, trešais centrā.", answer: "Izlīdzinājums", why: "Pārkāpts: gar teksta malām nevar novilkt taisnu līniju, acs lēkā." },
    { text: "Poga \"Apmaksāt\" ir liela un spilgta, bet \"Atcelt\" maza un pelēka.", answer: "Hierarhija", why: "Izmantots: galvenā darbība ir lielākā un pamanāmākā." }
  ];
  const guesses = {};
  let checked = false;

  function drawQuiz() {
    quiz.textContent = "";
    ITEMS.forEach(function (item, index) {
      const card = el("div", "bigo-card");
      card.appendChild(el("p", "duel-terminal-line", (index + 1) + ". " + item.text));
      const row = el("div", "terminal-chips");
      PRINCIPLES.forEach(function (name) {
        const button = el("button", "", name);
        button.type = "button";
        button.setAttribute("aria-pressed", String(guesses[index] === name));
        button.addEventListener("click", function () {
          guesses[index] = name;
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
      const right = ITEMS.filter(function (item, index) { return guesses[index] === item.answer; }).length;
      quiz.appendChild(el("p", right === ITEMS.length ? "duel-terminal-result" : "duel-terminal-line", "Pareizi: " + right + " no " + ITEMS.length));
    }
  }

  quizButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      if (button.dataset.p94Quiz === "check") { checked = true; }
      if (button.dataset.p94Quiz === "reset") {
        checked = false;
        Object.keys(guesses).forEach(function (key) { delete guesses[key]; });
      }
      drawQuiz();
    });
  });

  // ---------- 2. daļa: kontrasta kalkulators ----------
  const textInput = document.getElementById("p94-text");
  const backInput = document.getElementById("p94-back");
  const calcBox = document.getElementById("p94-calc");
  const pairButtons = document.querySelectorAll("[data-p94-pair]");
  const swapButton = document.querySelector("[data-p94-swap]");

  function describe(label, color) {
    const rgb = hexToRgb(color, true);
    if (rgb.error) { return { error: label + " " + pyRepr(color) + ": " + rgb.error }; }
    const lin = rgb.map(channel);
    const l = luminance(rgb);
    return {
      l: l,
      text: label + " " + color + " → (" + rgb.join(", ") + ") → kanāli " + lin.map(function (x) { return x.toFixed(4); }).join(", ") + " → L = " + l.toFixed(4)
    };
  }

  function drawCalc() {
    const tColor = textInput.value.trim();
    const bColor = backInput.value.trim();
    calcBox.textContent = "";
    const t = describe("teksts", tColor);
    const b = describe("fons", bColor);
    if (t.error || b.error) {
      calcBox.appendChild(el("p", "duel-terminal-error", t.error || b.error));
      calcBox.appendChild(el("p", "duel-terminal-note", "# Krāsu raksti kā #rrggbb vai #rgb, ar cipariem 0–9 un burtiem a–f."));
      return;
    }
    const preview = el("div", "contrast-preview");
    preview.style.color = "#" + tColor.replace(/^#+/, "");
    preview.style.background = "#" + bColor.replace(/^#+/, "");
    preview.appendChild(el("span", "contrast-big", "Ziemas koncerts"));
    preview.appendChild(el("span", "contrast-small", "12. decembrī plkst. 18:00 aktu zālē, ieeja brīva."));
    calcBox.appendChild(preview);
    calcBox.appendChild(el("p", "duel-terminal-pre", t.text + "\n" + b.text));
    const k = ratioOf(t.l, b.l);
    calcBox.appendChild(el("p", "duel-terminal-line", "kontrasts = (" + Math.max(t.l, b.l).toFixed(4) + " + 0.05) / (" + Math.min(t.l, b.l).toFixed(4) + " + 0.05) = " + k.toFixed(2) + ":1"));
    [[false, "parasts teksts"], [true, "liels teksts"]].forEach(function (pair) {
      const v = verdict(k, pair[0]);
      calcBox.appendChild(el("p", v.indexOf("der") !== -1 && v.indexOf("nepietiek") === -1 ? "duel-terminal-result" : "duel-terminal-error", pair[1] + ": " + v));
    });
  }

  pairButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const parts = button.dataset.p94Pair.split("/");
      textInput.value = parts[0];
      backInput.value = parts[1];
      drawCalc();
    });
  });
  if (swapButton) {
    swapButton.addEventListener("click", function () {
      const keep = textInput.value;
      textInput.value = backInput.value;
      backInput.value = keep;
      drawCalc();
    });
  }
  textInput.addEventListener("input", drawCalc);
  backInput.addEventListener("input", drawCalc);

  // ---------- 3. daļa: koncerta lapa ----------
  const PAIRS_OLD = [
    ["virsraksts", "#b58900", "#fdf6e3", true],
    ["pamatteksts", "#586e75", "#fdf6e3", false],
    ["laiks", "#ffffff", "#2aa198", false],
    ["poga", "#ffffff", "#6c71c4", false],
    ["piezīme", "#93a1a1", "#fdf6e3", false]
  ];
  const PAIRS_NEW = [
    ["virsraksts", "#8a6600", "#fdf6e3", true],
    ["pamatteksts", "#586e75", "#fdf6e3", false],
    ["laiks", "#ffffff", "#1f7a74", false],
    ["poga", "#ffffff", "#5b5fb8", false],
    ["piezīme", "#6b6b6b", "#fdf6e3", false]
  ];
  const pageBox = document.getElementById("p94-page");
  const pageButtons = document.querySelectorAll("[data-p94-page]");
  let pageFixed = false;

  function pairRatio(pair) { return ratioOf(luminance(hexToRgb(pair[1], true)), luminance(hexToRgb(pair[2], true))); }

  function badge(pair) {
    const k = pairRatio(pair);
    const ok = k >= (pair[3] ? 3 : 4.5);
    return el("span", "contrast-badge " + (ok ? "is-ok" : "is-bad"), (ok ? "✓ " : "✗ ") + k.toFixed(2) + ":1");
  }

  function drawPage() {
    const pairs = pageFixed ? PAIRS_NEW : PAIRS_OLD;
    pageBox.textContent = "";
    const page = el("div", "afisa-page");
    page.style.background = "#fdf6e3";
    page.style.color = pairs[1][1];
    const title = el("p", "afisa-title", "Ziemas koncerts");
    title.style.color = pairs[0][1];
    title.appendChild(badge(pairs[0]));
    page.appendChild(title);
    const time = el("p", "afisa-time", "12. decembrī plkst. 18:00 · aktu zālē");
    time.style.color = pairs[2][1];
    time.style.background = pairs[2][2];
    time.appendChild(badge(pairs[2]));
    page.appendChild(time);
    const body = el("p", "", "Skolas koris, orķestris un 10. klases teātra pulciņš. Ieeja brīva.");
    body.style.color = pairs[1][1];
    body.appendChild(badge(pairs[1]));
    page.appendChild(body);
    const buttonRow = el("p", "");
    const fake = el("span", "afisa-button", "Pieteikties");
    fake.style.color = pairs[3][1];
    fake.style.background = pairs[3][2];
    buttonRow.appendChild(fake);
    buttonRow.appendChild(badge(pairs[3]));
    page.appendChild(buttonRow);
    const note = el("p", "afisa-note", "Lūdzam ierasties 15 minūtes agrāk.");
    note.style.color = pairs[4][1];
    note.appendChild(badge(pairs[4]));
    page.appendChild(note);
    pageBox.appendChild(page);
    const bad = pairs.filter(function (pair) { return pairRatio(pair) < (pair[3] ? 3 : 4.5); }).length;
    pageBox.appendChild(el("p", bad ? "duel-terminal-error" : "duel-terminal-result", bad ? bad + " no 5 krāsu pāriem nesasniedz AA." : "Visi 5 krāsu pāri sasniedz AA."));
  }

  pageButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      pageFixed = button.dataset.p94Page === "jauns";
      pageButtons.forEach(function (other) { other.setAttribute("aria-pressed", String(other === button)); });
      drawPage();
    });
  });

  // ---------- 4. daļa: gatavais kontrasts_94.py ----------
  const state = {
    versija: "u3",   // s3: 2. uzd. 3. solis; u2; t2, t4, t6, t10: 3. uzdevuma soļi; u3: salabots; papild: + meklēšana
    fons: "#fdf6e3", // papildu uzdevuma fons
    kluda: "nav"     // nav, bezmaina (bez l1, l2 = l2, l1), bezint (bez int(…, 16)), virs (īsā pieraksta rindas virs lstrip)
  };
  const ORDER = ["s3", "u2", "t2", "t4", "t6", "t10", "u3", "papild"];
  const LABEL = { s3: "2. uzdevuma 3. soļa", u2: "2. uzdevuma", t2: "3. uzdevuma 2. soļa", t4: "3. uzdevuma 4. soļa", t6: "3. uzdevuma 6. soļa", t10: "3. uzdevuma 10. soļa", u3: "3. uzdevuma", papild: "papildu uzdevuma" };
  const RETURN_INT = "    return int(krasa[0:2], 16), int(krasa[2:4], 16), int(krasa[4:6], 16)";
  const RETURN_STR = "    return krasa[0:2], krasa[2:4], krasa[4:6]";
  const SHORT = ["    if len(krasa) == 3:", "        krasa = krasa[0] * 2 + krasa[1] * 2 + krasa[2] * 2"];

  function at(version) { return ORDER.indexOf(state.versija) >= ORDER.indexOf(version); }
  function shortLines() { return at("t6"); }
  function kludaApplies() {
    if (state.kluda === "virs") { return shortLines(); }
    if (state.kluda === "bezmaina") { return at("u2"); }
    return state.kluda !== "nav";
  }

  function checks() {
    const list = [
      ["#777777 uz balta:", "#777777", "#ffffff"],
      ["#767676 uz balta:", "#767676", "#ffffff"],
      ["balts uz #0055aa:", "#ffffff", "#0055aa"]
    ];
    if (at("t2")) {
      list.push(["melns uz balta:", "#000000", "#ffffff"], ["balts uz melna:", "#ffffff", "#000000"], ["vienāda krāsa:", "#3366cc", "#3366cc"]);
    }
    if (at("t4")) { list.push(["īss pieraksts:", "#fff", "#000"]); }
    return list;
  }

  function code() {
    const lines = ["def hex_uz_rgb(krasa):"];
    if (shortLines() && state.kluda === "virs") { lines.push(SHORT[0], SHORT[1]); }
    lines.push("    krasa = krasa.lstrip(\"#\")");
    if (shortLines() && state.kluda !== "virs") { lines.push(SHORT[0], SHORT[1]); }
    lines.push(state.kluda === "bezint" ? RETURN_STR : RETURN_INT);
    if (state.versija === "s3") {
      lines.push("print(hex_uz_rgb(\"#ff8000\"))");
      return lines;
    }
    lines.push(
      "", "",
      "def kanals(vertiba):",
      "    c = vertiba / 255",
      "    if c <= 0.04045:",
      "        return c / 12.92",
      "    return ((c + 0.055) / 1.055) ** 2.4",
      "", "",
      "def gaisums(krasa):",
      "    r, g, b = hex_uz_rgb(krasa)",
      "    return 0.2126 * kanals(r) + 0.7152 * kanals(g) + 0.0722 * kanals(b)",
      "", "",
      "def kontrasts(krasa1, krasa2):",
      "    l1 = gaisums(krasa1)",
      "    l2 = gaisums(krasa2)"
    );
    if (state.kluda !== "bezmaina") { lines.push("    if l1 < l2:", "        l1, l2 = l2, l1"); }
    lines.push(
      "    return (l1 + 0.05) / (l2 + 0.05)",
      "", "",
      "def vertet(teksts, fons, liels=False):",
      "    k = kontrasts(teksts, fons)",
      "    robeza = 4.5",
      "    if liels:",
      "        robeza = 3",
      "    if k >= robeza:",
      "        return f\"{k:.2f}:1 - der (AA)\"",
      "    return f\"{k:.2f}:1 - nepietiek, vajag vismaz {robeza}:1\"",
      "", ""
    );
    checks().forEach(function (c) { lines.push("print(\"" + c[0] + "\", vertet(\"" + c[1] + "\", \"" + c[2] + "\"))"); });
    if (at("t10")) {
      const pairs = at("u3") ? PAIRS_NEW : PAIRS_OLD;
      lines.push("", "PARI = [");
      pairs.forEach(function (p) { lines.push("    (\"" + p[0] + "\", \"" + p[1] + "\", \"" + p[2] + "\", " + (p[3] ? "True" : "False") + "),"); });
      lines.push("]", "print(\"Afišas krāsu pāri:\")", "for nosaukums, teksts, fons, liels in PARI:", "    print(f\"  {nosaukums}: {vertet(teksts, fons, liels)}\")");
    }
    if (state.versija === "papild") {
      lines.push(
        "", "fons = \"" + state.fons + "\"",
        "for v in range(255, -1, -1):",
        "    peleks = f\"#{v:02x}{v:02x}{v:02x}\"",
        "    if kontrasts(peleks, fons) >= 4.5:",
        "        print(f\"Gaišākais pelēkais, kas der uz {fons}: {peleks}\")",
        "        break"
      );
    }
    return lines;
  }

  function htmlFile() {
    const p = at("u3") ? PAIRS_NEW : PAIRS_OLD;
    return [
      "<!DOCTYPE html>", "<html lang=\"lv\">", "<head>", "<meta charset=\"utf-8\">", "<title>Ziemas koncerts</title>", "<style>",
      "  body { background: #fdf6e3; color: #586e75; font-family: Arial, sans-serif; max-width: 40em; margin: 2em auto; padding: 0 1em; }",
      "  h1 { color: " + p[0][1] + "; font-size: 2.5em; }",
      "  .laiks { color: #ffffff; background: " + p[2][2] + "; padding: 0.5em; font-weight: bold; }",
      "  .poga { color: #ffffff; background: " + p[3][2] + "; padding: 0.6em 1.2em; border-radius: 6px; text-decoration: none; }",
      "  .piezime { color: " + p[4][1] + "; font-size: 0.8em; }",
      "</style>", "</head>", "<body>", "<h1>Ziemas koncerts</h1>",
      "<p class=\"laiks\">12. decembrī plkst. 18:00 · aktu zālē</p>",
      "<p>Skolas koris, orķestris un 10. klases teātra pulciņš. Ieeja brīva.</p>",
      "<p><a class=\"poga\" href=\"#\">Pieteikties</a></p>",
      "<p class=\"piezime\">Lūdzam ierasties 15 minūtes agrāk.</p>",
      "</body>", "</html>"
    ].join("\n");
  }

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  // Traceback ar kadriem [rindas teksts, funkcija, izcelšana]. Izcelšana: [teksts, "^"] vai binārai darbībai [kreisais, zīme, labais].
  function traceback(frames, message, printed) {
    if (printed.length) { addLine(printed.join("\n"), "duel-terminal-pre"); }
    const lines = code();
    const out = ["Traceback (most recent call last):"];
    frames.forEach(function (frame) {
      const text = frame[0].trim();
      const number = lines.findIndex(function (line) { return line.trim() === text; }) + 1;
      out.push("  File \"" + filePath + "\", line " + number + ", in " + frame[1], "    " + text);
      const mark = frame[2];
      const start = text.indexOf(mark[0]);
      if (mark.length === 1) {
        out.push("    " + " ".repeat(start) + "^".repeat(mark[0].length));
      } else {
        const op = mark[0].indexOf(mark[1]);
        out.push("    " + " ".repeat(start) + "~".repeat(op) + "^".repeat(mark[1].length) + "~".repeat(mark[0].length - op - mark[1].length));
      }
    });
    out.push(message);
    addLine(out.join("\n"), "duel-terminal-pre duel-terminal-error");
  }

  // Viena vertet(teksts, fons) izsaukuma kadri un rezultāts kā Python.
  function callVertet(callLine, teksts, fons, liels, printed, loopLine) {
    const expand = shortLines() && state.kluda !== "virs";
    const first = callLine.indexOf("vertet(");
    const callText = callLine.slice(first, callLine.lastIndexOf(")"));
    const callFrame = [callLine, "<module>", [loopLine ? "vertet(teksts, fons, liels)" : callText]];
    const inner = [
      ["k = kontrasts(teksts, fons)", "vertet", ["kontrasts(teksts, fons)"]]
    ];
    if (state.kluda === "bezint") {
      traceback([callFrame].concat(inner, [
        ["l1 = gaisums(krasa1)", "kontrasts", ["gaisums(krasa1)"]],
        ["return 0.2126 * kanals(r) + 0.7152 * kanals(g) + 0.0722 * kanals(b)", "gaisums", ["kanals(r)"]],
        ["c = vertiba / 255", "kanals", ["vertiba / 255", "/"]]
      ]), "TypeError: unsupported operand type(s) for /: 'str' and 'int'", printed);
      return null;
    }
    const a = hexToRgb(teksts, expand);
    const b = hexToRgb(fons, expand);
    const bad = a.error ? ["l1 = gaisums(krasa1)", "gaisums(krasa1)", a] : (b.error ? ["l2 = gaisums(krasa2)", "gaisums(krasa2)", b] : null);
    if (bad) {
      const color = a.error ? teksts : fons;
      const text = color.replace(/^#+/, "");
      const slices = [text.slice(0, 2), text.slice(2, 4), text.slice(4, 6)];
      const which = slices.findIndex(function (s) { return !/^[0-9a-fA-F]+$/.test(s); });
      const piece = "int(krasa[" + (which * 2) + ":" + (which * 2 + 2) + "], 16)";
      traceback([callFrame].concat(inner, [
        [bad[0], "kontrasts", [bad[1]]],
        ["r, g, b = hex_uz_rgb(krasa)", "gaisums", ["hex_uz_rgb(krasa)"]],
        [RETURN_INT, "hex_uz_rgb", [piece]]
      ]), bad[2].error, printed);
      return null;
    }
    let l1 = luminance(a);
    let l2 = luminance(b);
    const k = state.kluda === "bezmaina" ? (l1 + 0.05) / (l2 + 0.05) : ratioOf(l1, l2);
    return verdict(k, liels);
  }

  function run() {
    if (state.versija === "s3") {
      addLine(state.kluda === "bezint" ? "('ff', '80', '00')" : "(255, 128, 0)");
      return;
    }
    const printed = [];
    const list = checks();
    for (let n = 0; n < list.length; n += 1) {
      const c = list[n];
      const line = "print(\"" + c[0] + "\", vertet(\"" + c[1] + "\", \"" + c[2] + "\"))";
      const result = callVertet(line, c[1], c[2], false, printed);
      if (result === null) { return; }
      printed.push(c[0] + " " + result);
    }
    if (at("t10")) {
      printed.push("Afišas krāsu pāri:");
      const pairs = at("u3") ? PAIRS_NEW : PAIRS_OLD;
      for (let n = 0; n < pairs.length; n += 1) {
        const p = pairs[n];
        const result = callVertet("print(f\"  {nosaukums}: {vertet(teksts, fons, liels)}\")", p[1], p[2], p[3], printed, true);
        if (result === null) { return; }
        printed.push("  " + p[0] + ": " + result);
      }
    }
    if (state.versija === "papild") {
      const back = luminance(hexToRgb(state.fons, true));
      for (let v = 255; v >= 0; v -= 1) {
        const gray = luminance([v, v, v]);
        const k = state.kluda === "bezmaina" ? (gray + 0.05) / (back + 0.05) : ratioOf(gray, back);
        if (k >= 4.5) {
          const hex = (v < 16 ? "0" : "") + v.toString(16);
          printed.push("Gaišākais pelēkais, kas der uz " + state.fons + ": #" + hex + hex + hex);
          break;
        }
      }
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
      addLine("Izmēģini: " + runHint + " · type tema09/kontrasts_94.py · type tema09/afisa_94.html · cls", "duel-terminal-note");
    } else if (command === "cls" || command === "clear") {
      output.textContent = "";
    } else if (command === "python" || command === "py") {
      if (arg === "--version" || arg === "-v") {
        addLine("Python 3.12.1");
      } else if (arg === "tema09/kontrasts_94.py") {
        if (state.kluda !== "nav" && !kludaApplies()) {
          addLine("# Failā pēc " + LABEL[state.versija] + " šīs rindas vēl nav, tāpēc šī kļūda te nevar rasties.", "duel-terminal-note");
        }
        run();
      } else if (!arg) {
        addLine("Piemērā palaid failu: " + runHint, "duel-terminal-note");
      } else {
        addLine("C:\\...\\python.exe: can't open file '" + (root + "\\" + arg.split("/").join("\\")).split("\\").join("\\\\") + "': [Errno 2] No such file or directory", "duel-terminal-error");
      }
    } else if (command === "type" || command === "cat") {
      if (arg === "tema09/kontrasts_94.py") {
        addLine(code().join("\n"), "duel-terminal-pre");
      } else if (arg === "tema09/afisa_94.html" && at("t10")) {
        addLine(htmlFile(), "duel-terminal-pre");
      } else {
        addLine("type : Cannot find path '" + root + "\\" + arg.split("/").join("\\") + "' because it does not exist.", "duel-terminal-error");
        if (arg === "tema09/afisa_94.html") { addLine("# Lapu izveido 3. uzdevuma 7. solī.", "duel-terminal-note"); }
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

  p94Form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit(input.value);
    input.focus();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () { submit(chip.dataset.p94Command); });
  });

  setButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const parts = button.dataset.p94Set.split("=");
      state[parts[0]] = parts[1];
      setButtons.forEach(function (other) {
        const otherParts = other.dataset.p94Set.split("=");
        if (otherParts[0] === parts[0]) {
          other.setAttribute("aria-pressed", String(otherParts[1] === parts[1]));
        }
      });
      submit(runHint);
    });
  });

  drawQuiz();
  drawCalc();
  drawPage();
  runCommand(runHint);
}

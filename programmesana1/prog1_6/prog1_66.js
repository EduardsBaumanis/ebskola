"use strict";

// 6.6 piemērs: gatavā viktorīna ar rezultātu tabulu terminālī.
// Teksti atkārto uzdevumi/66.py. Rezultāti paliek atmiņā, kamēr lapa ir atvērta,
// tāpat kā fails dati/rezultati_66.json paliek starp palaišanām.
const quizForm = document.getElementById("quiz-terminal-form");

if (quizForm) {
  const input = document.getElementById("quiz-terminal-input");
  const promptLabel = document.getElementById("quiz-terminal-prompt");
  const output = document.getElementById("quiz-terminal-output");
  const restart = document.getElementById("quiz-terminal-restart");

  // Tas pats saturs kā dati/jautajumi_66.csv.
  const jautajumi = [
    { jautajums: "Cik ir 7 * 8?", a: "54", b: "56", c: "64", pareiza: "b" },
    { jautajums: "Kura funkcija nolasa JSON failu?", a: "json.load", b: "json.dump", c: "print", pareiza: "a" },
    { jautajums: "Kurš datu tips ir 3.14?", a: "int", b: "float", c: "str", pareiza: "b" },
    { jautajums: "Cik baitu ir vienā kibibaitā (KiB)?", a: "100", b: "1000", c: "1024", pareiza: "c" },
    { jautajums: "Kurš režīms pievieno rindu faila beigās?", a: "w", b: "r", c: "a", pareiza: "c" }
  ];
  // Kā dati/rezultati_66.json pēc divām agrākām spēlēm.
  let rezultati = [{ vards: "Līga", punkti: 4 }, { vards: "Toms", punkti: 2 }];
  let vards = "";
  let punkti = 0;
  let nr = -1;

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function showQuestion() {
    const j = jautajumi[nr];
    addLine((nr + 1) + ". " + j.jautajums);
    addLine("   a) " + j.a + "   b) " + j.b + "   c) " + j.c, "duel-terminal-pre");
    promptLabel.textContent = "Tava atbilde (a/b/c):";
  }

  // Tāpat kā json.dump(..., indent=4, ensure_ascii=False).
  function jsonText(list) {
    if (!list.length) { return "[]"; }
    const items = list.map(function (r) {
      return "    {\n        \"vards\": " + JSON.stringify(r.vards) + ",\n        \"punkti\": " + r.punkti + "\n    }";
    });
    return "[\n" + items.join(",\n") + "\n]";
  }

  function finish() {
    addLine(vards + ", tev ir " + punkti + " no " + jautajumi.length + " punktiem.", "duel-terminal-result");
    rezultati.push({ vards: vards, punkti: punkti });
    // Stabila kārtošana dilstoši, kā Python sort(key=..., reverse=True).
    rezultati = rezultati
      .map(function (r, i) { return { r: r, i: i }; })
      .sort(function (x, y) { return y.r.punkti - x.r.punkti || x.i - y.i; })
      .map(function (x) { return x.r; })
      .slice(0, 5);
    addLine("TOP 5:");
    rezultati.forEach(function (r, i) {
      addLine((i + 1) + ". " + r.vards + " - " + r.punkti, "duel-terminal-result");
    });
    addLine("PS ...\\programmesana-pamatkurss> type dati\\rezultati_66.json", "duel-terminal-command");
    addLine(jsonText(rezultati), "duel-terminal-pre");
    addLine("# Palaid vēlreiz: fails atceras rezultātus starp spēlēm.", "duel-terminal-note");
    quizForm.hidden = true;
    restart.hidden = false;
  }

  function startGame() {
    vards = "";
    punkti = 0;
    nr = -1;
    output.textContent = "";
    addLine("Ielādēti " + jautajumi.length + " jautājumi.");
    promptLabel.textContent = "Tavs vārds:";
    input.value = "";
    quizForm.hidden = false;
    restart.hidden = true;
  }

  quizForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const raw = input.value;
    addLine(promptLabel.textContent + " " + raw);
    input.value = "";

    if (nr === -1) {
      vards = raw.trim();
      nr = 0;
      showQuestion();
    } else {
      const j = jautajumi[nr];
      if (raw.trim().toLowerCase() === j.pareiza) {
        addLine("Pareizi!", "duel-terminal-result");
        punkti += 1;
      } else {
        addLine("Nepareizi. Pareizā atbilde: " + j.pareiza, "duel-terminal-error");
      }
      nr += 1;
      if (nr < jautajumi.length) {
        showQuestion();
      } else {
        finish();
      }
    }
    output.scrollTop = output.scrollHeight;
    if (quizForm.hidden) { restart.focus(); } else { input.focus(); }
  });

  restart.addEventListener("click", function () {
    startGame();
    input.focus();
  });

  startGame();
}

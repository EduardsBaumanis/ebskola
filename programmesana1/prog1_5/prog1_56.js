"use strict";

// 5.6 piemērs: gatavā "Atmiņu kāršu spēle" terminālī.
// Teksti un pārbaudes atkārto uzdevumi/56.py.
const memoryForm = document.getElementById("memory-terminal-form");

if (memoryForm) {
  const input = document.getElementById("memory-terminal-input");
  const promptLabel = document.getElementById("memory-terminal-prompt");
  const output = document.getElementById("memory-terminal-output");
  const restart = document.getElementById("memory-terminal-restart");
  const simboli = ["A", "B", "C", "D"];
  const prompts = ["Pirmā kārts:", "Otrā kārts:"];
  let klajs = [];
  let statuss = null;
  let pirma = 0;
  let step = 0;

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  // Tāpat kā jauns_klajs(): katrs simbols divreiz, tad sajauc.
  function jaunsKlajs() {
    const k = simboli.concat(simboli);
    for (let i = k.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = k[i];
      k[i] = k[j];
      k[j] = tmp;
    }
    return k;
  }

  // Tāpat kā paradit_galdu(): divas rindas pa četrām kārtīm.
  function paraditGaldu() {
    const rindas = [];
    let rinda = "";
    klajs.forEach(function (simbols, i) {
      const nr = i + 1;
      rinda += statuss.atvertas.indexOf(nr) !== -1 ? " " + simbols + "  " : "[" + nr + "] ";
      if (nr % 4 === 0) {
        rindas.push(rinda);
        rinda = "";
      }
    });
    addLine(rindas.join("\n"), "duel-terminal-pre");
  }

  function askNext() {
    promptLabel.textContent = prompts[step];
    input.value = "";
  }

  function finish() {
    paraditGaldu();
    addLine("Visi pāri atrasti!", "duel-terminal-result");
    addLine("Mēģinājumi: " + statuss.meginajumi, "duel-terminal-result");
    addLine("Atrasti pāri: " + statuss.atrasti_pari, "duel-terminal-result");
    addLine("Kļūdas: " + (statuss.meginajumi - statuss.atrasti_pari), "duel-terminal-result");
    memoryForm.hidden = true;
    restart.hidden = false;
  }

  function startGame() {
    klajs = jaunsKlajs();
    statuss = { meginajumi: 0, atrasti_pari: 0, atvertas: [] };
    step = 0;
    output.textContent = "";
    paraditGaldu();
    askNext();
    memoryForm.hidden = false;
    restart.hidden = true;
  }

  function crash(text) {
    addLine(text, "duel-terminal-error");
    addLine("# Īstā programma te apstātos. Piemērs ļauj ievadīt vēlreiz.", "duel-terminal-note");
  }

  memoryForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const raw = input.value;
    addLine(prompts[step] + " " + raw);

    // Kā Python int(): atļautas atstarpes malās un zīme, bet ne burti vai punkts.
    if (!/^\s*[+-]?\d+\s*$/.test(raw)) {
      crash("ValueError: invalid literal for int() with base 10: '" + raw + "'");
      askNext();
      return;
    }
    const nr = parseInt(raw, 10);

    if (step === 0) {
      pirma = nr;
      step = 1;
      askNext();
      return;
    }

    const otra = nr;
    step = 0;
    if (pirma === otra || statuss.atvertas.indexOf(pirma) !== -1 || statuss.atvertas.indexOf(otra) !== -1) {
      addLine("Izvēlies divas dažādas aizvērtas kārtis.", "duel-terminal-error");
      paraditGaldu();
      askNext();
      return;
    }
    // Python klajs[n - 1] ar n ārpus 1-8 dod IndexError (0 dod klajs[-1], arī Python).
    const a = pirma - 1 < 0 ? klajs.length + pirma - 1 : pirma - 1;
    const b = otra - 1 < 0 ? klajs.length + otra - 1 : otra - 1;
    statuss.meginajumi += 1;
    if (a < 0 || a >= klajs.length || b < 0 || b >= klajs.length) {
      crash("IndexError: list index out of range");
      statuss.meginajumi -= 1;
      paraditGaldu();
      askNext();
      return;
    }
    addLine(pirma + ": " + klajs[a] + ", " + otra + ": " + klajs[b]);
    if (klajs[a] === klajs[b]) {
      addLine("Pāris!", "duel-terminal-result");
      statuss.atrasti_pari += 1;
      statuss.atvertas.push(pirma);
      statuss.atvertas.push(otra);
    } else {
      addLine("Nav pāris.", "duel-terminal-error");
    }

    if (statuss.atrasti_pari >= simboli.length) {
      finish();
    } else {
      paraditGaldu();
      askNext();
    }
    output.scrollTop = output.scrollHeight;
  });

  restart.addEventListener("click", function () {
    startGame();
    input.focus();
  });

  startGame();
}

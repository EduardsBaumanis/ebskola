"use strict";

// 4.6 piemērs: gatavais "Skaitļu minētājs" terminālī.
// Teksti un pārbaudes atkārto uzdevumi/46.py un uzdevumi/spele_46.py.
const guessForm = document.getElementById("guess-terminal-form");

if (guessForm) {
  const input = document.getElementById("guess-terminal-input");
  const output = document.getElementById("guess-terminal-output");
  const restart = document.getElementById("guess-terminal-restart");
  const promptText = "Min skaitli (1-100):";
  const limits = 10;
  let patiesais = 0;
  let megi = 0;

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  // Tāpat kā salidzina() modulī spele_46.py.
  function salidzina(minetais) {
    if (minetais < patiesais) { return "par mazu"; }
    if (minetais > patiesais) { return "par lielu"; }
    return "trāpīts";
  }

  function endGame(text) {
    addLine(text, "duel-terminal-result");
    guessForm.hidden = true;
    restart.hidden = false;
  }

  function startGame() {
    patiesais = Math.floor(Math.random() * 100) + 1;
    megi = 0;
    output.textContent = "";
    addLine("Esmu izdomājis skaitli no 1 līdz 100. Tev ir 10 mēģinājumi.");
    input.value = "";
    guessForm.hidden = false;
    restart.hidden = true;
  }

  guessForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const raw = input.value;
    addLine(promptText + " " + raw);
    input.value = "";

    // Kā Python int(): atļautas atstarpes malās un zīme, bet ne burti vai punkts.
    if (!/^\s*[+-]?\d+\s*$/.test(raw)) {
      addLine("ValueError: invalid literal for int() with base 10: '" + raw + "'", "duel-terminal-error");
      addLine("# Īstā programma te apstātos. Piemērs ļauj ievadīt vēlreiz.", "duel-terminal-note");
      output.scrollTop = output.scrollHeight;
      input.focus();
      return;
    }

    megi += 1;
    const atbilde = salidzina(parseInt(raw, 10));
    addLine(megi + ". mēģinājums: " + atbilde, atbilde === "trāpīts" ? "duel-terminal-result" : "duel-terminal-line");
    if (atbilde === "trāpīts") {
      endGame("Uzminēji " + megi + " mēģinājumos!");
    } else if (megi >= limits) {
      endGame("Mēģinājumi beigušies. Skaitlis bija " + patiesais + ".");
    }
    output.scrollTop = output.scrollHeight;
    if (guessForm.hidden) { restart.focus(); } else { input.focus(); }
  });

  restart.addEventListener("click", function () {
    startGame();
    input.focus();
  });

  startGame();
}

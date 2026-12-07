"use strict";

// 8.6 piemērs: gatavais koda lauzējs terminālī.
// Teksti un loģika atkārto tema08/86.py: dators min ar bināro meklēšanu.
const crackForm = document.getElementById("crack-terminal-form");

if (crackForm) {
  const input = document.getElementById("crack-terminal-input");
  const output = document.getElementById("crack-terminal-output");
  const restart = document.getElementById("crack-terminal-restart");
  const chips = document.getElementById("crack-terminal-chips");

  const ATBILDES = ["lielaks", "mazaks", "pareizi"];
  let apaksa = 1;
  let augsa = 100;
  let minejums = 0;
  let minejumi = 0;

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function vidus(a, b) {
    return Math.floor((a + b) / 2);
  }

  // Kā simulet(): dators min zināmu skaitli bez spēlētāja.
  function simulet(slepenais, a, b) {
    let skaits = 0;
    while (a <= b) {
      const m = vidus(a, b);
      skaits += 1;
      if (m === slepenais) {
        return skaits;
      }
      if (m < slepenais) {
        a = m + 1;
      } else {
        b = m - 1;
      }
    }
    return skaits;
  }

  function efektivitate() {
    addLine("Cik minējumu vajag sliktākajā gadījumā?");
    [10, 100, 1000].forEach(function (n) {
      let sliktakais = 0;
      for (let s = 1; s <= n; s++) {
        sliktakais = Math.max(sliktakais, simulet(s, 1, n));
      }
      addLine(n + " skaitļi: lineārā " + n + ", binārā " + sliktakais);
    });
  }

  function nakamaisMinejums() {
    minejums = vidus(apaksa, augsa);
    minejumi += 1;
    addLine(minejumi + ". minējums: " + minejums);
  }

  function beigas() {
    crackForm.hidden = true;
    chips.hidden = true;
    restart.hidden = false;
  }

  function startGame() {
    apaksa = 1;
    augsa = 100;
    minejumi = 0;
    output.textContent = "";
    addLine("=== Koda lauzējs ===");
    efektivitate();
    addLine(" ");   // tukšā rinda no print()
    addLine("Iedomājies skaitli no 1 līdz 100.");
    addLine("Atbildi ar lielaks, mazaks vai pareizi.");
    nakamaisMinejums();
    input.value = "";
    crackForm.hidden = false;
    chips.hidden = false;
    restart.hidden = true;
  }

  function atbildet(raw) {
    addLine("Tavs skaitlis ir: " + raw);
    const atbilde = raw.trim().toLowerCase();
    if (ATBILDES.indexOf(atbilde) === -1) {
      addLine("Raksti lielaks, mazaks vai pareizi.", "duel-terminal-error");
    } else if (atbilde === "pareizi") {
      addLine("Uzminēju! Minējumi: " + minejumi, "duel-terminal-result");
      beigas();
    } else {
      if (atbilde === "lielaks") {
        apaksa = minejums + 1;
      } else {
        augsa = minejums - 1;
      }
      if (apaksa <= augsa) {
        nakamaisMinejums();
      } else {
        addLine("Pretruna! Starp " + augsa + " un " + apaksa + " nav neviena vesela skaitļa.", "duel-terminal-error");
        beigas();
      }
    }
    output.scrollTop = output.scrollHeight;
    if (crackForm.hidden) { restart.focus(); } else { input.focus(); }
  }

  crackForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const raw = input.value;
    input.value = "";
    atbildet(raw);
  });

  chips.addEventListener("click", function (event) {
    const poga = event.target.closest("button[data-atbilde]");
    if (poga) {
      atbildet(poga.dataset.atbilde);
    }
  });

  restart.addEventListener("click", function () {
    startGame();
    input.focus();
  });

  startGame();
}

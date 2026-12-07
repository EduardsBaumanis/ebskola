"use strict";

// 3.6 piemērs: gatavā spēle "Gudrais Akmens-Šķēres-Papīrīts" terminālī.
// Teksti un pārbaudes atkārto uzdevumi/36.py.
const aspForm = document.getElementById("asp-terminal-form");

if (aspForm) {
  const promptLabel = document.getElementById("asp-terminal-prompt");
  const input = document.getElementById("asp-terminal-input");
  const output = document.getElementById("asp-terminal-output");
  const restart = document.getElementById("asp-terminal-restart");
  const varianti = ["akmens", "skeres", "papirs"];
  const targetPrompt = "Līdz cik uzvarām spēlējam (1-5)?";
  const movePrompt = "Tavs gājiens:";
  let step = "target";
  let target = 0;
  let mine = 0;
  let computer = 0;

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function finish() {
    if (mine > computer) {
      addLine("Spēli uzvarēji tu!", "duel-terminal-result");
    } else if (computer > mine) {
      addLine("Spēli uzvarēja dators.", "duel-terminal-result");
    } else {
      addLine("Spēle beidzās neizšķirti.", "duel-terminal-result");
    }
    aspForm.hidden = true;
    restart.hidden = false;
  }

  function startGame() {
    step = "target";
    target = 0;
    mine = 0;
    computer = 0;
    output.textContent = "";
    addLine("Atļautie gājieni:");
    varianti.forEach(function (variants) {
      addLine("- " + variants);
    });
    promptLabel.textContent = targetPrompt;
    input.value = "";
    aspForm.hidden = false;
    restart.hidden = true;
  }

  function askTarget(raw) {
    addLine(targetPrompt + " " + raw);
    // Kā Python int(): atļautas atstarpes malās un zīme, bet ne burti vai punkts.
    if (!/^\s*[+-]?\d+\s*$/.test(raw)) {
      addLine("Ievadi skaitli, piemēram 3.", "duel-terminal-error");
      return;
    }
    const value = parseInt(raw, 10);
    if (value < 1 || value > 5) {
      addLine("Skaitlim jābūt no 1 līdz 5.", "duel-terminal-error");
      return;
    }
    target = value;
    addLine("Uzvar tas, kurš pirmais iegūst " + target + ". Lai beigtu agrāk, raksti stop.", "duel-terminal-note");
    step = "move";
    promptLabel.textContent = movePrompt;
  }

  function playRound(raw) {
    addLine(movePrompt + " " + raw);
    const gajiens = raw.toLowerCase().trim();
    if (gajiens === "stop") {
      finish();
      return;
    }
    if (varianti.indexOf(gajiens) === -1) {
      addLine("Tāda gājiena nav. Raksti akmens, skeres vai papirs.", "duel-terminal-error");
      return;
    }
    const dators = varianti[Math.floor(Math.random() * varianti.length)];
    addLine("Dators: " + dators);
    if (gajiens === dators) {
      addLine("Neizšķirts.");
    } else if ((gajiens === "akmens" && dators === "skeres") ||
               (gajiens === "skeres" && dators === "papirs") ||
               (gajiens === "papirs" && dators === "akmens")) {
      addLine("Raundu uzvar tu!", "duel-terminal-result");
      mine += 1;
    } else {
      addLine("Raundu uzvar dators!", "duel-terminal-error");
      computer += 1;
    }
    addLine("Rezultāts: tu " + mine + ", dators " + computer, "duel-terminal-note");
    if (mine === target || computer === target) {
      finish();
    }
  }

  aspForm.addEventListener("submit", function (event) {
    event.preventDefault();
    // input() pieņem arī tukšu rindu, tāpēc tukšu ievadi apstrādā kā parastu.
    const raw = input.value;
    if (step === "target") {
      askTarget(raw);
    } else {
      playRound(raw);
    }
    input.value = "";
    output.scrollTop = output.scrollHeight;
    if (!aspForm.hidden) {
      input.focus();
    } else {
      restart.focus();
    }
  });

  restart.addEventListener("click", function () {
    startGame();
    input.focus();
  });

  startGame();
}

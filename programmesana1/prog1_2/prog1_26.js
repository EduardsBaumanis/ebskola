"use strict";

const duelForm = document.getElementById("duel-terminal-form");

if (duelForm) {
  const promptLabel = document.getElementById("duel-terminal-prompt");
  const input = document.getElementById("duel-terminal-input");
  const output = document.getElementById("duel-terminal-output");
  const restart = document.getElementById("duel-terminal-restart");
  const prompts = [
    "Ievadi varoņa vārdu:",
    "Uzbrukuma spēks (vesels skaitlis, piem., 7):",
    "Veiksmes koeficients (piem., 1.5):"
  ];
  let step = 0;
  let name = "";
  let power = 0;
  let luck = 0;

  function addLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "duel-terminal-line";
    line.textContent = text;
    output.appendChild(line);
  }

  function resetGame() {
    step = 0;
    name = "";
    power = 0;
    luck = 0;
    output.textContent = "";
    promptLabel.textContent = prompts[0];
    input.value = "";
    duelForm.hidden = false;
    restart.hidden = true;
    input.focus();
  }

  duelForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const answer = input.value.trim();

    if (!answer) {
      addLine("Ievadi atbildi, lai turpinātu.", "duel-terminal-error");
      input.focus();
      return;
    }

    if (step === 1 && !/^[+-]?\d+$/.test(answer)) {
      addLine(prompts[step] + " " + answer);
      addLine("ValueError: invalid literal for int() with base 10: '" + answer + "'", "duel-terminal-error");
      addLine("# Īstā programma te apstātos. Piemērs ļauj ievadīt vēlreiz.", "duel-terminal-note");
      input.value = "";
      input.focus();
      return;
    }

    if (step === 2 && !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(answer)) {
      addLine(prompts[step] + " " + answer);
      addLine("ValueError: could not convert string to float: '" + answer + "'", "duel-terminal-error");
      addLine("# Īstā programma te apstātos. Piemērs ļauj ievadīt vēlreiz.", "duel-terminal-note");
      input.value = "";
      input.focus();
      return;
    }

    addLine(prompts[step] + " " + answer);

    if (step === 0) {
      name = answer;
    } else if (step === 1) {
      power = Number(answer);
    } else {
      luck = Number(answer);
      const base = power ** 2;
      const points = base * luck;
      const stars = Math.floor(base / 10);
      const rest = ((base % 10) + 10) % 10;
      addLine(name + " duelī iegūst " + points.toFixed(1) + " punktus!", "duel-terminal-result");
      addLine("Zvaigznes: " + stars + ", pāri palikuši " + rest + " pamata punkti.", "duel-terminal-result");
      duelForm.hidden = true;
      restart.hidden = false;
      return;
    }

    step += 1;
    promptLabel.textContent = prompts[step];
    input.value = "";
    input.focus();
  });

  restart.addEventListener("click", resetGame);
}

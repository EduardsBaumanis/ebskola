"use strict";

const duelForm = document.getElementById("duel-terminal-form");

if (duelForm) {
  const promptLabel = document.getElementById("duel-terminal-prompt");
  const input = document.getElementById("duel-terminal-input");
  const output = document.getElementById("duel-terminal-output");
  const restart = document.getElementById("duel-terminal-restart");
  const prompts = [
    "Ievadi varoņa vārdu:",
    "Uzbrukuma spēks:",
    "Veiksmes koeficients:"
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
      addLine("Uzbrukuma spēkam jābūt veselam skaitlim.", "duel-terminal-error");
      input.value = "";
      input.focus();
      return;
    }

    if (step === 2 && !Number.isFinite(Number(answer))) {
      addLine("Veiksmes koeficientam jābūt skaitlim.", "duel-terminal-error");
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
      const points = power ** 2 * luck;
      addLine(name + " duelī iegūst " + points.toFixed(1) + " punktus!", "duel-terminal-result");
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

/* Optional reading aids. All instructions and downloads work without JavaScript. */
"use strict";

document.querySelectorAll("[data-copy]").forEach(function (button) {
  button.addEventListener("click", async function () {
    const source = document.getElementById(button.dataset.copy);
    const status = button.closest("section").querySelector(".copy-status");
    if (!source || !status) return;
    try {
      await navigator.clipboard.writeText(source.textContent);
      status.textContent = "Kods nokopēts. VS Code ielīmē ar Ctrl+V.";
    } catch (_) {
      const details = source.closest("details");
      if (details) details.open = true;
      const range = document.createRange();
      range.selectNodeContents(source);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = "Kods ir iezīmēts. Nospied Ctrl+C, pēc tam VS Code — Ctrl+V.";
    }
  });
});

// Finished-work example frames: "Atjaunot" returns the example page to its first screen.
document.querySelectorAll("[data-demo-reload]").forEach(function (button) {
  button.hidden = false;
  button.addEventListener("click", function () {
    const frame = button.closest(".demo-browser").querySelector("iframe");
    if (frame) frame.src = frame.getAttribute("src");
  });
});

const taskSteps = Array.from(document.querySelectorAll(".lesson-task > .step-list > li"));
if (taskSteps.length) {
  // Keep existing Datorika 9 marks when moving to the shared script.
  const datorika = document.body.classList.contains("datorika-kurss");
  const path = location.pathname.replace(/\/$/, "").replace(/\.html$/, "");
  // Datorika 9 lessons moved from /datorika9/dat9_11 into /datorika9/dat9_1/nodarbibas/dat9_11;
  // the key keeps the old flat path so marks saved before the move still load.
  const key = datorika
    ? "datorika9-2026-09-soļi:/datorika9/" + path.split("/").pop()
    : "ebskola-soļi-v1:" + path;
  let saved = [];
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    if (Array.isArray(value)) saved = value;
  } catch (_) { /* Step markers also work when storage is unavailable. */ }

  const panel = document.createElement("div");
  panel.className = "step-progress";
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  const reset = document.createElement("button");
  reset.type = "button";
  reset.textContent = "Noņemt soļu atzīmes";
  panel.append(status, reset);
  document.querySelector("#uzdevums-1").before(panel);

  const boxes = taskSteps.map(function (step, index) {
    const box = document.createElement("input");
    box.type = "checkbox";
    box.className = "step-check";
    const task = step.closest(".lesson-task");
    const number = Array.from(step.parentElement.children).indexOf(step) + 1;
    const label = task.querySelector(".task-number").textContent.trim().replace(/\s*[-–—:]$/, "").split(" · ")[0];
    box.setAttribute("aria-label", label + ": atzīmēt " + number + ". soli kā paveiktu");
    box.checked = saved[index] === true;
    step.prepend(box);
    return box;
  });
  function update() {
    status.textContent = "Atzīmēti " + boxes.filter(function (box) { return box.checked; }).length + " no " + boxes.length + " soļiem.";
    try { localStorage.setItem(key, JSON.stringify(boxes.map(function (box) { return box.checked; }))); } catch (_) { /* Optional. */ }
  }
  boxes.forEach(function (box) { box.addEventListener("change", update); });
  reset.addEventListener("click", function () {
    boxes.forEach(function (box) { box.checked = false; });
    update();
  });
  update();
}

// Gray thumbs-down at the end of each task step: an anonymous signal to the teacher that the step
// was unclear or hard. /api/steps (functions/api/steps.js) writes it to the "Soļu atsauksmes" tab
// of the teacher's Google Sheet. After the click the student may add a short comment; a second
// click takes the thumbs-down back. Nothing about the student is sent.
const flagSteps = Array.from(document.querySelectorAll(".lesson-task > .step-list > li, .extra-task > .step-list > li"));
if (flagSteps.length) {
  const lesson = location.pathname.replace(/\/$/, "").replace(/\.html$/, "");
  const flagKey = "ebskola-neskaidri-v1:" + lesson;
  // Step position on the page -> id of its row in the sheet, so the thumbs-down stays pressed
  // after a reload and can still be taken back.
  let flags = {};
  try {
    const value = JSON.parse(localStorage.getItem(flagKey) || "{}");
    if (value && typeof value === "object" && !Array.isArray(value)) flags = value;
  } catch (_) { /* Thumbs-down also works when storage is unavailable. */ }
  const saveFlags = function () {
    try { localStorage.setItem(flagKey, JSON.stringify(flags)); } catch (_) { /* Optional. */ }
  };

  const tidy = function (text) { return text.replace(/\s+/g, " ").trim(); };
  const thumb = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">' +
    '<path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/></svg>';

  const post = async function (body) {
    const response = await fetch("/api/steps", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    });
    const reply = await response.json().catch(function () { return {}; });
    if (!response.ok || !reply.ok) throw new Error(reply.detail || reply.error || "HTTP " + response.status);
    return reply;
  };

  // "1. uzdevums: Sagatavo darba mapi" or "Papildu uzdevums: Pievieno otru noteikumu".
  const taskName = function (task) {
    if (task.matches(".extra-task")) return tidy(task.querySelector("summary").textContent);
    const number = task.querySelector(".task-number");
    const title = task.querySelector("h2");
    const short = number ? tidy(number.textContent).split(" · ")[0].replace(/\s*[-–—:]$/, "") : "Uzdevums";
    return title ? short + ": " + tidy(title.textContent) : short;
  };

  const stepText = function (step) {
    const copy = step.cloneNode(true);
    copy.querySelectorAll(".step-check, .step-flag, .step-flag-note").forEach(function (node) { node.remove(); });
    return tidy(copy.textContent).slice(0, 300);
  };

  flagSteps.forEach(function (step, index) {
    const task = step.parentElement.parentElement;
    const number = Array.from(step.parentElement.children).indexOf(step) + 1;
    const name = taskName(task);
    const short = name.split(":")[0];

    const button = document.createElement("button");
    button.type = "button";
    button.className = "step-flag";
    button.innerHTML = thumb;
    button.setAttribute("aria-label", short + ", " + number + ". solis: neskaidrs vai grūts");
    let note = null;

    const setPressed = function (pressed) {
      button.setAttribute("aria-pressed", String(pressed));
      button.title = pressed
        ? "Skolotājs redz, ka šis solis bija grūts. Nospied vēlreiz, lai atsauktu."
        : "Šis solis bija neskaidrs vai grūts";
    };
    const say = function (text, failed) {
      if (!note) {
        note = document.createElement("div");
        note.className = "step-flag-note";
        const status = document.createElement("p");
        status.className = "step-flag-status";
        status.setAttribute("role", "status");
        note.append(status);
        step.append(note);
      }
      const status = note.querySelector(".step-flag-status");
      status.textContent = text;
      status.classList.toggle("is-failed", Boolean(failed));
    };
    const closeNote = function () {
      if (note) note.remove();
      note = null;
    };

    const askComment = function (id) {
      const form = document.createElement("form");
      form.className = "step-flag-form";
      const label = document.createElement("label");
      label.textContent = "Kas nebija skaidrs? (nav obligāti)";
      const field = document.createElement("textarea");
      field.rows = 2;
      field.maxLength = 300;
      label.append(field);
      const send = document.createElement("button");
      send.type = "submit";
      send.textContent = "Sūtīt komentāru";
      form.append(label, send);
      note.append(form);
      form.addEventListener("submit", async function (event) {
        event.preventDefault();
        const comment = tidy(field.value);
        if (!comment) {
          field.focus();
          return;
        }
        send.disabled = true;
        try {
          await post({ action: "comment", id: id, comment: comment });
          form.remove();
          say("Komentārs nosūtīts. Paldies!");
        } catch (error) {
          console.error("Komentārs nav nosūtīts:", error);
          say("Komentāru neizdevās nosūtīt. Pārbaudi interneta savienojumu un mēģini vēlreiz.", true);
          send.disabled = false;
        }
      });
    };

    setPressed(Boolean(flags[index]));
    button.addEventListener("click", async function () {
      if (button.getAttribute("aria-busy") === "true") return;
      button.setAttribute("aria-busy", "true");
      try {
        if (flags[index]) {
          await post({ action: "undo", id: flags[index] });
          delete flags[index];
          saveFlags();
          setPressed(false);
          closeNote();
        } else {
          const reply = await post({
            action: "flag",
            lesson: lesson,
            anchor: task.id || "",
            task: name,
            step: number,
            text: stepText(step),
          });
          flags[index] = reply.id;
          saveFlags();
          setPressed(true);
          closeNote();
          say("Paldies! Skolotājs redzēs, ka šis solis bija grūts.");
          askComment(reply.id);
        }
      } catch (error) {
        console.error("Soļa atzīme nav nosūtīta:", error);
        say("Neizdevās nosūtīt. Pārbaudi interneta savienojumu un mēģini vēlreiz.", true);
      }
      button.removeAttribute("aria-busy");
    });
    step.append(" ", button);
  });
}

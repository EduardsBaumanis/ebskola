"use strict";

// 7.6 piemērs: gatavais pasākuma plānotājs izklājlapā.
// Izvēlnes komandas dara to pašu, ko Apps Script funkcijas atzimetNokavetos
// un sarakstsPaCilvekiem: krāsas mainās tikai tad, kad komandu palaiž.
const sheetDemo = document.getElementById("sheet-demo");

if (sheetDemo) {
  const grid = document.getElementById("sheet-demo-grid");
  const menuButton = document.getElementById("sheet-demo-menu-btn");
  const menu = document.getElementById("sheet-demo-menu");
  const alertBox = document.getElementById("sheet-demo-alert");
  const alertText = document.getElementById("sheet-demo-alert-text");
  const alertOk = document.getElementById("sheet-demo-alert-ok");
  const tabTasks = document.getElementById("sheet-demo-tab-uzdevumi");
  const tabPeople = document.getElementById("sheet-demo-tab-cilveki");
  const addRows = document.getElementById("sheet-demo-add");
  const reset = document.getElementById("sheet-demo-reset");

  const STATUSI = ["Gatavs", "Procesā", "Jādara"];
  const SARKANS = "#f4cccc";
  const DZELTENS = "#fff2cc";

  // Tāpat kā =TODAY()-5: datums, skaitot no šodienas.
  function pecDienam(dienas) {
    const datums = new Date();
    datums.setHours(0, 0, 0, 0);
    datums.setDate(datums.getDate() + dienas);
    return datums;
  }

  function sakumaRindas() {
    return [
      { uzdevums: "Izvēlēties datumu", kurs: "Anna", termins: pecDienam(-5), statuss: "Gatavs" },
      { uzdevums: "Rezervēt zāli", kurs: "Jānis", termins: pecDienam(-3), statuss: "Procesā" },
      { uzdevums: "Izveidot ielūgumu", kurs: "Anna", termins: pecDienam(-2), statuss: "Procesā" },
      { uzdevums: "Sastādīt viesu sarakstu", kurs: "Marta", termins: pecDienam(3), statuss: "Jādara" },
      { uzdevums: "Sagatavot mūziku", kurs: "Pēteris", termins: pecDienam(5), statuss: "Jādara" },
      { uzdevums: "Nopirkt uzkodas", kurs: "Jānis", termins: pecDienam(7), statuss: "Jādara" }
    ];
  }

  let rindas = sakumaRindas();
  let saraksts = null;      // lapa "Pa cilvēkiem" rodas pēc pirmās palaišanas
  let cilne = "uzdevumi";

  function formatDatums(datums) {
    const dd = String(datums.getDate()).padStart(2, "0");
    const mm = String(datums.getMonth() + 1).padStart(2, "0");
    return dd + "." + mm + "." + datums.getFullYear();
  }

  function cell(tag, text, className) {
    const el = document.createElement(tag);
    if (text !== undefined) {
      el.textContent = text;
    }
    if (className) {
      el.className = className;
    }
    return el;
  }

  function galvene(kolonnas) {
    const thead = document.createElement("thead");
    const tr = document.createElement("tr");
    tr.appendChild(cell("th", ""));
    kolonnas.forEach(function (burts) {
      tr.appendChild(cell("th", burts));
    });
    thead.appendChild(tr);
    return thead;
  }

  function tuksaRinda(nr, kolonnas) {
    const tr = document.createElement("tr");
    tr.appendChild(cell("th", String(nr)));
    for (let k = 0; k < kolonnas; k++) {
      tr.appendChild(cell("td", ""));
    }
    return tr;
  }

  function zimetUzdevumus() {
    const table = document.createElement("table");
    table.appendChild(galvene(["A", "B", "C", "D"]));
    const tbody = document.createElement("tbody");
    const virsraksti = document.createElement("tr");
    virsraksti.className = "sheet-head";
    virsraksti.appendChild(cell("th", "1"));
    ["Uzdevums", "Atbildīgais", "Termiņš", "Statuss"].forEach(function (teksts) {
      virsraksti.appendChild(cell("td", teksts));
    });
    tbody.appendChild(virsraksti);

    rindas.forEach(function (r, i) {
      const tr = document.createElement("tr");
      tr.appendChild(cell("th", String(i + 2)));
      tr.appendChild(cell("td", r.uzdevums));
      tr.appendChild(cell("td", r.kurs));
      if (r.termins instanceof Date) {
        tr.appendChild(cell("td", formatDatums(r.termins), "sheet-date"));
      } else {
        tr.appendChild(cell("td", r.termins));
      }
      const td = document.createElement("td");
      const select = document.createElement("select");
      select.setAttribute("aria-label", "Statuss: " + r.uzdevums);
      STATUSI.forEach(function (s) {
        const opt = cell("option", s);
        opt.value = s;
        select.appendChild(opt);
      });
      select.value = r.statuss;
      select.addEventListener("change", function () {
        r.statuss = select.value;
      });
      td.appendChild(select);
      tr.appendChild(td);
      if (r.krasa) {
        Array.from(tr.querySelectorAll("td")).forEach(function (c) {
          c.style.background = r.krasa;
        });
      }
      tbody.appendChild(tr);
    });
    for (let nr = rindas.length + 2; nr <= 10; nr++) {
      tbody.appendChild(tuksaRinda(nr, 4));
    }
    table.appendChild(tbody);
    return table;
  }

  function zimetSarakstu() {
    const table = document.createElement("table");
    table.appendChild(galvene(["A", "B"]));
    const tbody = document.createElement("tbody");
    const visas = [["Atbildīgais", "Uzdevumi"]].concat(saraksts);
    visas.forEach(function (rinda, i) {
      const tr = document.createElement("tr");
      if (i === 0) {
        tr.className = "sheet-head";
      }
      tr.appendChild(cell("th", String(i + 1)));
      tr.appendChild(cell("td", rinda[0]));
      tr.appendChild(cell("td", rinda[1]));
      tbody.appendChild(tr);
    });
    for (let nr = visas.length + 1; nr <= 10; nr++) {
      tbody.appendChild(tuksaRinda(nr, 2));
    }
    table.appendChild(tbody);
    return table;
  }

  function zimet() {
    grid.replaceChildren(cilne === "uzdevumi" ? zimetUzdevumus() : zimetSarakstu());
    tabPeople.hidden = saraksts === null;
    tabTasks.setAttribute("aria-selected", String(cilne === "uzdevumi"));
    tabPeople.setAttribute("aria-selected", String(cilne === "cilveki"));
    addRows.disabled = rindas.length > 6;
  }

  function aizvertIzvelni() {
    menu.hidden = true;
    menuButton.setAttribute("aria-expanded", "false");
  }

  function paradit(teksts) {
    alertText.textContent = teksts;
    alertBox.hidden = false;
    alertOk.focus();
  }

  // Kā atzimetNokavetos(): dzeltens, ja nav datums; sarkans, ja nokavēts un nav Gatavs.
  function atzimetNokavetos() {
    const sodien = pecDienam(0);
    let nokaveti = 0;
    rindas.forEach(function (r) {
      if (!(r.termins instanceof Date)) {
        r.krasa = DZELTENS;
      } else if (r.termins < sodien && r.statuss !== "Gatavs") {
        r.krasa = SARKANS;
        nokaveti += 1;
      } else {
        r.krasa = null;
      }
    });
    cilne = "uzdevumi";
    zimet();
    paradit("Nokavēti uzdevumi: " + nokaveti);
  }

  // Kā sarakstsPaCilvekiem(): katram atbildīgajam viņa darbi, kas nav Gatavs.
  function sarakstsPaCilvekiem() {
    const pec = {};
    const seciba = [];
    rindas.forEach(function (r) {
      if (r.statuss === "Gatavs") {
        return;
      }
      if (pec[r.kurs] === undefined) {
        pec[r.kurs] = [];
        seciba.push(r.kurs);
      }
      pec[r.kurs].push(r.uzdevums);
    });
    saraksts = seciba.map(function (kurs) {
      return [kurs, pec[kurs].join(", ")];
    });
    cilne = "cilveki";
    zimet();
  }

  menuButton.addEventListener("click", function () {
    const atvert = menu.hidden;
    menu.hidden = !atvert;
    menuButton.setAttribute("aria-expanded", String(atvert));
    if (atvert) {
      menu.querySelector("button").focus();
    }
  });

  menu.addEventListener("click", function (event) {
    const poga = event.target.closest("button[data-komanda]");
    if (!poga) {
      return;
    }
    aizvertIzvelni();
    if (poga.dataset.komanda === "nokavetie") {
      atzimetNokavetos();
    } else {
      sarakstsPaCilvekiem();
      menuButton.focus();
    }
  });

  sheetDemo.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !menu.hidden) {
      aizvertIzvelni();
      menuButton.focus();
    }
  });

  document.addEventListener("click", function (event) {
    if (!menu.hidden && !menu.contains(event.target) && event.target !== menuButton) {
      aizvertIzvelni();
    }
  });

  alertOk.addEventListener("click", function () {
    alertBox.hidden = true;
    menuButton.focus();
  });

  tabTasks.addEventListener("click", function () {
    cilne = "uzdevumi";
    zimet();
  });

  tabPeople.addEventListener("click", function () {
    cilne = "cilveki";
    zimet();
  });

  // 2. uzdevuma pārbaudes rindas: 8. rindā teksts, 9. rindā nokavēts datums.
  addRows.addEventListener("click", function () {
    rindas.push({ uzdevums: "Saskaņot ar direktoru", kurs: "Marta", termins: "nākamnedēļ", statuss: "Jādara" });
    rindas.push({ uzdevums: "Savākt naudu", kurs: "Pēteris", termins: pecDienam(-4), statuss: "Jādara" });
    cilne = "uzdevumi";
    zimet();
  });

  reset.addEventListener("click", function () {
    rindas = sakumaRindas();
    saraksts = null;
    cilne = "uzdevumi";
    alertBox.hidden = true;
    aizvertIzvelni();
    zimet();
  });

  zimet();
}

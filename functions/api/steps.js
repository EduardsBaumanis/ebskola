// Cloudflare Pages Function: /api/steps
//
// The gray thumbs-down at the end of each lesson step (lesson.js) posts here. Each click becomes
// one row on the tab "Soļu atsauksmes" of the same Google Sheet as the test results
// (functions/api/tests.js), so the teacher sees which steps students find unclear or hard.
// It is anonymous: no name or class is sent or stored.
//
// POST {"action": "flag", "lesson", "anchor", "task", "step", "text"}
//      adds a row and answers {"ok": true, "id"}. The id is random and only the student's
//      browser knows it, so only that browser can comment on or undo its own row.
// POST {"action": "comment", "id", "comment"} writes the student's comment into that row.
// POST {"action": "undo", "id"} deletes that row (the thumbs-down was pressed by mistake).
// GET  checks the setup: {"ok": true, "tab": "missing" | "empty" | "ready"}. It never writes.
//
// The tab is found by its name, so it can sit anywhere among the tabs, but renaming it makes
// the next click start a new tab. It is created on the first click if it does not exist.
// Every column is found by its header in row 1, so the teacher may move or hide columns and add
// their own (for example "Izlabots"), but should not rename the nine header cells.
// The "ID" column ties a row to the student's browser for comment and undo; it may be hidden.
//
// Uses the secret GOOGLE_SERVICE_ACCOUNT_JSON set up for tests.js; nothing more to set up.
// The sign-in code below is a copy of the one in tests.js, kept separate so neither
// endpoint can break the other.

const SHEET_ID = "1w5BbnJJ1YUyZqJHmi3LzQEWp6iySepI_ksfUdXYGHNw";
const SHEET_API = "https://sheets.googleapis.com/v4/spreadsheets/" + SHEET_ID;
const TOKEN_URL = "https://oauth2.googleapis.com/token";

const TAB = "Soļu atsauksmes";
const HEADER = ["Laiks", "Kurss", "Nodarbība", "Uzdevums", "Solis", "Soļa teksts", "Komentārs", "Saite", "ID"];
// The lesson file name starts with the course.
const COURSES = {
  dat9: "Datorika 9",
  prog1: "Programmēšana I",
  prog2: "Programmēšana II",
  rbtk7: "Robotika",
};
const MAX_TASK = 120;
const MAX_TEXT = 300;
const MAX_COMMENT = 300;
const MAX_STEP = 99;
const ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// Reused while the same worker instance stays alive.
let cachedToken = null;
// The tab's sheetId and title; cleared when a request fails, in case the tab was renamed or deleted.
let cachedTab = null;

class SetupError extends Error {
  constructor(code, detail) {
    super(detail);
    this.code = code;
  }
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function base64url(input) {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : new Uint8Array(input);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function accessToken(env) {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && cachedToken.expires > now + 60) return cachedToken.value;

  let account;
  try {
    account = JSON.parse(env.GOOGLE_SERVICE_ACCOUNT_JSON);
  } catch (_) {
    throw new SetupError("config", "Secret GOOGLE_SERVICE_ACCOUNT_JSON is missing or is not the JSON key file.");
  }
  if (!account || !account.client_email || !account.private_key) {
    throw new SetupError("config", "GOOGLE_SERVICE_ACCOUNT_JSON has no client_email or private_key.");
  }

  const claims = {
    iss: account.client_email,
    scope: "https://www.googleapis.com/auth/spreadsheets",
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  };
  const unsigned = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" })) + "." + base64url(JSON.stringify(claims));
  let signature;
  try {
    const pem = account.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
    const der = Uint8Array.from(atob(pem), function (char) { return char.charCodeAt(0); });
    const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
    signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned));
  } catch (_) {
    throw new SetupError("config", "The private_key in GOOGLE_SERVICE_ACCOUNT_JSON cannot be read.");
  }

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: unsigned + "." + base64url(signature),
    }),
  });
  const data = await response.json().catch(function () { return {}; });
  if (!response.ok || !data.access_token) {
    throw new SetupError("auth", data.error_description || data.error || "Google refused the service account key.");
  }
  cachedToken = { value: data.access_token, expires: now + (data.expires_in || 3600) };
  return cachedToken.value;
}

async function sheets(env, path, options) {
  const token = await accessToken(env);
  const request = Object.assign({}, options);
  request.headers = Object.assign({ Authorization: "Bearer " + token }, request.headers);
  if (request.body) request.headers["Content-Type"] = "application/json";
  const response = await fetch(SHEET_API + path, request);
  const data = await response.json().catch(function () { return {}; });
  if (!response.ok) {
    cachedTab = null;
    throw new SetupError("sheet", (data.error && data.error.message) || "Google Sheets answered " + response.status + ".");
  }
  return data;
}

async function findTab(env) {
  const data = await sheets(env, "?fields=sheets.properties(sheetId,title)");
  const found = (data.sheets || [])
    .map(function (sheet) { return sheet.properties; })
    .find(function (properties) { return properties.title === TAB; });
  return found ? { id: found.sheetId, title: found.title } : null;
}

// The feedback tab; with create, it is added (header row frozen) when missing.
async function feedbackTab(env, create) {
  if (cachedTab) return cachedTab;
  let tab = await findTab(env);
  if (!tab && create) {
    try {
      const reply = await sheets(env, ":batchUpdate", {
        method: "POST",
        body: JSON.stringify({
          requests: [{ addSheet: { properties: { title: TAB, gridProperties: { frozenRowCount: 1 } } } }],
        }),
      });
      const properties = reply.replies[0].addSheet.properties;
      tab = { id: properties.sheetId, title: properties.title };
    } catch (error) {
      // Two first clicks at once: the other request may have just added it.
      tab = await findTab(env);
      if (!tab) throw error;
    }
  }
  cachedTab = tab;
  return tab;
}

function values(tab, cells) {
  return "/values/" + encodeURIComponent("'" + tab.title.replace(/'/g, "''") + "'!" + cells);
}

function columnLetter(index) {
  let letters = "";
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    letters = String.fromCharCode(65 + ((n - 1) % 26)) + letters;
  }
  return letters;
}

async function headerRow(env, tab) {
  const data = await sheets(env, values(tab, "1:1"));
  return ((data.values && data.values[0]) || []).map(function (cell) { return String(cell).trim(); });
}

// Row number (1-based) and column letters of the row holding this id, or null.
async function locate(env, tab, id) {
  const header = await headerRow(env, tab);
  const idColumn = header.indexOf("ID");
  const commentColumn = header.indexOf("Komentārs");
  if (idColumn < 0 || commentColumn < 0) {
    throw new SetupError("header", "The tab \"" + TAB + "\" needs the header cells \"ID\" and \"Komentārs\" in row 1.");
  }
  const letter = columnLetter(idColumn);
  const data = await sheets(env, values(tab, letter + ":" + letter));
  const index = (data.values || []).findIndex(function (row) { return row[0] === id; });
  if (index < 1) return null; // Row 1 is the header.
  return { row: index + 1, comment: columnLetter(commentColumn) };
}

function fail(error) {
  if (error instanceof SetupError) {
    console.error("steps:", error.code, error.message);
    return json({ ok: false, error: error.code, detail: error.message }, 502);
  }
  console.error("steps:", error);
  return json({ ok: false, error: "server" }, 500);
}

function clean(value) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
}

function shorten(text, max) {
  return text.length > max ? text.slice(0, max - 1).trimEnd() + "…" : text;
}

// The flag comes from a public page, so nothing in it is trusted.
function readFlag(body) {
  const lesson = typeof body.lesson === "string" ? body.lesson : "";
  const match = /^\/(?:[a-z0-9_-]+\/){1,3}([a-z0-9]+)_(\d{2,3})$/.exec(lesson);
  if (!match || !COURSES[match[1]]) return null;
  const anchor = typeof body.anchor === "string" && /^[a-z0-9-]{1,40}$/.test(body.anchor) ? body.anchor : "";
  const task = clean(body.task);
  const text = clean(body.text);
  if (!task || task.length > MAX_TASK * 2 || text.length > MAX_TEXT * 2) return null;
  if (!Number.isInteger(body.step) || body.step < 1 || body.step > MAX_STEP) return null;
  return {
    course: COURSES[match[1]],
    lesson: match[1] + "_" + match[2],
    path: lesson + (anchor ? "#" + anchor : ""),
    task: shorten(task, MAX_TASK),
    step: body.step,
    text: shorten(text, MAX_TEXT),
  };
}

async function addFlag(env, origin, flag) {
  const tab = await feedbackTab(env, true);
  const id = crypto.randomUUID();
  const time = new Date().toLocaleString("sv-SE", { timeZone: "Europe/Riga" });
  const cells = { "Laiks": time, "Kurss": flag.course, "Nodarbība": flag.lesson, "Uzdevums": flag.task, "Solis": flag.step,
    "Soļa teksts": flag.text, "Komentārs": "", "Saite": origin + flag.path, "ID": id };
  // Each value goes under its header, so the teacher may move columns or add their own.
  let header = await headerRow(env, tab);
  const rows = [];
  if (!header.some(Boolean)) {
    header = HEADER;
    rows.push(HEADER);
  }
  const missing = HEADER.filter(function (name) { return !header.includes(name); });
  if (missing.length) {
    throw new SetupError("header", "The tab \"" + TAB + "\" is missing the header cells: " + missing.join(", ") + ".");
  }
  rows.push(header.map(function (name) { return Object.prototype.hasOwnProperty.call(cells, name) ? cells[name] : ""; }));
  // RAW stores every value as plain text, so nothing a student types can run as a formula.
  await sheets(env, values(tab, "A1") + ":append?valueInputOption=RAW&insertDataOption=INSERT_ROWS", {
    method: "POST",
    body: JSON.stringify({ values: rows }),
  });
  return json({ ok: true, id: id });
}

async function addComment(env, id, comment) {
  const tab = await feedbackTab(env, false);
  const place = tab && await locate(env, tab, id);
  if (!place) return json({ ok: false, error: "not-found" }, 404);
  await sheets(env, values(tab, place.comment + place.row) + "?valueInputOption=RAW", {
    method: "PUT",
    body: JSON.stringify({ values: [[comment]] }),
  });
  return json({ ok: true });
}

async function undo(env, id) {
  const tab = await feedbackTab(env, false);
  const place = tab && await locate(env, tab, id);
  // Already gone (the teacher may have deleted it): the student's wish is met.
  if (!place) return json({ ok: true });
  await sheets(env, ":batchUpdate", {
    method: "POST",
    body: JSON.stringify({
      requests: [{
        deleteDimension: { range: { sheetId: tab.id, dimension: "ROWS", startIndex: place.row - 1, endIndex: place.row } },
      }],
    }),
  });
  return json({ ok: true });
}

export async function onRequestPost(context) {
  const request = context.request;
  const own = new URL(request.url).origin;
  const origin = request.headers.get("Origin");
  if (origin && origin !== own) return json({ ok: false, error: "origin" }, 403);

  const text = await request.text();
  if (text.length > 3000) return json({ ok: false, error: "too-large" }, 413);
  let body;
  try {
    body = JSON.parse(text);
  } catch (_) {
    return json({ ok: false, error: "invalid" }, 400);
  }
  if (!body || typeof body !== "object") return json({ ok: false, error: "invalid" }, 400);

  try {
    if (body.action === "flag") {
      const flag = readFlag(body);
      if (!flag) return json({ ok: false, error: "invalid" }, 400);
      return await addFlag(context.env, own, flag);
    }
    const id = typeof body.id === "string" ? body.id : "";
    if (!ID_PATTERN.test(id)) return json({ ok: false, error: "invalid" }, 400);
    if (body.action === "comment") {
      const comment = clean(body.comment);
      if (!comment || comment.length > MAX_COMMENT) return json({ ok: false, error: "invalid" }, 400);
      return await addComment(context.env, id, comment);
    }
    if (body.action === "undo") return await undo(context.env, id);
  } catch (error) {
    return fail(error);
  }
  return json({ ok: false, error: "invalid" }, 400);
}

export async function onRequestGet(context) {
  try {
    const tab = await feedbackTab(context.env, false);
    if (!tab) return json({ ok: true, sheet: "connected", tab: "missing", hint: "The tab \"" + TAB + "\" is added on the first thumbs-down." });
    const header = await headerRow(context.env, tab);
    return json({ ok: true, sheet: "connected", tab: header.some(Boolean) ? "ready" : "empty" });
  } catch (error) {
    return fail(error);
  }
}

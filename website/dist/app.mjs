import { DemoRecords, compareNext, compareSearches, missingId, sampleNotes, startTrace, toRow } from "./records.mjs?v=search-lab";

const storageKey = "organized-records:patients.txt:v3";
const sourceRoot = "https://github.com/RipLiquid/ORGANized-Records/blob/7e0f15df/";
const $ = (id) => document.getElementById(id);
const reducedMotion = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
const activeMotion = new WeakMap();
const enterFrames = [
  { opacity: .7, transform: "translateY(3px)" },
  { opacity: 1, transform: "translateY(0)" },
];
const countFrames = [
  { opacity: .75, transform: "translateY(3px) scale(.97)" },
  { opacity: 1, transform: "translateY(0) scale(1.035)", offset: .65 },
  { opacity: 1, transform: "translateY(0) scale(1)" },
];
const successFrames = [
  { opacity: .5, transform: "rotate(-12deg) scale(.72)" },
  { opacity: 1, transform: "rotate(0) scale(1.12)", offset: .64 },
  { opacity: 1, transform: "rotate(0) scale(1)" },
];

const actions = {
  add: {
    title: "Add Patient",
    description: "Choose a sample patient and append their details as one line of the file.",
    button: "Add and save",
    view: "file",
    java: "The Java program opens the file in append mode, writes the patient, and adds a newline.",
    code: 'try (BufferedWriter bw = new BufferedWriter(\n        new FileWriter(FILE_NAME, true))) {\n    bw.write(p.toStorageString());\n    bw.newLine();\n}',
    source: "RecordManager.java",
  },
  find: {
    title: "View Patient",
    description: "Follow the search one patient at a time until the sample health card number matches.",
    button: "Start search",
    view: "list",
    java: "The loop returns the first patient whose health card number matches.",
    code: "for (Patient p : patients) {\n    if (p.getHealthCardNumber().equals(healthCardNumber)) {\n        return p;\n    }\n}\nreturn null;",
    source: "RecordManager.java",
  },
  delete: {
    title: "Delete Patient",
    description: "Delete a patient from the list and file. The undo stack remembers their original position.",
    button: "Delete patient",
    view: "file",
    java: "Once the record is found, the program saves its index on the stack and rewrites the file.",
    code: "int index = patients.indexOf(p);\npatients.remove(p);\nundoStack.push(new DeletedPatient(p, index));\nrewriteFile();",
    source: "RecordManager.java",
  },
  undo: {
    title: "Undo Delete",
    description: "Restore the most recently deleted patient to their position in the list and file.",
    button: "Restore last deletion",
    view: "stack",
    java: "Popping the stack returns the most recent deletion. The file is rewritten with the restored patient.",
    code: "DeletedPatient deleted = undoStack.pop();\nint restoreIndex = Math.min(deleted.index, patients.size());\npatients.add(restoreIndex, deleted.patient);\nrewriteFile();",
    source: "RecordManager.java",
  },
  note: {
    title: "Add Medical Note",
    description: "Attach a preset note to a sample patient. The early Java version saves the date and Base64-encoded note on the same line.",
    button: "Add medical note",
    view: "file",
    java: "The menu creates a MedicalNote, attaches it to the Patient, and saves the file.",
    code: "p.addNote(new MedicalNote(date, text));\nmanager.save();",
    source: "MainMenu.java",
  },
  exit: {
    title: "Exit",
    description: "Close the simulated program, then start it again to reload the saved file. Restart clears the undo stack.",
    button: "Exit and save",
    view: "file",
    java: "On startup, Java reads each line, splits it at the pipe characters, and rebuilds the Patient object.",
    code: 'while ((line = br.readLine()) != null) {\n    String[] parts = line.split("\\\\|");\n    // Rebuild and validate the patient before adding it.\n    Patient patient = Patient.fromStorageParts(parts);\n}',
    source: "RecordManager.java",
  },
};

const processRoutes = {
  add: {
    work: "Check the ID and add the patient",
    branches: [["Linked list", "Add a patient node"], ["patients.txt", "Append a line"]],
    results: ["Patient node added", "New line appended"],
    completed: "Patient added",
  },
  find: {
    work: "Compare IDs in the linked list",
    branches: [["Match", "Return the patient"], ["No match", "Reach the end of the list"]],
  },
  delete: {
    work: "Find the patient and remove the node",
    branches: [["Undo stack", "Remember the old position"], ["patients.txt", "Rewrite the file"]],
    results: ["Deletion saved to the stack", "File rewritten without the record"],
    completed: "Patient deleted",
  },
  undo: {
    work: "Pop the most recent deletion",
    branches: [["Linked list", "Restore the old position"], ["patients.txt", "Rewrite the file"]],
    results: ["Patient restored to their position"],
    completed: "Patient restored",
  },
  note: {
    work: "Find the patient and attach the note",
    branches: [["Patient", "Add a medical note"], ["patients.txt", "Save the encoded note"]],
    results: ["Note added to the patient", "Note saved with the record"],
    completed: "Note saved",
  },
  exit: {
    work: "Save the records and close the session",
    branches: [["patients.txt", "Write the saved records"], ["Program", "Close the session"]],
    results: ["Records saved", "Session closed"],
  },
  restart: {
    work: "Read the file and rebuild each patient",
    branches: [["patients.txt", "Read saved lines"], ["Linked list", "Recreate patient nodes"]],
  },
};

function loadStoredFile() {
  try {
    return sessionStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

const demo = new DemoRecords(loadStoredFile());
const tabs = [...document.querySelectorAll("[data-view]")];
const menu = [...document.querySelectorAll("[data-operation]")];
const patientSelect = $("patient-select");
const noteSelect = $("note-select");
const runButton = $("run-action");
const stepButton = $("step-search");
const finishButton = $("finish-search");
let operation = "find";
let trace = null;
let changedId = null;
let exited = false;

function saveFile() {
  try {
    sessionStorage.setItem(storageKey, demo.file);
  } catch {
    document.querySelector(".simulation-note").textContent =
      "Simulation only. IDs, ages, contact details, and notes are made up. Refreshing this page resets the file because tab storage is unavailable.";
  }
}

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function plural(count, singular, pluralForm = `${singular}s`) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

function playMotion(node, frames, duration = 170) {
  activeMotion.get(node)?.cancel();
  if (reducedMotion?.matches || typeof node.animate !== "function") return;
  activeMotion.set(node, node.animate(frames, { duration, easing: "cubic-bezier(.2,.75,.25,1)" }));
}

function updateCount(node, value) {
  if (node.textContent === value) return;
  const hadValue = node.textContent !== "";
  node.textContent = value;
  if (hadValue) playMotion(node, countFrames);
}

function status(message, success = false) {
  const result = $("result");
  const text = $("terminal-status");
  const icon = $("result-icon");
  const tone = success ? "success" : "";
  if (text.textContent === message && result.dataset.tone === tone) return;
  result.dataset.tone = tone;
  text.textContent = message;
  icon.textContent = success ? "✓" : "›";
  playMotion(text, enterFrames, 165);
  playMotion(icon, success ? successFrames : enterFrames, success ? 230 : 165);
}

function setProcessState(node, state) {
  node.dataset.state = state;
  if (state === "active") node.setAttribute("aria-current", "step");
  else node.removeAttribute("aria-current");
}

function renderEfficiency(route, phase) {
  const searching = route === "find";
  const undo = route === "undo";
  $("efficiency").hidden = !searching && !undo;
  $("efficiency-count").hidden = !searching;
  $("search-efficiency").hidden = !searching;
  $("undo-efficiency").hidden = !undo;
  if (undo) {
    $("undo-file-efficiency").textContent = phase === "complete"
      ? `Rewrote ${plural(demo.patients.length, "line")}, one per patient.`
      : "Write one line per patient. With a fixed record size, the work grows with the number of records.";
  }
  if (!searching) return;

  const total = demo.patients.length;
  const checked = trace?.checked.length ?? 0;
  updateCount($("efficiency-count"), `${checked} of ${total} checked`);
  $("search-steps-empty").hidden = total > 0;
  $("search-steps").replaceChildren(...demo.patients.map((patient, index) => {
    const step = element("li", String(index + 1));
    let state = "unvisited";
    if (patient.id === trace?.match?.id) state = "match";
    else if (index < checked) state = "checked";
    else if (trace && !trace.done && index === checked) {
      state = "next";
      step.setAttribute("aria-current", "step");
    }
    step.dataset.state = state;
    const label = `Record ${index + 1} · ${patient.name} · ${state}`;
    step.title = label;
    step.setAttribute("aria-label", label);
    return step;
  }));

  const comparisons = {
    current: checked,
    best: total ? 1 : null,
    average: total ? (total + 1) / 2 : null,
    worst: total,
  };
  for (const [scenario, value] of Object.entries(comparisons)) {
    const row = $(`comparison-${scenario}`);
    const bar = row.querySelector("meter");
    bar.max = Math.max(total, 1);
    bar.value = value ?? 0;
    row.querySelector(".comparison-value").textContent = value ?? "—";
  }
}

function renderProcess({
  phase = "ready",
  route = operation,
  message,
  work,
  results,
  outcome,
} = {}) {
  const path = processRoutes[route];
  $("process-status").textContent = message ?? (phase === "complete" ? path.completed : "Ready to run");
  $("process-entry").textContent = route === "restart" ? "Main" : "MainMenu";
  $("process-action").textContent = route === "restart" ? "Start program again" : actions[operation].title;
  $("process-work").textContent = work ?? path.work;
  setProcessState($("process-menu"), phase === "ready" ? "active" : "complete");
  setProcessState($("process-manager"), phase === "ready" ? "idle" : phase === "running" ? "active" : "complete");
  renderEfficiency(route, phase);

  const nodes = [$("process-branch-one"), $("process-branch-two")];
  path.branches.forEach(([label, description], index) => {
    const node = nodes[index];
    const complete = phase === "complete" && (outcome === undefined || outcome === index);
    node.querySelector("code").textContent = label;
    node.querySelector("span").textContent = complete ? (results?.[index] ?? path.results?.[index] ?? description) : description;
    setProcessState(node, complete ? "complete" : "idle");
  });
}

function showSummary(patient) {
  const summary = $("patient-summary");
  summary.replaceChildren();
  summary.hidden = !patient;
  if (!patient) return;

  summary.append(element("p", `${patient.name} · Age ${patient.age} · Contact ${patient.contact}`));
  if (!patient.notes.length) {
    summary.append(element("p", "No medical notes."));
    return;
  }

  const notes = element("ul", undefined, "summary-notes");
  for (const note of patient.notes) {
    notes.append(element("li", `${note.date} · ${note.text}`));
  }
  summary.append(notes);
}

function selectView(view, focus = false) {
  for (const tab of tabs) {
    const selected = tab.dataset.view === view;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    $(tab.getAttribute("aria-controls")).hidden = !selected;
    if (selected && focus) tab.focus();
  }
}

function revealHighlightedRow(view) {
  const row = view.querySelector(".match, .marked");
  if (!row || view.clientHeight === 0) return;
  const viewport = view.getBoundingClientRect();
  const bounds = row.getBoundingClientRect();
  if (bounds.top < viewport.top) view.scrollTop += bounds.top - viewport.top;
  else if (bounds.bottom > viewport.bottom) view.scrollTop += bounds.bottom - viewport.bottom;
}

function updateDataViews() {
  const lines = $("file-lines");
  lines.replaceChildren();
  updateCount($("file-count"), plural(demo.patients.length, "line"));
  if (!demo.patients.length) lines.append(element("p", "This file is empty.", "empty-state"));

  const linked = $("list-rows");
  linked.replaceChildren();
  if (!demo.patients.length) linked.append(element("li", "The linked list is empty.", "empty-state"));
  const checked = trace?.checked ?? [];
  $("comparison-count").textContent = plural(checked.length, "comparison");

  demo.patients.forEach((patient, index) => {
    const matched = trace?.match?.id === patient.id;
    const row = element("div", undefined, "file-line");
    if (matched) row.classList.add("match");
    if (changedId === patient.id) row.classList.add("marked");
    const lineNumber = element("span", String(index + 1));
    lineNumber.setAttribute("aria-hidden", "true");
    row.append(lineNumber, element("code", toRow(patient)));
    lines.append(row);

    let state = "Pending";
    if (!trace) state = index === 0 ? "Head" : "";
    else if (matched) state = "Match";
    else if (checked.includes(patient.id)) state = "No match";
    else if (trace.done) state = "Unvisited";
    const node = patientNode(patient, index + 1, state);
    if (matched) node.classList.add("match");
    else if (checked.at(-1) === patient.id) node.classList.add("marked");
    linked.append(node);
  });

  const stack = $("stack-rows");
  stack.replaceChildren();
  $("stack-count").textContent = plural(demo.deleted.length, "entry", "entries");
  if (!demo.deleted.length) stack.append(element("li", "Delete a patient to add an entry to the stack.", "empty-state"));
  [...demo.deleted].reverse().forEach(({ patient, index }, position) => {
    stack.append(patientNode(patient, index + 1, position === 0 ? "Top" : ""));
  });
  $("file-key").textContent = demo.patients.some((patient) => patient.notes.length)
    ? "health card number | name | age | contact | date,encoded note"
    : "health card number | name | age | contact";
  revealHighlightedRow(lines);
  revealHighlightedRow(linked);
}

function patientNode(patient, position, state) {
  const row = element("li", undefined, "list-node");
  const identity = element("div", undefined, "node-identity");
  identity.append(element("strong", patient.name), element("code", patient.id));
  row.append(element("span", String(position).padStart(2, "0"), "node-index"),
    identity, element("span", state, "node-state"));
  return row;
}

function updateButtons() {
  const tracing = operation === "find" && trace !== null;
  const canStep = tracing && !trace.done;
  runButton.textContent = exited ? "Start program again"
    : tracing ? "Restart search" : actions[operation].button;
  let unavailable = false;
  if (operation === "add" || operation === "delete") unavailable = patientSelect.value === "";
  if (operation === "note") unavailable = patientSelect.value === "" || noteSelect.value === "";
  if (operation === "undo") unavailable = demo.deleted.length === 0;
  runButton.disabled = !exited && unavailable;
  stepButton.hidden = !canStep;
  finishButton.hidden = !canStep;
}

function updateNoteOptions() {
  const patient = demo.patients.find(({ id }) => id === patientSelect.value);
  noteSelect.replaceChildren();
  sampleNotes.forEach((note, index) => {
    if (!patient || patient.notes.includes(note)) return;
    noteSelect.append(new Option(`${note.date} · ${note.text}`, String(index)));
  });
  if (!noteSelect.options.length) noteSelect.append(new Option("No unused notes for this patient", ""));
  noteSelect.disabled = noteSelect.value === "";
}

function displayAction(preferredPatient) {
  const action = actions[operation];
  $("action-title").textContent = exited ? "Program closed" : action.title;
  $("action-description").textContent = exited
    ? "Start the program again to read the saved lines into a fresh linked list."
    : action.description;
  $("java-description").textContent = action.java;
  $("java-code").textContent = action.code;
  $("java-source").href = sourceRoot + action.source;

  const needsPatient = !exited && !["undo", "exit"].includes(operation);
  $("patient-field").hidden = !needsPatient;
  $("note-field").hidden = !needsPatient || operation !== "note";
  for (const button of menu) {
    button.disabled = exited;
    button.setAttribute("aria-pressed", String(button.dataset.operation === operation));
  }
  if (needsPatient) {
    $("patient-label").textContent = operation === "add" ? "Sample patient" : "Sample health card number";
    const options = operation === "add" ? demo.available : demo.patients;
    patientSelect.replaceChildren();
    for (const { id, name } of options) {
      patientSelect.append(new Option(`${name} · ${id}`, id));
    }
    if (operation === "find") {
      patientSelect.append(new Option(`Missing record · ${missingId}`, missingId));
    }
    const knownChoice = [...patientSelect.options].some(({ value }) => value === preferredPatient);
    if (knownChoice) patientSelect.value = preferredPatient;
    else if (operation === "find" && options.length) patientSelect.value = (options[2] ?? options.at(-1)).id;
    if (!patientSelect.options.length) {
      patientSelect.append(new Option(operation === "add" ? "No unused sample patients" : "No patient records", ""));
    }
    patientSelect.disabled = patientSelect.value === "";
  }
  if (operation === "note") updateNoteOptions();
  updateButtons();
}

function chooseOperation(next, focus = false) {
  if (exited) {
    if (focus) runButton.focus();
    return;
  }
  operation = next;
  trace = null;
  changedId = null;
  showSummary(null);
  displayAction();
  selectView(actions[next].view);
  updateDataViews();
  renderProcess();
  if (next === "undo" && demo.deleted.length === 0) {
    status("The undo stack is empty. Delete a patient first.");
  } else if (next === "add" && demo.available.length === 0) {
    status("All sample patients are in the file or held for undo. Reset the records to start over.");
  } else {
    status("Ready.");
  }
  if (focus) $("action-title").focus();
}

function showTrace(progress = false) {
  updateDataViews();
  const count = plural(trace.checked.length, "comparison");
  const work = `${trace.checked.length} of ${plural(demo.patients.length, "record")} checked`;
  if (trace.match) {
    status(`Found ${trace.match.name} after ${count}.`, true);
    renderProcess({
      phase: "complete", message: "Patient found", work,
      outcome: 0, results: [`Returned ${trace.match.name}`],
    });
    showSummary(trace.match);
  } else if (trace.done) {
    status(`Patient not found after ${count}.`);
    renderProcess({
      phase: "complete", message: "Search finished", work,
      outcome: 1, results: [null, "No patient returned"],
    });
  } else if (progress) {
    status(`Checked ${trace.checked.at(-1)}. No match yet after ${count}.`);
    renderProcess({ phase: "running", message: "Searching", work });
  } else {
    status(`Searching for ${trace.target}. Compare the first record.`);
    renderProcess({ phase: "running", message: "Searching", work });
  }
  updateButtons();
}

function runAction() {
  const id = patientSelect.value;
  let patient;
  if (operation === "exit") {
    if (exited) {
      demo.restart();
      exited = false;
      displayAction();
      updateDataViews();
      status(`Program restarted. Loaded ${plural(demo.patients.length, "patient")} from patients.txt.`, true);
      renderProcess({
        route: "restart", phase: "complete", message: "Program restarted",
        results: [`Read ${plural(demo.patients.length, "line")}`, `Loaded ${plural(demo.patients.length, "patient")}`],
      });
    } else {
      demo.save();
      saveFile();
      exited = true;
      selectView("file");
      displayAction();
      status("Saved patients.txt. The Java session has ended.", true);
      renderProcess({ phase: "complete", message: "Program closed" });
    }
    return;
  }

  if (operation === "find") {
    showSummary(null);
    trace = startTrace(demo.patients, id);
    selectView("list");
    showTrace();
    if (!trace.done) stepButton.focus();
    return;
  }

  if (operation === "add") patient = demo.add(id);
  else if (operation === "delete") patient = demo.delete(id);
  else if (operation === "undo") patient = demo.undo();
  else if (operation === "note") patient = demo.addNote(id, Number(noteSelect.value));

  if (!patient) {
    status("Choose an available sample before continuing.");
    return;
  }
  saveFile();
  changedId = operation === "delete" ? null : patient.id;
  selectView("file");
  displayAction(operation === "note" ? patient.id : undefined);
  updateDataViews();
  const messages = {
    add: `Added ${patient.name}. One line appended to patients.txt.`,
    delete: `Deleted ${patient.name} and rewrote patients.txt. The undo stack now holds ${plural(demo.deleted.length, "deletion")}.`,
    undo: `Restored ${patient.name} to line ${demo.patients.indexOf(patient) + 1} in patients.txt.`,
    note: `Added a note for ${patient.name}. Saved ${plural(patient.notes.length, "note")} with the record.`,
  };
  status(messages[operation], true);
  const results = operation === "undo" ? [null, `Rewrote ${plural(demo.patients.length, "line")}`] : undefined;
  renderProcess({ phase: "complete", results });
  if (operation === "note") showSummary(patient);
  if (runButton.disabled) $("action-title").focus();
}

for (const button of menu) {
  button.addEventListener("click", () => chooseOperation(button.dataset.operation, true));
}
for (const guide of document.querySelectorAll("[data-guide]")) {
  guide.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    chooseOperation(guide.dataset.guide, true);
  });
}
for (const [index, tab] of tabs.entries()) {
  tab.addEventListener("click", () => selectView(tab.dataset.view));
  tab.addEventListener("keydown", (event) => {
    const destinations = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    selectView(tabs[destinations[event.key]].dataset.view, true);
  });
}

patientSelect.addEventListener("change", () => {
  if (operation === "note") updateNoteOptions();
  if (operation === "find") {
    trace = null;
    showSummary(null);
    updateDataViews();
    status("Ready.");
    renderProcess();
  }
  updateButtons();
});
runButton.addEventListener("click", runAction);
stepButton.addEventListener("click", () => {
  compareNext(trace);
  showTrace(true);
  if (trace.done) runButton.focus();
});
finishButton.addEventListener("click", () => {
  while (!trace.done) compareNext(trace);
  showTrace(true);
  runButton.focus();
});

$("reset-demo").addEventListener("click", () => {
  demo.reset();
  saveFile();
  exited = false;
  chooseOperation("find");
  selectView("file");
  status(`Reset complete. Loaded ${plural(demo.patients.length, "starting record")}.`, true);
});

displayAction();
updateDataViews();
renderProcess();
saveFile();
$("reset-demo").disabled = false;

const labSize = $("lab-size");
const labScenario = $("lab-scenario");
const labNumber = new Intl.NumberFormat("en-CA");
const labPredictionStart = $("lab-prediction-start");
const labPredictionRun = $("lab-prediction-run");
const labPredictionChoices = $("lab-prediction-choices");
const labPredictionFeedback = $("lab-prediction-feedback");
const labPredictions = [...labPredictionChoices.querySelectorAll("input")];
const labResults = $("lab-results");

function renderSearchLab(prediction = null) {
  const size = labSize.valueAsNumber;
  const targets = { first: 1, middle: Math.ceil(size / 2), last: size, missing: size + 1 };
  const target = targets[labScenario.value];
  const targetId = labNumber.format(target);
  const showResults = labPredictionChoices.hidden || prediction !== null;

  $("lab-size-value").textContent = labNumber.format(size);
  $("lab-target").textContent = `Target ID ${targetId} · ${target > size ? "absent" : "in the list"}`;
  $("lab-chart-scale").hidden = !showResults;
  $("lab-prediction-waiting").hidden = showResults;
  labResults.hidden = !showResults;
  labPredictionFeedback.hidden = prediction === null;
  if (!showResults) {
    $("lab-status").textContent = "";
    return;
  }

  const { linearCount, binaryChecks } = compareSearches(size, target);
  const binaryCount = binaryChecks.length;
  for (const [id, count] of [["lab-linear", linearCount], ["lab-binary", binaryCount]]) {
    const result = $(id);
    const bar = result.querySelector("meter");
    bar.max = size;
    bar.value = count;
    result.querySelector(".lab-comparison-value").textContent = labNumber.format(count);
  }
  $("lab-linear-checked").textContent = linearCount === 1
    ? "Checked ID 1"
    : `Checked IDs 1–${labNumber.format(linearCount)}`;
  $("lab-binary-checked").textContent = `Checked ${binaryCount === 1 ? "ID" : "IDs"} ${binaryChecks.map((id) => labNumber.format(id)).join(", ")}`;
  $("lab-status").textContent = `${plural(size, "record")}. Linear search took ${plural(linearCount, "comparison")}. Binary search took ${plural(binaryCount, "comparison")}.`;

  if (prediction !== null) {
    const fewer = linearCount < binaryCount ? "linear" : "binary";
    const outcome = linearCount === binaryCount ? "tie" : fewer;
    const result = {
      linear: "Linear search checked fewer IDs.",
      binary: "Binary search checked fewer IDs.",
      tie: "Both searches checked the same number of IDs.",
    };
    const linearPath = target > size
      ? "Linear search reached the end of the list."
      : `Linear search checked IDs in order until it reached ${targetId}.`;
    const binaryStart = labNumber.format(binaryChecks[0]);
    let binaryPath = `Binary search started at ID ${binaryStart} and halved the remaining range after each miss.`;
    if (binaryCount === 1 && target <= size) binaryPath = `Binary search found ID ${targetId} on its first check.`;
    const verdict = prediction === outcome ? "Correct." : "Your prediction was off.";
    labPredictionFeedback.textContent = `${verdict} ${result[outcome]} ${linearPath} ${binaryPath}`;
  }
}

function resetLabPrediction() {
  for (const choice of labPredictions) choice.checked = false;
  labPredictionRun.disabled = true;
  renderSearchLab();
}

labSize.addEventListener("input", resetLabPrediction);
labSize.addEventListener("change", popLabCounts);
labScenario.addEventListener("change", () => {
  resetLabPrediction();
  popLabCounts();
});
labPredictionStart.addEventListener("click", () => {
  labSize.value = "100";
  labScenario.value = "first";
  labPredictionStart.hidden = true;
  labPredictionChoices.hidden = false;
  resetLabPrediction();
  labPredictions[0].focus();
});
labPredictionChoices.addEventListener("change", () => {
  labPredictionRun.disabled = false;
  renderSearchLab();
});
labPredictionRun.addEventListener("click", () => {
  const choice = labPredictions.find((option) => option.checked);
  renderSearchLab(choice.value);
  popLabCounts();
  labPredictionFeedback.focus();
});
$("lab-prediction-end").addEventListener("click", () => {
  labPredictionChoices.hidden = true;
  labPredictionStart.hidden = false;
  resetLabPrediction();
  labPredictionStart.focus();
});

function popLabCounts() {
  if (labResults.hidden) return;
  for (const value of labResults.querySelectorAll(".lab-comparison-value")) {
    playMotion(value, countFrames);
  }
}

renderSearchLab();
$("lab-panel").hidden = false;

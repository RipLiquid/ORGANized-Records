export const catalogue = [
  { id: "0000001001", name: "Shayan Saeed", age: 29, contact: "4165550101" },
  { id: "0000001002", name: "Faizan Syed", age: 37, contact: "4165550102" },
  { id: "0000001003", name: "Jerry Yan", age: 45, contact: "4165550103" },
  { id: "0000001004", name: "Bhuvan Gajula", age: 32, contact: "4165550104" },
  { id: "0000001005", name: "Carl Palad", age: 41, contact: "4165550105" },
  { id: "0000001006", name: "Philip Habib", age: 26, contact: "4165550106" },
  { id: "0000001007", name: "Maria Alampay", age: 35, contact: "4165550107" },
  { id: "0000001008", name: "Clarenz Ferrer", age: 48, contact: "4165550108" },
  { id: "0000001009", name: "Ansh Jindal", age: 30, contact: "4165550109" },
  { id: "0000001011", name: "Tarkan Zarrouk", age: 27, contact: "4165550111" },
];

const additionalPatients = [
  { id: "0000001012", name: "Nora Bennett", age: 34, contact: "4165550112" },
  { id: "0000001013", name: "Owen Park", age: 44, contact: "4165550113" },
  { id: "0000001014", name: "Avery Miles", age: 31, contact: "4165550114" },
];

export const sampleNotes = [
  { date: "2025-06-10", text: "Routine checkup" },
  { date: "2025-06-12", text: "Follow-up scheduled" },
];

export const missingId = "0000001999";

function baseRow({ id, name, age, contact }) {
  return [id, name, age, contact].join("|");
}

export function toRow(patient) {
  const notes = patient.notes.map(({ date, text }) => `${date},${btoa(text)}`);
  return [baseRow(patient), ...notes].join("|");
}

const allPatients = [...catalogue, ...additionalPatients];
const startingFile = catalogue.map(baseRow).join("\n");
const knownBaseRows = new Map(allPatients.map((patient) => [baseRow(patient), patient]));
const knownNoteFields = new Map(sampleNotes.map((note) => [`${note.date},${btoa(note.text)}`, note]));

export function readFile(file) {
  if (typeof file !== "string" || file.length > 2048) return null;
  if (file === "") return [];

  // Drop the retired sample from files saved in an older browser session.
  const lines = file.split("\n").filter((line) => !line.startsWith("0000001010|"));
  if (lines.length > allPatients.length) return null;

  const patients = [];
  for (const line of lines) {
    const parts = line.split("|");
    const sample = knownBaseRows.get(parts.slice(0, 4).join("|"));
    const notes = parts.slice(4).map((part) => knownNoteFields.get(part));
    if (!sample || patients.some(({ id }) => id === sample.id) ||
        notes.includes(undefined) || new Set(notes).size !== notes.length) {
      return null;
    }
    patients.push({ ...sample, notes });
  }
  return patients;
}

export class DemoRecords {
  constructor(storedFile) {
    this.file = storedFile;
    this.restart();
  }

  restart() {
    this.patients = readFile(this.file) ?? readFile(startingFile);
    this.save();
    this.deleted = [];
  }

  reset() {
    this.file = startingFile;
    this.restart();
  }

  get available() {
    return allPatients.filter(({ id }) =>
      !this.patients.some((patient) => patient.id === id) &&
      !this.deleted.some(({ patient }) => patient.id === id));
  }

  add(id) {
    const sample = this.available.find((patient) => patient.id === id);
    if (!sample) return null;
    const patient = { ...sample, notes: [] };
    this.patients.push(patient);
    this.file = this.file ? `${this.file}\n${toRow(patient)}` : toRow(patient);
    return patient;
  }

  delete(id) {
    const index = this.patients.findIndex((patient) => patient.id === id);
    if (index < 0) return null;
    const [patient] = this.patients.splice(index, 1);
    this.deleted.push({ patient, index });
    this.save();
    return patient;
  }

  undo() {
    const entry = this.deleted.pop();
    if (!entry) return null;
    this.patients.splice(entry.index, 0, entry.patient);
    this.save();
    return entry.patient;
  }

  addNote(id, noteIndex) {
    const patient = this.patients.find((entry) => entry.id === id);
    const note = sampleNotes[noteIndex];
    if (!patient || !note || patient.notes.includes(note)) return null;
    patient.notes.push(note);
    this.save();
    return patient;
  }

  save() {
    this.file = this.patients.map(toRow).join("\n");
  }
}

export function startTrace(patients, target) {
  const head = patients.reduceRight((next, patient) => ({ patient, next }), null);
  return { target, next: head, checked: [], match: null, done: head === null };
}

export function compareNext(trace) {
  if (trace.done) return;
  const { patient, next } = trace.next;
  trace.checked.push(patient.id);
  trace.match = patient.id === trace.target ? patient : null;
  trace.next = next;
  trace.done = trace.match !== null || next === null;
}

export function compareSearches(recordCount, targetId) {
  const records = Array.from({ length: recordCount }, (_, index) => ({ id: index + 1 }));
  const linear = startTrace(records, targetId);
  while (!linear.done) compareNext(linear);

  const binaryChecks = [];
  let low = 0;
  let high = records.length - 1;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    const id = records[middle].id;
    binaryChecks.push(id);
    if (id === targetId) break;
    if (id < targetId) low = middle + 1;
    else high = middle - 1;
  }

  return { linearCount: linear.checked.length, binaryChecks };
}

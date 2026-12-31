// Works out the meaning of every fatwa title and hadith once, so the phone only has to work out the question.
// node tools/build_meaning.mjs, after build_fatwas.py, build_councils.py or build_hadith.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { readCouncils, readFatwas } from "../src/fatwas.js";
import { direction, openModel, pack } from "../src/meaning.js";

const bytes = (name) => { const file = readFileSync("public/" + name); return file.buffer.slice(file.byteOffset, file.byteOffset + file.length); };
const unzip = (name) => JSON.parse(gunzipSync(readFileSync("public/" + name)));
const model = await openModel(async (name) => bytes(name));
mkdirSync("public/meaning", { recursive: true });
const save = (name, texts) => { writeFileSync(`public/meaning/${name}.i4`, pack(model, texts.map((text) => direction(model, text)))); console.log(name, texts.length); };
save("fatwas", readFatwas(unzip("fatwas.bin")).map(({ title }) => title));
save("councils", readCouncils(unzip("councils.bin")).map(({ title }) => title));
// In the order of the Arabic hadith. Every language uses the same file.
const english = new Map(unzip("hadith/en.bin").rows.map((row) => [row[0], row]));
save("hadith", unzip("hadith/ar.bin").rows.map((row) => { const [, title, text] = english.get(row[0]) ?? row; return title + ". " + text; }));

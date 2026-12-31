// Compares a question with titles and hadith by meaning, on the phone. The same small language model as IlmShelf's book search.
// It only sorts what others wrote. It never writes an answer.
import { Tokenizer } from "@huggingface/tokenizers";

/** `read(name)` gives a file as an ArrayBuffer. */
export async function openModel(read) {
  const json = async (name) => JSON.parse(new TextDecoder().decode(await read(name)));
  const [{ dim, steps }, words, table, scales] = await Promise.all([json("model/model.json"), json("model/tokenizer.json"), read("model/tokens.i8"), read("model/scales.f32")]);
  return { dim, steps, tokenizer: new Tokenizer(words, {}), table: new Int8Array(table), scales: new Float32Array(scales) };
}
/** The direction of a text, or null when the model knows none of its words. */
export function direction({ dim, tokenizer, table, scales }, text) {
  const sum = new Float32Array(dim);
  for (const id of tokenizer.encode(text.replace(/[\u0640\u064b-\u065f\u0670]/g, "")).ids.slice(0, 128)) {
    if (id < 2 || id >= scales.length) continue;
    for (let k = 0; k < dim; k++) sum[k] += table[id * dim + k] * scales[id];
  }
  const size = Math.hypot(...sum);
  return size ? sum.map((value) => value / size) : null;
}
/** Two numbers in a byte, each from -7 to 8. */
export function pack({ dim, steps }, directions) {
  const out = new Uint8Array(directions.length * dim / 2);
  const small = (value, step) => Math.max(-7, Math.min(8, Math.round(value / step))) + 7;
  directions.forEach((one, i) => { if (one) for (let k = 0; k < dim; k += 2) out[(i * dim + k) / 2] = small(one[k], steps[k]) | small(one[k + 1], steps[k + 1]) << 4; else out.fill(0x77, i * dim / 2, (i + 1) * dim / 2); });
  return out;
}
/** How close each packed text is to the question, up to about 1. */
export function closeness({ dim, steps }, wanted, packed) {
  const width = dim / 2, part = new Float32Array(width * 256), scores = new Float32Array(packed.length / width);
  for (let k = 0; k < width; k++) for (let byte = 0; byte < 256; byte++) part[k * 256 + byte] = ((byte & 15) - 7) * steps[2 * k] * wanted[2 * k] + ((byte >> 4) - 7) * steps[2 * k + 1] * wanted[2 * k + 1];
  for (let i = 0, at = 0; i < scores.length; i++) { let sum = 0; for (let k = 0; k < width; k++) sum += part[k * 256 + packed[at++]]; scores[i] = sum; }
  return scores;
}

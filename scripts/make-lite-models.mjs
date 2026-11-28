// Builds lighter copies of every VRM for phones: public/models/<name>.vrm → public/models/lite/<name>.vrm
// Textures are scaled down to at most MAX px (the embedded thumbnail to THUMB px); meshes, materials, expressions,
// spring bones and every VRM extension are kept byte for byte (only the image data and buffer offsets change).
// Run: npm run models:lite   (re-run after adding or replacing a model)
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const SRC = path.resolve("public/models");
const OUT = path.join(SRC, "lite");
const MAX = 1024;
const THUMB = 128;
const pad4 = (n) => (n + 3) & ~3;

function parseGlb(buf) {
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error("not a GLB file");
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8"));
  const binHeader = 20 + jsonLen;
  const binLen = buf.readUInt32LE(binHeader);
  const bin = buf.subarray(binHeader + 8, binHeader + 8 + binLen);
  return { json, bin };
}

function buildGlb(json, bin) {
  let jsonBuf = Buffer.from(JSON.stringify(json), "utf8");
  jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(pad4(jsonBuf.length) - jsonBuf.length, 0x20)]);
  const binBuf = Buffer.concat([bin, Buffer.alloc(pad4(bin.length) - bin.length)]);
  const total = 12 + 8 + jsonBuf.length + 8 + binBuf.length;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(total, 8);
  const chunk = (len, type) => {
    const b = Buffer.alloc(8);
    b.writeUInt32LE(len, 0);
    b.writeUInt32LE(type, 4);
    return b;
  };
  return Buffer.concat([header, chunk(jsonBuf.length, 0x4e4f534a), jsonBuf, chunk(binBuf.length, 0x004e4942), binBuf]);
}

async function shrinkImage(data, mime, isThumb) {
  const img = sharp(data);
  const { width = 0, height = 0 } = await img.metadata();
  const limit = isThumb ? THUMB : MAX;
  if (Math.max(width, height) <= limit) return data;
  const resized = img.resize({ width: Math.min(width, limit), height: Math.min(height, limit), fit: "inside" });
  const out = mime === "image/jpeg" ? await resized.jpeg({ quality: 85, mozjpeg: true }).toBuffer() : await resized.png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer();
  return out.length < data.length ? out : data;
}

async function liteCopy(file) {
  const { json, bin } = parseGlb(readFileSync(path.join(SRC, file)));
  if ((json.buffers ?? []).length !== 1 || json.bufferViews.some((v) => (v.buffer ?? 0) !== 0)) throw new Error("expects one embedded buffer");
  const thumbIndex = json.extensions?.VRMC_vrm?.meta?.thumbnailImage;
  const imageViews = new Map((json.images ?? []).map((im, i) => [im.bufferView, { im, i }]));

  // Rebuild the binary chunk view by view, replacing image data and keeping 4-byte alignment
  const parts = [];
  let offset = 0;
  for (const [vi, view] of json.bufferViews.entries()) {
    let data = bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength);
    const image = imageViews.get(vi);
    if (image) data = await shrinkImage(data, image.im.mimeType, image.i === thumbIndex);
    const aligned = pad4(offset);
    if (aligned > offset) parts.push(Buffer.alloc(aligned - offset));
    view.byteOffset = aligned;
    view.byteLength = data.length;
    parts.push(data);
    offset = aligned + data.length;
  }
  const newBin = Buffer.concat(parts);
  json.buffers[0].byteLength = newBin.length;
  const out = buildGlb(json, newBin);
  writeFileSync(path.join(OUT, file), out);
  return out.length;
}

mkdirSync(OUT, { recursive: true });
let before = 0;
let after = 0;
for (const file of readdirSync(SRC).filter((f) => f.endsWith(".vrm")).sort()) {
  const size = statSync(path.join(SRC, file)).size;
  const lite = await liteCopy(file);
  before += size;
  after += lite;
  console.log(`${file.padEnd(28)} ${(size / 1e6).toFixed(1)} MB → ${(lite / 1e6).toFixed(1)} MB`);
}
console.log(`Total ${(before / 1e6).toFixed(0)} MB → ${(after / 1e6).toFixed(0)} MB`);

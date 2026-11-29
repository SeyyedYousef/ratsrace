import fs from 'fs';
import zlib from 'zlib';

const buf = fs.readFileSync('public/assets/aistudio/image_466a0d36.png');

let width = 0, height = 0, bitDepth = 0, colorType = 0;
const idatChunks = [];
let offset = 8;
while (offset < buf.length) {
  const len = buf.readUInt32BE(offset);
  const type = buf.toString('ascii', offset + 4, offset + 8);
  const data = buf.subarray(offset + 8, offset + 8 + len);
  if (type === 'IHDR') {
    width = data.readUInt32BE(0);
    height = data.readUInt32BE(4);
    bitDepth = data[8];
    colorType = data[9];
  } else if (type === 'IDAT') {
    idatChunks.push(data);
  }
  offset += 12 + len;
}

const bpp = colorType === 6 ? 4 : 3;
const raw = zlib.inflateSync(Buffer.concat(idatChunks));
const stride = width * bpp + 1;
const pixels = Buffer.alloc(width * height * 4);

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

const recon = Buffer.alloc(height * width * bpp);
for (let y = 0; y < height; y++) {
  const filter = raw[y * stride];
  const rowStart = y * stride + 1;
  const outRow = y * width * bpp;
  const prevRow = (y - 1) * width * bpp;

  for (let i = 0; i < width * bpp; i++) {
    const xByte = raw[rowStart + i];
    const a = i >= bpp ? recon[outRow + i - bpp] : 0;
    const b = y > 0 ? recon[prevRow + i] : 0;
    const c = (y > 0 && i >= bpp) ? recon[prevRow + i - bpp] : 0;
    let val = 0;
    if (filter === 0) val = xByte;
    else if (filter === 1) val = (xByte + a) & 0xff;
    else if (filter === 2) val = (xByte + b) & 0xff;
    else if (filter === 3) val = (xByte + Math.floor((a + b) / 2)) & 0xff;
    else if (filter === 4) val = (xByte + paethPredictor(a, b, c)) & 0xff;
    recon[outRow + i] = val;
  }

  for (let x = 0; x < width; x++) {
    const r = recon[outRow + x * bpp];
    const g = recon[outRow + x * bpp + 1];
    const b = recon[outRow + x * bpp + 2];
    const a = bpp === 4 ? recon[outRow + x * bpp + 3] : 255;
    const pIdx = (y * width + x) * 4;
    pixels[pIdx] = r;
    pixels[pIdx + 1] = g;
    pixels[pIdx + 2] = b;
    pixels[pIdx + 3] = a;
  }
}

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function saveCrop(outPath, x0, y0, w, h) {
  const rawOut = Buffer.alloc(h * (w * 4 + 1));
  for (let y = 0; y < h; y++) {
    const rowStart = y * (w * 4 + 1);
    rawOut[rowStart] = 0;
    for (let x = 0; x < w; x++) {
      const srcX = Math.min(width - 1, Math.max(0, x0 + x));
      const srcY = Math.min(height - 1, Math.max(0, y0 + y));
      const srcIdx = (srcY * width + srcX) * 4;
      const dstIdx = rowStart + 1 + x * 4;
      rawOut[dstIdx] = pixels[srcIdx];
      rawOut[dstIdx + 1] = pixels[srcIdx + 1];
      rawOut[dstIdx + 2] = pixels[srcIdx + 2];
      rawOut[dstIdx + 3] = pixels[srcIdx + 3];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(rawOut, { level: 9 });
  const pngSig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const outBuf = Buffer.concat([
    pngSig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idat),
    makeChunk('IEND', Buffer.alloc(0))
  ]);
  fs.writeFileSync(outPath, outBuf);
  console.log('Saved', outPath, w, 'x', h);
}

fs.mkdirSync('public/assets/city', { recursive: true });

// 1. Extract centered 3D Golden Charging Bull (cx=128, cy=357, size=100x100)
saveCrop('public/assets/city/icon_bull.png', 128 - 50, 357 - 50, 100, 100);

// 2. Extract centered 3D Red & Gold Lucky Box (cx=143, cy=785, size=74x74)
saveCrop('public/assets/city/icon_luckybox.png', 143 - 37, 785 - 37, 74, 74);

// Helper to harmonically inpaint a rectangular region from its left/right/top/bottom boundaries
function inpaintBox(x0, y0, x1, y1, iterations = 160) {
  for (let y = y0; y <= y1; y++) {
    const leftIdx = (y * width + Math.max(0, x0 - 2)) * 4;
    const rightIdx = (y * width + Math.min(width - 1, x1 + 2)) * 4;
    for (let x = x0; x <= x1; x++) {
      const t = (x - x0) / Math.max(1, x1 - x0);
      const idx = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) {
        pixels[idx + c] = Math.round(pixels[leftIdx + c] * (1 - t) + pixels[rightIdx + c] * t);
      }
    }
  }
  for (let iter = 0; iter < iterations; iter++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = (y * width + x) * 4;
        const n1 = ((y - 1) * width + x) * 4;
        const n2 = ((y + 1) * width + x) * 4;
        const n3 = (y * width + (x - 1)) * 4;
        const n4 = (y * width + (x + 1)) * 4;
        for (let c = 0; c < 3; c++) {
          pixels[idx + c] = Math.round((pixels[n1 + c] + pixels[n2 + c] + pixels[n3 + c] + pixels[n4 + c]) / 4);
        }
      }
    }
  }
}

// Inpaint all 6 old baked circles/pills and the pink cursor arrow so zero ghost edges ever appear
inpaintBox(72, 296, 184, 434, 180);   // 1. Investments circle & pill
inpaintBox(304, 364, 404, 478, 180);  // 2. Store circle & pill
inpaintBox(56, 566, 156, 678, 180);   // 3. Hype circle & pill
inpaintBox(335, 554, 445, 690, 180);  // 4. Battles circle & pill
inpaintBox(96, 738, 190, 850, 180);   // 5. LuckyBox circle & pill
inpaintBox(345, 714, 460, 924, 220);  // 6. Pink cursor + Communities circle & pill

// Save clean city background (y=204..946 -> 485x742)
saveCrop('public/assets/city/city_bg_clean.png', 0, 204, 485, 742);

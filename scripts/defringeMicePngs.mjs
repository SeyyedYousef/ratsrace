#!/usr/bin/env node
/**
 * Precision Exterior Alpha-Matte Defringer & Color Decontaminator for Character Cutouts
 * Pure Node.js (zero external dependencies — uses built-in node:fs, node:path, node:zlib).
 *
 * Eliminates baked-in 1-3px black matte outlines/halos around character PNGs:
 *  1. Flood-fills true exterior background from image borders (never touches eyes/mouth/interior details).
 *  2. Computes exact inward distance field + propagates clean interior RGB reference colors outward.
 *  3. Strips outer dark matte halo pixels + applies smooth subpixel anti-aliased alpha feathering.
 *  4. Performs full RGB color decontamination on all boundary pixels so zooming/scaling shows zero black border.
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

// Precompute CRC32 table for valid PNG chunk encoding
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePngRgba(filePath) {
  const buf = fs.readFileSync(filePath);
  const sig = [137, 80, 78, 71, 13, 10, 26, 10];
  for (let i = 0; i < 8; i++) {
    if (buf[i] !== sig[i]) throw new Error(`Invalid PNG signature: ${filePath}`);
  }

  let pos = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idatChunks = [];

  while (pos < buf.length) {
    const length = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const dataStart = pos + 8;
    if (type === 'IHDR') {
      width = buf.readUInt32BE(dataStart);
      height = buf.readUInt32BE(dataStart + 4);
      bitDepth = buf[dataStart + 8];
      colorType = buf[dataStart + 9];
    } else if (type === 'IDAT') {
      idatChunks.push(buf.subarray(dataStart, dataStart + length));
    } else if (type === 'IEND') {
      break;
    }
    pos += 12 + length;
  }

  if (bitDepth !== 8 || (colorType !== 6 && colorType !== 2)) {
    throw new Error(`Unsupported PNG format (bd=${bitDepth}, ct=${colorType}) in ${filePath}`);
  }

  const channels = colorType === 6 ? 4 : 3;
  const stride = width * channels;
  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const unfiltered = new Uint8Array(width * height * channels);

  for (let y = 0; y < height; y++) {
    const filterType = raw[y * (stride + 1)];
    const inRow = y * (stride + 1) + 1;
    const outRow = y * stride;

    for (let i = 0; i < stride; i++) {
      const xByte = raw[inRow + i];
      const left = i >= channels ? unfiltered[outRow + i - channels] : 0;
      const up = y > 0 ? unfiltered[outRow - stride + i] : 0;
      const upLeft = y > 0 && i >= channels ? unfiltered[outRow - stride + i - channels] : 0;

      let val = xByte;
      if (filterType === 1) val = (xByte + left) & 0xff;
      else if (filterType === 2) val = (xByte + up) & 0xff;
      else if (filterType === 3) val = (xByte + ((left + up) >> 1)) & 0xff;
      else if (filterType === 4) val = (xByte + paethPredictor(left, up, upLeft)) & 0xff;

      unfiltered[outRow + i] = val;
    }
  }

  if (channels === 4) {
    return { width, height, rgba: unfiltered };
  }

  const rgba = new Uint8Array(width * height * 4);
  for (let p = 0; p < width * height; p++) {
    rgba[p * 4] = unfiltered[p * 3];
    rgba[p * 4 + 1] = unfiltered[p * 3 + 1];
    rgba[p * 4 + 2] = unfiltered[p * 3 + 2];
    rgba[p * 4 + 3] = 255;
  }
  return { width, height, rgba };
}

function makePngChunk(typeAscii, dataBuf) {
  const out = Buffer.allocUnsafe(12 + dataBuf.length);
  out.writeUInt32BE(dataBuf.length, 0);
  out.write(typeAscii, 4, 4, 'ascii');
  dataBuf.copy(out, 8);
  const crc = crc32(out.subarray(4, 8 + dataBuf.length));
  out.writeUInt32BE(crc, 8 + dataBuf.length);
  return out;
}

function encodePngRgba(width, height, rgba) {
  const stride = width * 4;
  const raw = Buffer.allocUnsafe(height * (stride + 1));

  // Use Sub filter (type 1) or Up filter (type 2) per row for compact, fast compression
  for (let y = 0; y < height; y++) {
    const rowOut = y * (stride + 1);
    const rowIn = y * stride;
    raw[rowOut] = 1; // Sub filter
    for (let i = 0; i < stride; i++) {
      const cur = rgba[rowIn + i];
      const left = i >= 4 ? rgba[rowIn + i - 4] : 0;
      raw[rowOut + 1 + i] = (cur - left) & 0xff;
    }
  }

  const compressed = zlib.deflateSync(raw, { level: 6 });

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bitDepth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    sig,
    makePngChunk('IHDR', ihdr),
    makePngChunk('IDAT', compressed),
    makePngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function defringeRgbaImage(width, height, rgba) {
  const total = width * height;
  const INF = 30000;

  // 1. Identify exterior transparent pixels via BFS from image border (alpha < 24)
  //    This guarantees interior dark features (pupils, nostrils, buttons) are NEVER touched!
  const dist = new Uint16Array(total);
  dist.fill(INF);
  const queue = new Int32Array(total);
  let qHead = 0;
  let qTail = 0;

  const trySeedExterior = (p) => {
    if (dist[p] === 0) return;
    if (rgba[p * 4 + 3] < 24) {
      dist[p] = 0;
      queue[qTail++] = p;
    }
  };

  for (let x = 0; x < width; x++) {
    trySeedExterior(x);
    trySeedExterior((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    trySeedExterior(y * width);
    trySeedExterior(y * width + (width - 1));
  }

  const dirs4 = [-1, 1, -width, width];
  while (qHead < qTail) {
    const p = queue[qHead++];
    const x = p % width;
    const y = (p / width) | 0;
    if (x > 0) trySeedExterior(p - 1);
    if (x + 1 < width) trySeedExterior(p + 1);
    if (y > 0) trySeedExterior(p - width);
    if (y + 1 < height) trySeedExterior(p + width);
  }

  // Also clear any tiny isolated exterior dust specks (< 24 alpha already 0)
  for (let p = 0; p < total; p++) {
    if (dist[p] === 0) {
      rgba[p * 4 + 3] = 0;
    }
  }

  // 1.5. Dissolve narrow concave black-matte pockets wedged between bright fur/hair/ears/clothes!
  //      Only flood-fills from exterior (dist===0) into neutral near-black pixels (max<=40, chroma<=20)
  //      that are flanked within <=8px on BOTH sides (horizontal or vertical) by either exterior or bright color (lum>=95),
  //      so broad dark hair (mouse_lvl10) or black hoodies/shoes (mouse_lvl2) are NEVER touched!
  const isNarrowDarkMattePocketCandidate = (p) => {
    const x = p % width;
    const y = (p / width) | 0;
    // Strictly restrict concave matte-pocket flood-fill to upper head/ear/hair silhouette (top 34%)
    // so dark shoe outsoles or pants cuffs at the bottom are 100% preserved!
    if (y > height * 0.34) return false;

    const r = rgba[p * 4];
    const g = rgba[p * 4 + 1];
    const b = rgba[p * 4 + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    if (maxC > 48 || maxC - minC > 22) return false;

    // Check horizontal span: must hit warm/bright fur or exterior within 16px on BOTH left and right
    let hitLeft = false;
    let hitRight = false;
    for (let d = 1; d <= 16 && x - d >= 0; d++) {
      const lp = p - d;
      if (dist[lp] === 0) { hitLeft = true; break; }
      const lum = rgba[lp * 4] * 0.299 + rgba[lp * 4 + 1] * 0.587 + rgba[lp * 4 + 2] * 0.114;
      if (lum >= 95 && rgba[lp * 4] > rgba[lp * 4 + 2] + 15) { hitLeft = true; break; }
    }
    for (let d = 1; d <= 16 && x + d < width; d++) {
      const rp = p + d;
      if (dist[rp] === 0) { hitRight = true; break; }
      const lum = rgba[rp * 4] * 0.299 + rgba[rp * 4 + 1] * 0.587 + rgba[rp * 4 + 2] * 0.114;
      if (lum >= 95 && rgba[rp * 4] > rgba[rp * 4 + 2] + 15) { hitRight = true; break; }
    }
    return hitLeft && hitRight;
  };

  qHead = 0;
  qTail = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const p = y * width + x;
      if (dist[p] === 0) {
        queue[qTail++] = p;
      }
    }
  }
  while (qHead < qTail) {
    const p = queue[qHead++];
    const x = p % width;
    const y = (p / width) | 0;
    const neighbors = [];
    if (x > 0) neighbors.push(p - 1);
    if (x + 1 < width) neighbors.push(p + 1);
    if (y > 0) neighbors.push(p - width);
    if (y + 1 < height) neighbors.push(p + width);

    for (const np of neighbors) {
      if (dist[np] !== 0 && isNarrowDarkMattePocketCandidate(np)) {
        dist[np] = 0;
        rgba[np * 4 + 3] = 0;
        queue[qTail++] = np;
      }
    }
  }

  // 2. Multi-source BFS from exterior (dist=0) inward through foreground to measure exact distance
  qHead = 0;
  qTail = 0;
  for (let p = 0; p < total; p++) {
    if (dist[p] === 0) {
      queue[qTail++] = p;
    }
  }

  while (qHead < qTail) {
    const p = queue[qHead++];
    const dNext = dist[p] + 1;
    if (dNext > 12) continue;
    const x = p % width;
    const y = (p / width) | 0;

    // 8-connected distance for smooth isotropic rim detection
    for (let dy = -1; dy <= 1; dy++) {
      const ny = y + dy;
      if (ny < 0 || ny >= height) continue;
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = x + dx;
        if (nx < 0 || nx >= width) continue;
        const np = ny * width + nx;
        if (dist[np] > dNext) {
          dist[np] = dNext;
          queue[qTail++] = np;
        }
      }
    }
  }

  // 3. Propagate clean interior foreground colors (from dist >= 5 & alpha >= 245) outward to boundary pixels!
  const refR = new Uint8Array(total);
  const refG = new Uint8Array(total);
  const refB = new Uint8Array(total);
  const hasRef = new Uint8Array(total);

  qHead = 0;
  qTail = 0;
  for (let p = 0; p < total; p++) {
    const a = rgba[p * 4 + 3];
    if (dist[p] >= 5 && a >= 245) {
      refR[p] = rgba[p * 4];
      refG[p] = rgba[p * 4 + 1];
      refB[p] = rgba[p * 4 + 2];
      hasRef[p] = 1;
      // Only push frontier of clean interior (dist === 5 or 6) to keep queue small & fast
      if (dist[p] <= 7) {
        queue[qTail++] = p;
      }
    }
  }

  // Fallback for very thin details (e.g. hair strands < 5px thick): seed from dist >= 3 if brighter
  if (qTail === 0) {
    for (let p = 0; p < total; p++) {
      if (dist[p] >= 3 && rgba[p * 4 + 3] >= 220) {
        refR[p] = rgba[p * 4];
        refG[p] = rgba[p * 4 + 1];
        refB[p] = rgba[p * 4 + 2];
        hasRef[p] = 1;
        queue[qTail++] = p;
      }
    }
  }

  while (qHead < qTail) {
    const p = queue[qHead++];
    const x = p % width;
    const y = (p / width) | 0;
    for (let dy = -1; dy <= 1; dy++) {
      const ny = y + dy;
      if (ny < 0 || ny >= height) continue;
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = x + dx;
        if (nx < 0 || nx >= width) continue;
        const np = ny * width + nx;
        if (!hasRef[np] && dist[np] >= 1 && dist[np] <= 6) {
          // Average available clean neighbors for smooth color propagation
          let sumR = 0, sumG = 0, sumB = 0, cnt = 0;
          for (let sy = -1; sy <= 1; sy++) {
            const ky = ny + sy;
            if (ky < 0 || ky >= height) continue;
            for (let sx = -1; sx <= 1; sx++) {
              const kx = nx + sx;
              if (kx < 0 || kx >= width) continue;
              const kp = ky * width + kx;
              if (hasRef[kp]) {
                sumR += refR[kp];
                sumG += refG[kp];
                sumB += refB[kp];
                cnt++;
              }
            }
          }
          if (cnt > 0) {
            refR[np] = (sumR / cnt) | 0;
            refG[np] = (sumG / cnt) | 0;
            refB[np] = (sumB / cnt) | 0;
            hasRef[np] = 1;
            queue[qTail++] = np;
          }
        }
      }
    }
  }

  // 4. Strip outer black matte fringe & compute clean alpha
  const nextAlpha = new Uint8Array(total);
  for (let p = 0; p < total; p++) {
    nextAlpha[p] = rgba[p * 4 + 3];
  }

  for (let p = 0; p < total; p++) {
    const d = dist[p];
    if (d === 0 || d > 5) continue;

    const r = rgba[p * 4];
    const g = rgba[p * 4 + 1];
    const b = rgba[p * 4 + 2];
    const a = rgba[p * 4 + 3];
    const lum = r * 0.299 + g * 0.587 + b * 0.114;

    const rr = hasRef[p] ? refR[p] : r;
    const rg = hasRef[p] ? refG[p] : g;
    const rb = hasRef[p] ? refB[p] : b;
    const refLum = rr * 0.299 + rg * 0.587 + rb * 0.114;

    // Ratio of pixel brightness to true interior foreground brightness
    const lumRatio = refLum > 18 ? lum / refLum : 1.0;
    const isAbsoluteDarkMatte = lum < 44 && Math.max(r, g, b) - Math.min(r, g, b) < 28;

    if (d === 1) {
      // Outermost 1px jagged stair-step rim from black-matte cutout: strip completely
      nextAlpha[p] = 0;
    } else if (d === 2) {
      // 2nd pixel inward: if darkened by black background (lumRatio < 0.72) or dark neutral matte, strip/feather heavily
      if (lumRatio < 0.62 || (isAbsoluteDarkMatte && refLum > 55)) {
        nextAlpha[p] = 0;
      } else if (lumRatio < 0.82) {
        nextAlpha[p] = Math.round(a * 0.35);
      } else {
        // Dark clothing (like charcoal hoodie/shoes): gentle anti-alias taper instead of jagged step
        nextAlpha[p] = Math.round(a * 0.55);
      }
    } else if (d === 3) {
      if (lumRatio < 0.52 || (isAbsoluteDarkMatte && refLum > 70)) {
        nextAlpha[p] = Math.round(a * 0.25);
      } else if (lumRatio < 0.75) {
        nextAlpha[p] = Math.round(a * 0.72);
      }
    } else if (d === 4) {
      if (lumRatio < 0.45 && refLum > 85) {
        nextAlpha[p] = Math.round(a * 0.65);
      }
    }
  }

  // Remove any tiny 1-2px孤立/dangling dark spurs left after rim choke
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const p = y * width + x;
        if (nextAlpha[p] === 0 || dist[p] > 5) continue;
        let solidNeighbors = 0;
        for (const off of dirs4) {
          if (nextAlpha[p + off] > 80) solidNeighbors++;
        }
        if (solidNeighbors <= 1) {
          nextAlpha[p] = 0;
        }
      }
    }
  }

  // 5. Anti-aliased 3x3 edge feathering strictly along the new alpha contour (prevents stair-stepping on 1.45x zoom)
  const smoothedAlpha = new Uint8Array(nextAlpha);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const p = y * width + x;
      if (dist[p] > 5) continue;

      const c = nextAlpha[p];
      // Check if adjacent to transparency or partial alpha
      const n = nextAlpha[p - width];
      const s = nextAlpha[p + width];
      const w = nextAlpha[p - 1];
      const e = nextAlpha[p + 1];
      if (c === 255 && n === 255 && s === 255 && w === 255 && e === 255) continue;
      if (c === 0 && n === 0 && s === 0 && w === 0 && e === 0) continue;

      const nw = nextAlpha[p - width - 1];
      const ne = nextAlpha[p - width + 1];
      const sw = nextAlpha[p + width - 1];
      const se = nextAlpha[p + width + 1];

      // Weighted 3x3 tent kernel [1,2,1; 2,4,2; 1,2,1] / 16, clamped so exterior stays crisp
      const avg = (c * 4 + (n + s + w + e) * 2 + (nw + ne + sw + se)) >> 4;
      smoothedAlpha[p] = c === 0 ? (avg > 95 ? avg - 70 : 0) : avg;
    }
  }

  // 6. Full RGB Color Decontamination on all boundary & semi-transparent pixels!
  //    Replaces black-contaminated edge RGB with clean interior foreground RGB so scaling NEVER shows a dark fringe.
  for (let p = 0; p < total; p++) {
    const finalA = smoothedAlpha[p];
    rgba[p * 4 + 3] = finalA;

    if (finalA === 0) {
      rgba[p * 4] = 0;
      rgba[p * 4 + 1] = 0;
      rgba[p * 4 + 2] = 0;
      continue;
    }

    if (dist[p] <= 5 && hasRef[p]) {
      const r = rgba[p * 4];
      const g = rgba[p * 4 + 1];
      const b = rgba[p * 4 + 2];
      const rr = refR[p];
      const rg = refG[p];
      const rb = refB[p];

      const lum = r * 0.299 + g * 0.587 + b * 0.114;
      const refLum = rr * 0.299 + rg * 0.587 + rb * 0.114;

      if (finalA < 245 || lum < refLum * 0.92) {
        // Blend strongly toward clean interior color (100% on outer edge, tapering smoothly at d=5)
        const weight =
          finalA < 180 ? 1.0 : dist[p] <= 3 ? 0.95 : dist[p] === 4 ? 0.78 : 0.45;
        rgba[p * 4] = Math.round(r * (1 - weight) + rr * weight);
        rgba[p * 4 + 1] = Math.round(g * (1 - weight) + rg * weight);
        rgba[p * 4 + 2] = Math.round(b * (1 - weight) + rb * weight);
      }
    }
  }
}

const targetDir = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.resolve('public/assets/mice');

if (!fs.existsSync(targetDir)) {
  console.error(`Target directory not found: ${targetDir}`);
  process.exit(1);
}

const pngFiles = fs
  .readdirSync(targetDir)
  .filter((f) => f.toLowerCase().endsWith('.png'))
  .sort();

const markerFile = path.join(targetDir, '.defringed_v2');
if (fs.existsSync(markerFile) && process.argv[3] !== '--force') {
  console.log(`Already defringed (${pngFiles.length} sprites in ${targetDir}). Pass --force to re-run.`);
  process.exit(0);
}

const tStart = Date.now();
let processed = 0;

for (const fileName of pngFiles) {
  const fullPath = path.join(targetDir, fileName);
  const { width, height, rgba } = decodePngRgba(fullPath);
  defringeRgbaImage(width, height, rgba);
  const encoded = encodePngRgba(width, height, rgba);
  fs.writeFileSync(fullPath, encoded);
  processed++;
}

fs.writeFileSync(markerFile, new Date().toISOString());
console.log(
  `Successfully defringed & color-decontaminated ${processed} character PNGs in ${Date.now() - tStart}ms.`
);

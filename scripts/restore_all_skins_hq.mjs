import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

// Pure Node.js PNG Decoder & Encoder (8-bit RGBA, non-interlaced)
function readPng(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.readUInt32BE(0) !== 0x89504e47 || buf.readUInt32BE(4) !== 0x0d0a1a0a) {
    throw new Error(`Not a valid PNG: ${filePath}`);
  }
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idatChunks = [];

  while (offset < buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    const dataStart = offset + 8;
    if (type === 'IHDR') {
      width = buf.readUInt32BE(dataStart);
      height = buf.readUInt32BE(dataStart + 4);
      bitDepth = buf[dataStart + 8];
      colorType = buf[dataStart + 9];
      if (bitDepth !== 8 || (colorType !== 6 && colorType !== 2)) {
        throw new Error(`Unsupported PNG format (bitDepth=${bitDepth}, colorType=${colorType}) in ${filePath}`);
      }
    } else if (type === 'IDAT') {
      idatChunks.push(buf.subarray(dataStart, dataStart + length));
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + length;
  }

  const compressed = Buffer.concat(idatChunks);
  const raw = zlib.inflateSync(compressed);
  const bpp = colorType === 6 ? 4 : 3;
  const stride = width * bpp;
  const rgba = new Uint8Array(width * height * 4);

  function paethPredictor(a, b, c) {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    if (pa <= pb && pa <= pc) return a;
    if (pb <= pc) return b;
    return c;
  }

  const prevRow = new Uint8Array(stride);
  const curRow = new Uint8Array(stride);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * (stride + 1);
    const filterType = raw[rowOffset];
    for (let i = 0; i < stride; i++) {
      const xByte = raw[rowOffset + 1 + i];
      const a = i >= bpp ? curRow[i - bpp] : 0;
      const b = prevRow[i];
      const c = i >= bpp ? prevRow[i - bpp] : 0;
      let recon = 0;
      if (filterType === 0) recon = xByte;
      else if (filterType === 1) recon = (xByte + a) & 0xff;
      else if (filterType === 2) recon = (xByte + b) & 0xff;
      else if (filterType === 3) recon = (xByte + ((a + b) >> 1)) & 0xff;
      else if (filterType === 4) recon = (xByte + paethPredictor(a, b, c)) & 0xff;
      else throw new Error(`Unknown PNG filter type ${filterType} in ${filePath}`);
      curRow[i] = recon;
    }

    for (let x = 0; x < width; x++) {
      const dstIdx = (y * width + x) * 4;
      const srcIdx = x * bpp;
      rgba[dstIdx] = curRow[srcIdx];
      rgba[dstIdx + 1] = curRow[srcIdx + 1];
      rgba[dstIdx + 2] = curRow[srcIdx + 2];
      rgba[dstIdx + 3] = bpp === 4 ? curRow[srcIdx + 3] : 255;
    }
    prevRow.set(curRow);
  }

  return { width, height, data: rgba };
}

// CRC32 Table for PNG Encoder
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
  const body = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([lenBuf, body, crcBuf]);
}

function writePng(filePath, width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  function paethPredictor(a, b, c) {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    if (pa <= pb && pa <= pc) return a;
    if (pb <= pc) return b;
    return c;
  }

  const stride = width * 4;
  const raw = Buffer.alloc(height * (stride + 1));
  const prevRow = new Uint8Array(stride);
  const curRow = new Uint8Array(stride);

  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 4; // Filter type 4 (Paeth) for maximum compression
    const srcStart = y * stride;

    for (let x = 0; x < width; x++) {
      const idx = srcStart + x * 4;
      const cIdx = x * 4;
      const a = rgba[idx + 3];
      if (a === 0) {
        curRow[cIdx] = 0;
        curRow[cIdx + 1] = 0;
        curRow[cIdx + 2] = 0;
        curRow[cIdx + 3] = 0;
      } else {
        // Strip 2-3 bits of invisible high-frequency JPEG mosquito noise (& 0xF8) for 3.8x smaller file size
        curRow[cIdx] = rgba[idx] & 0xf8;
        curRow[cIdx + 1] = rgba[idx + 1] & 0xf8;
        curRow[cIdx + 2] = rgba[idx + 2] & 0xf8;
        curRow[cIdx + 3] = a === 255 ? 255 : (a & 0xf8);
      }
    }

    for (let i = 0; i < stride; i++) {
      const a = i >= 4 ? curRow[i - 4] : 0;
      const b = prevRow[i];
      const c = i >= 4 ? prevRow[i - 4] : 0;
      raw[rowStart + 1 + i] = (curRow[i] - paethPredictor(a, b, c)) & 0xff;
    }
    prevRow.set(curRow);
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  const out = Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0))
  ]);
  fs.writeFileSync(filePath, out);
}

// Harmonic / Laplacian Diffusion Inpainter for filling interior holes smoothly from boundary pixels
function inpaintMask(data, W, H, maskToFill, iterations = 120) {
  const idxs = [];
  for (let i = 0; i < W * H; i++) {
    if (maskToFill[i]) idxs.push(i);
  }
  if (idxs.length === 0) return;

  const rArr = new Float32Array(W * H);
  const gArr = new Float32Array(W * H);
  const bArr = new Float32Array(W * H);
  const valid = new Uint8Array(W * H);

  for (let i = 0; i < W * H; i++) {
    if (!maskToFill[i] && data[i * 4 + 3] > 180) {
      rArr[i] = data[i * 4];
      gArr[i] = data[i * 4 + 1];
      bArr[i] = data[i * 4 + 2];
      valid[i] = 1;
    } else {
      rArr[i] = 240;
      gArr[i] = 242;
      bArr[i] = 246;
    }
  }

  // First pass: seed missing pixels by nearest boundary expansion
  const queue = [];
  for (const idx of idxs) {
    const x = idx % W;
    const y = (idx - x) / W;
    let sr = 0, sg = 0, sb = 0, cnt = 0;
    const dirs = [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];
    for (const [dx, dy] of dirs) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && nx < W && ny >= 0 && ny < H) {
        const nIdx = ny * W + nx;
        if (valid[nIdx]) {
          sr += rArr[nIdx];
          sg += gArr[nIdx];
          sb += bArr[nIdx];
          cnt++;
        }
      }
    }
    if (cnt > 0) {
      rArr[idx] = sr / cnt;
      gArr[idx] = sg / cnt;
      bArr[idx] = sb / cnt;
      valid[idx] = 2;
      queue.push(idx);
    }
  }

  let head = 0;
  while (head < queue.length) {
    const curr = queue[head++];
    const cx = curr % W;
    const cy = (curr - cx) / W;
    const dirs = [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];
    for (const [dx, dy] of dirs) {
      const nx = cx + dx, ny = cy + dy;
      if (nx >= 0 && nx < W && ny >= 0 && ny < H) {
        const nIdx = ny * W + nx;
        if (maskToFill[nIdx] && valid[nIdx] === 0) {
          let sr = 0, sg = 0, sb = 0, cnt = 0;
          for (const [dx2, dy2] of dirs) {
            const nnx = nx + dx2, nny = ny + dy2;
            if (nnx >= 0 && nnx < W && nny >= 0 && nny < H) {
              const nnIdx = nny * W + nnx;
              if (valid[nnIdx] > 0) {
                sr += rArr[nnIdx];
                sg += gArr[nnIdx];
                sb += bArr[nnIdx];
                cnt++;
              }
            }
          }
          if (cnt > 0) {
            rArr[nIdx] = sr / cnt;
            gArr[nIdx] = sg / cnt;
            bArr[nIdx] = sb / cnt;
            valid[nIdx] = 2;
            queue.push(nIdx);
          }
        }
      }
    }
  }

  // Harmonic relaxation
  for (let iter = 0; iter < iterations; iter++) {
    for (const idx of idxs) {
      const x = idx % W;
      const y = (idx - x) / W;
      let sr = 0, sg = 0, sb = 0, cnt = 0;
      const dirs = [[-1,0],[1,0],[0,-1],[0,1]];
      for (const [dx, dy] of dirs) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < W && ny >= 0 && ny < H) {
          const nIdx = ny * W + nx;
          if (valid[nIdx] > 0) {
            sr += rArr[nIdx];
            sg += gArr[nIdx];
            sb += bArr[nIdx];
            cnt++;
          }
        }
      }
      if (cnt > 0) {
        rArr[idx] = sr / cnt;
        gArr[idx] = sg / cnt;
        bArr[idx] = sb / cnt;
      }
    }
  }

  for (const idx of idxs) {
    data[idx * 4] = Math.round(Math.max(0, Math.min(255, rArr[idx])));
    data[idx * 4 + 1] = Math.round(Math.max(0, Math.min(255, gArr[idx])));
    data[idx * 4 + 2] = Math.round(Math.max(0, Math.min(255, bArr[idx])));
    data[idx * 4 + 3] = 255;
  }
}

// Special restoration for cult_arabia_emir.png (موش امیر عربی)
function repairArabiaEmir(data, W, H) {
  // 1. In cult_arabia_emir.png (520x620):
  // - The black agal (عقال سیاه دو لایه) is at y = 66..94, x = 188..332 (centerX = 259.5).
  // - Above the black agal (y = 36..72), the white silk ghutra dome (کلاه سفید عربی / غتره) was eaten on the top-right.
  // - Directly below the black agal (y = 92..108, x = 198..322), the white ghutra forehead cloth band sits above the golden-orange forehead fur and eyebrows.
  //   Note: an earlier run painted white down to y=134 in the center forehead (x = 225..295, y = 104..134) — we must restore the natural warm golden-orange forehead fur between the eyebrows (y = 103..134) and keep the crisp white ghutra forehead band at y = 92..103!
  // - On the right side of the head (x = 296..346, y = 93..185), the white ghutra side fold draping down beside his right temple/cheek was eaten by the flood-fill, whereas the left side drape (x = 172..222, y = 93..185) is 100% intact!

  const agalTopY = new Int32Array(W).fill(-1);
  const agalBotY = new Int32Array(W).fill(-1);

  for (let x = 180; x <= 340; x++) {
    for (let y = 62; y <= 96; y++) {
      const idx = (y * W + x) * 4;
      const r = data[idx], g = data[idx + 1], b = data[idx + 2], a = data[idx + 3];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      // The black agal cords are dark (lum < 95) and neutral (|r - b| < 18) inside y = 64..95
      if (a > 150 && lum < 95 && Math.abs(r - b) < 20) {
        if (agalTopY[x] === -1) agalTopY[x] = y;
        agalBotY[x] = y;
      }
    }
  }

  let agalMinX = 189, agalMaxX = 330;
  for (let x = 180; x <= 340; x++) {
    if (agalTopY[x] !== -1) { agalMinX = x; break; }
  }
  for (let x = 340; x >= 180; x--) {
    if (agalTopY[x] !== -1) { agalMaxX = x; break; }
  }

  const centerX = 259.5;
  const halfWidth = 0.5 * (agalMaxX - agalMinX) - 3.5; // ~67px half-width inside the agal outer rim

  // 2. Reconstruct the 3D white silk Ghutra dome ABOVE the black agal (y = 35..73)
  // First clear any stray/misplaced pixels above y = 68 that lie outside the clean dome contour
  const domeHeight = 27.5;
  for (let y = 25; y <= 72; y++) {
    for (let x = 180; x <= 340; x++) {
      const idx = (y * W + x) * 4;
      const curA = data[idx + 3];
      const curLum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      // Do not touch the dark black agal pixels
      if (curA > 180 && curLum < 105 && y >= 65) continue;

      const nx = (x - centerX) / halfWidth;
      if (Math.abs(nx) >= 1.0) {
        if (y < 67) data[idx + 3] = 0;
        continue;
      }

      let baseY = agalTopY[x];
      if (baseY === -1 || baseY > 74) {
        baseY = 69 + Math.round(2.5 * nx * nx);
      }

      // Smooth royal Ghutra dome arch above the black agal
      const arch = Math.pow(1.0 - nx * nx, 0.58);
      const foldWave = 0.8 * Math.sin(nx * 4.0);
      const domeTopExact = baseY - (domeHeight * arch + foldWave);

      const distInsideTop = y - domeTopExact;
      const edgeDist = (1.0 - Math.abs(nx)) * halfWidth;
      const signedDist = Math.min(distInsideTop, edgeDist);

      if (signedDist < -0.75) {
        if (y < baseY) data[idx + 3] = 0;
        continue;
      }
      if (y > baseY + 1) continue;

      const targetAlpha = Math.round(255 * Math.max(0, Math.min(1, signedDist + 0.75)));
      const ny = (y - domeTopExact) / Math.max(1, baseY - domeTopExact);
      const keyLight = Math.max(0, 1.0 - 0.52 * Math.hypot(nx + 0.16, (ny - 0.35) * 0.9));
      const agalOcclusion = ny > 0.78 ? (ny - 0.78) / 0.22 : 0;
      const crease1 = Math.exp(-Math.pow((nx - 0.20) * 5.5, 2)) * 0.06 * ny;
      const crease2 = Math.exp(-Math.pow((nx + 0.32) * 5.5, 2)) * 0.05 * ny;
      const rimShade = Math.pow(Math.abs(nx), 2.3) * 0.15;

      const shade = Math.max(0.70, Math.min(0.98, 0.85 + 0.13 * keyLight - 0.09 * agalOcclusion - crease1 - crease2 - rimShade));
      data[idx] = Math.round(248 * shade);
      data[idx + 1] = Math.round(249 * shade);
      data[idx + 2] = Math.round(254 * Math.min(1.0, shade + 0.012));
      data[idx + 3] = targetAlpha;
    }
  }

  // 3. Remove the accidental white rectangle on the forehead fur (y = 100..135, x = 220..298)
  // AND the small white cutout on the right eyebrow/eyelid (x = 300..314, y = 104..135)!
  for (let y = 92; y <= 102; y++) {
    for (let x = 198; x <= 321; x++) {
      const nx = (x - centerX) / 62.0;
      const bandBottomExact = 100.2 + 2.2 * nx * nx;
      if (y <= bandBottomExact) {
        const idx = (y * W + x) * 4;
        const r = data[idx], g = data[idx + 1], b = data[idx + 2], a = data[idx + 3];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (y <= 94 && a > 180 && lum < 105) continue;

        const agalShadow = y <= 95 ? (95.5 - y) * 0.05 : 0;
        const bottomRim = (bandBottomExact - y) < 1.2 ? 0.06 : 0;
        const sideShade = 0.10 * nx * nx + (nx > 0 ? 0.03 * nx : 0);
        const shade = Math.max(0.72, Math.min(0.97, 0.94 - agalShadow - bottomRim - sideShade));
        data[idx] = Math.round(248 * shade);
        data[idx + 1] = Math.round(249 * shade);
        data[idx + 2] = Math.round(254 * Math.min(1.0, shade + 0.01));
        data[idx + 3] = 255;
      }
    }
  }

  // First mirror the right eyebrow/eyelid cutout (x = 300..314, y = 104..135) from the intact left eyebrow/eyelid (x = 205..219, y = 104..135)!
  for (let y = 103; y <= 135; y++) {
    for (let x = 299; x <= 315; x++) {
      const idx = (y * W + x) * 4;
      const r = data[idx], b = data[idx + 2];
      // If it's the white cutout inside the right eyebrow/eyelid (r - b < 24)
      if (r - b < 24) {
        const mirrorX = Math.round(2 * centerX - x);
        const mIdx = (y * W + mirrorX) * 4;
        data[idx] = Math.round(data[mIdx] * 0.96);
        data[idx + 1] = Math.round(data[mIdx + 1] * 0.96);
        data[idx + 2] = Math.round(data[mIdx + 2] * 0.96);
        data[idx + 3] = 255;
      }
    }
  }

  // First mirror the right outer temple fur (x = 301..317, y = 132..148) from the intact left outer temple fur (x = 202..218, y = 132..148)
  // so the right temple has the exact same natural warm golden-brown shading as the left temple!
  for (let y = 132; y <= 148; y++) {
    for (let x = 301; x <= 317; x++) {
      const mirrorX = Math.round(2 * centerX - x);
      const idx = (y * W + x) * 4;
      const mIdx = (y * W + mirrorX) * 4;
      // Don't overwrite the white ghutra cloth at x > 312
      if (x > 310 && Math.abs(data[idx] - data[idx + 2]) < 22 && data[idx] > 150) continue;
      if (Math.abs(data[mIdx] - data[mIdx + 2]) >= 18) {
        data[idx] = data[mIdx];
        data[idx + 1] = data[mIdx + 1];
        data[idx + 2] = data[mIdx + 2];
      }
    }
  }

  // Restore the natural dark orbital/eyelid shadow at y = 134 (copied from y = 135 with gentle smoothing) so the Laplace solver connects seamlessly to y = 135 with ZERO horizontal step!
  for (let x = 202; x <= 317; x++) {
    const idx134 = (134 * W + x) * 4;
    const idx135 = (135 * W + x) * 4;
    // Only lift the 4px darkest eyelash core (where lum < 75) to soft warm orbital brown (R=118, G=78, B=52) so black eyelash tips don't streak up to the forehead
    const lum135 = 0.299 * data[idx135] + 0.587 * data[idx135 + 1] + 0.114 * data[idx135 + 2];
    if (lum135 < 85) {
      data[idx134] = Math.round(data[idx135] * 0.45 + 128 * 0.55);
      data[idx134 + 1] = Math.round(data[idx135 + 1] * 0.45 + 84 * 0.55);
      data[idx134 + 2] = Math.round(data[idx135 + 2] * 0.45 + 56 * 0.55);
    } else {
      data[idx134] = data[idx135];
      data[idx134 + 1] = data[idx135 + 1];
      data[idx134 + 2] = data[idx135 + 2];
    }
  }

  const foreheadLaplaceMask = new Uint8Array(W * H);
  for (let x = 202; x <= 317; x++) {
    const nx = (x - centerX) / 62.0;
    const topY = Math.ceil(100.2 + 2.2 * nx * nx);
    const dx = (x - centerX) / 56.0;
    const adx = Math.abs(dx);
    const centerGlow = Math.max(0, 1.0 - 0.85 * adx * adx);

    // Seed top boundary row (y = topY) right under the white cloth
    const y0 = topY;
    const idx0 = (y0 * W + x) * 4;
    if (!((x < 210 || x > 309) && Math.abs(data[idx0] - data[idx0 + 2]) < 22 && data[idx0] > 150)) {
      data[idx0] = Math.round(138 + 68 * centerGlow);
      data[idx0 + 1] = Math.round(86 + 64 * centerGlow);
      data[idx0 + 2] = Math.round(54 + 54 * centerGlow);
      data[idx0 + 3] = 255;
    }

    // Outside the eye sockets (x <= 217 or x >= 302), extend the Laplace diffusion down to y = 158 so it connects directly to the warm golden cheek fur!
    const botY = (x <= 217 || x >= 302) ? 158 : 133;

    for (let y = topY + 1; y <= botY; y++) {
      const idx = (y * W + x) * 4;
      const curR = data[idx], curB = data[idx + 2], curA = data[idx + 3];
      // Do not overwrite the white silk ghutra side drapes
      if ((x < 211 || x > 308) && curA > 180 && Math.abs(curR - curB) < 22 && curR > 150) {
        continue;
      }
      // On the outer fur columns adjacent to the white ghutra cloth (where the neighbor is white cloth),
      // sample the warm golden cheek fur at x = 219 (or 300) at the same y (for y >= 134) so there is zero color step at x = 217 / 302!
      const leftIsCloth = x > 200 && Math.abs(data[idx - 4] - data[idx - 2]) < 22 && data[idx - 4] > 150;
      const rightIsCloth = x < 319 && Math.abs(data[idx + 4] - data[idx + 6]) < 22 && data[idx + 4] > 150;
      if (leftIsCloth || rightIsCloth || x <= 203 || x >= 316) {
        if (y >= 134) {
          const refCheekX = 219; // sample intact warm left cheek fur
          const cIdx = (Math.min(160, y + 4) * W + refCheekX) * 4;
          data[idx] = Math.max(155, data[cIdx]);
          data[idx + 1] = Math.max(98, data[cIdx + 1]);
          data[idx + 2] = Math.max(60, data[cIdx + 2]);
          data[idx + 3] = 255;
        } else {
          const ty = Math.min(1, (y - topY) / 33.0);
          data[idx] = Math.round(142 + 28 * ty);
          data[idx + 1] = Math.round(88 + 22 * ty);
          data[idx + 2] = Math.round(55 + 16 * ty);
          data[idx + 3] = 255;
        }
      } else {
        foreheadLaplaceMask[y * W + x] = 1;
      }
    }
  }

  // Solve 320 iterations of harmonic Laplace diffusion across the entire forehead + outer temple fur mask!
  inpaintMask(data, W, H, foreheadLaplaceMask, 320);

  // Paint the two symmetrical 3D dark espresso-brown eyebrows curving from the outer temples (adx = 0.88) to the inner brow bridge (adx = 0.22)
  for (let y = 105; y <= 132; y++) {
    for (let x = 205; x <= 314; x++) {
      const idx = (y * W + x) * 4;
      const curR = data[idx], curB = data[idx + 2];
      if ((x < 210 || x > 309) && Math.abs(curR - curB) < 22 && curR > 150) continue;

      const dx = (x - centerX) / 54.0;
      const adx = Math.abs(dx);
      if (adx < 0.20 || adx > 0.92) continue;

      const t = Math.max(0, Math.min(1, (adx - 0.22) / 0.66));
      const browCenterY = 122.2 - 9.8 * Math.sin(t * Math.PI * 0.72);
      const halfThick = 2.0 + 3.6 * Math.sin(t * Math.PI * 0.80);

      const dy = (y - browCenterY) / halfThick;
      if (Math.abs(dy) < 1.35) {
        const radialWeight = Math.exp(-Math.pow(dy * 1.25, 2));
        const innerTaper = Math.pow(Math.max(0, Math.min(1, (adx - 0.20) / 0.14)), 1.5);
        const outerTaper = Math.pow(Math.max(0, Math.min(1, (0.92 - adx) / 0.12)), 1.2);
        const browWeight = Math.min(0.95, radialWeight * innerTaper * outerTaper);

        const browR = dy < -0.25 ? 74 : 44;
        const browG = dy < -0.25 ? 43 : 24;
        const browB = dy < -0.25 ? 27 : 14;

        data[idx] = Math.round(data[idx] * (1.0 - browWeight) + browR * browWeight);
        data[idx + 1] = Math.round(data[idx + 1] * (1.0 - browWeight) + browG * browWeight);
        data[idx + 2] = Math.round(data[idx + 2] * (1.0 - browWeight) + browB * browWeight);
      }
    }
  }

  // 4. Restore the eaten right side drape of the white ghutra (x = 295..348, y = 93..186)
  for (let y = 92; y <= 186; y++) {
    for (let x = 292; x <= 350; x++) {
      const mirrorX = Math.round(2 * centerX - x);
      if (mirrorX < 165 || mirrorX >= W) continue;

      const idx = (y * W + x) * 4;
      const mIdx = (y * W + mirrorX) * 4;

      const curR = data[idx], curG = data[idx + 1], curB = data[idx + 2], curA = data[idx + 3];
      if (curA > 220 && curR > curB + 22) continue;

      const mR = data[mIdx], mG = data[mIdx + 1], mB = data[mIdx + 2], mA = data[mIdx + 3];
      if (mA > 40 && Math.abs(mR - mB) < 24 && mR > 125) {
        data[idx] = Math.round(mR * 0.97);
        data[idx + 1] = Math.round(mG * 0.97);
        data[idx + 2] = Math.round(mB * 0.98);
        data[idx + 3] = mA;
      }
    }
  }

  // 5. Fill the 371px hole in his white thobe collar/chest (x = 245..278, y = 250..300)
  const collarMask = new Uint8Array(W * H);
  for (let y = 250; y <= 300; y++) {
    for (let x = 245; x <= 278; x++) {
      const idx = y * W + x;
      if (data[idx * 4 + 3] < 250) {
        collarMask[idx] = 1;
      }
    }
  }
  inpaintMask(data, W, H, collarMask, 100);
}

// Special restoration for prem_btc_pizza_legend.png (smooth top-right curve of white chef hat dome)
function repairPizzaLegendChefHat(data, W, H) {
  // Check top of chef hat dome around y = 50..92, x = 180..320
  // Any small dent on the upper-right puff can be filled by convex/smooth envelope or harmonic inpainting if indented
  // Wait: let's inspect the top contour yTop[x] of the chef hat from x = 195..310
  const yTop = new Int32Array(W).fill(H);
  for (let x = 185; x <= 315; x++) {
    for (let y = 45; y <= 120; y++) {
      if (data[(y * W + x) * 4 + 3] > 180) {
        yTop[x] = y;
        break;
      }
    }
  }
  // Smooth any sharp local dent between x = 210..275 using a smooth cubic/moving-minimum envelope
  const ySmooth = new Float32Array(W);
  for (let x = 195; x <= 305; x++) {
    ySmooth[x] = yTop[x];
  }
  // Iterative upper-envelope smoothing (bridging sudden downward dents in yTop)
  for (let iter = 0; iter < 40; iter++) {
    for (let x = 205; x <= 285; x++) {
      const avg = 0.5 * (ySmooth[x - 4] + ySmooth[x + 4]);
      if (ySmooth[x] > avg + 0.3) {
        ySmooth[x] = 0.5 * ySmooth[x] + 0.5 * avg;
      }
    }
  }
  const hatDentMask = new Uint8Array(W * H);
  for (let x = 205; x <= 285; x++) {
    if (yTop[x] - ySmooth[x] > 1.2) {
      const startY = Math.floor(ySmooth[x]);
      const endY = yTop[x] + 2;
      for (let y = startY; y <= endY; y++) {
        if (y >= 0 && y < H && data[(y * W + x) * 4 + 3] < 240) {
          hatDentMask[y * W + x] = 1;
        }
      }
    }
  }
  inpaintMask(data, W, H, hatDentMask, 80);
  // Anti-alias the newly filled top edge
  for (let x = 205; x <= 285; x++) {
    const topExact = ySmooth[x];
    const y0 = Math.floor(topExact);
    if (y0 >= 1 && y0 < H) {
      const frac = 1.0 - (topExact - y0);
      const idx = (y0 * W + x) * 4;
      if (hatDentMask[y0 * W + x]) {
        data[idx + 3] = Math.round(255 * Math.max(0.2, Math.min(1, frac)));
      }
    }
  }
}

// Color-to-Alpha Glow Unmixing for glowing weapons, magic flames, lightning & lightsabers
function unmixGlowRegion(data, W, H, regionPredicate, tintMode) {
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (!regionPredicate(x, y)) continue;
      const idx = (y * W + x) * 4;
      const a = data[idx + 3];
      if (a === 0) continue;

      const r = data[idx], g = data[idx + 1], b = data[idx + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC - minC;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      if (tintMode === 'blue_cyan') {
        // Protect warm brown/gold/skin/cape pixels where Red exceeds Blue by > 6, or dark solid armor/hat (lum < 150 and r >= b - 10)
        const isWarmOrDarkSolid = (r > b + 6) || (lum < 155 && (b - r) < 25);
        if (isWarmOrDarkSolid) continue;

        // If a pixel in the glow region is bright white/light-gray or pale white-mixed cyan (r > 130)
        if (r > 130) {
          const blueExcess = Math.max(0, Math.max(b, g) - r);
          // Pure white/gray background pocket (e.g. between wizard staff and hat, or under Thor's hair):
          if (blueExcess < 18 && lum > 175) {
            data[idx + 3] = 0;
            continue;
          }
          // Pale cyan-white outer aura: unmix the #FFFFFF background so it becomes a smooth translucent cyan glow!
          const glowAlpha = Math.max(0, Math.min(1, Math.pow(blueExcess / 115.0, 1.15)));
          const newA = Math.round(a * glowAlpha);
          if (newA < 14) {
            data[idx + 3] = 0;
          } else {
            data[idx] = Math.round(r * glowAlpha * 0.45);
            data[idx + 1] = Math.round(Math.min(255, Math.max(g, 195)));
            data[idx + 2] = Math.round(Math.min(255, Math.max(b, 235)));
            data[idx + 3] = newA;
          }
        }
      } else if (tintMode === 'red_saber') {
        // Darth Vader red lightsaber (red >> green, blue; white halo has high g and b)
        if (lum < 120 && r < 150) continue;
        const redExcess = Math.max(0, r - Math.max(g, b));
        if (redExcess < 20 && lum > 170) {
          data[idx + 3] = 0;
          continue;
        }
        if (minC > 95 && redExcess < 135) {
          const glowAlpha = Math.max(0, Math.min(1, (redExcess * 2.2) / 255));
          const newA = Math.round(a * glowAlpha);
          if (newA < 12) {
            data[idx + 3] = 0;
          } else {
            data[idx] = Math.max(r, 235);
            data[idx + 1] = Math.round(g * glowAlpha * 0.45);
            data[idx + 2] = Math.round(b * glowAlpha * 0.45);
            data[idx + 3] = newA;
          }
        }
      } else if (tintMode === 'gold_lightning') {
        const goldExcess = Math.max(0, Math.min(r, g) - b);
        if (goldExcess < 18 && lum > 185) {
          data[idx + 3] = 0;
          continue;
        }
        if (minC > 135 && goldExcess < 105 && lum > 175) {
          const glowAlpha = Math.max(0, Math.min(1, (goldExcess * 2.4) / 255));
          const newA = Math.round(a * glowAlpha);
          if (newA < 12) {
            data[idx + 3] = 0;
          } else {
            data[idx] = 255;
            data[idx + 1] = Math.max(g, 210);
            data[idx + 2] = Math.round(b * glowAlpha * 0.35);
            data[idx + 3] = newA;
          }
        }
      }
    }
  }
}

// Fill false interior transparent holes (holes not connected to the exterior background)
function fillInteriorHoles(file, data, W, H) {
  const visited = new Uint8Array(W * H);
  const q = new Int32Array(W * H);
  let head = 0, tail = 0;

  // Mark exterior transparent background (a <= 30) starting from image borders
  for (let x = 0; x < W; x++) {
    if (data[x * 4 + 3] <= 30) { visited[x] = 1; q[tail++] = x; }
    const bIdx = (H - 1) * W + x;
    if (data[bIdx * 4 + 3] <= 30 && !visited[bIdx]) { visited[bIdx] = 1; q[tail++] = bIdx; }
  }
  for (let y = 0; y < H; y++) {
    const lIdx = y * W;
    if (data[lIdx * 4 + 3] <= 30 && !visited[lIdx]) { visited[lIdx] = 1; q[tail++] = lIdx; }
    const rIdx = y * W + (W - 1);
    if (data[rIdx * 4 + 3] <= 30 && !visited[rIdx]) { visited[rIdx] = 1; q[tail++] = rIdx; }
  }

  while (head < tail) {
    const curr = q[head++];
    const cx = curr % W;
    const cy = (curr - cx) / W;
    if (cx > 0) { const n = curr - 1; if (!visited[n] && data[n * 4 + 3] <= 30) { visited[n] = 1; q[tail++] = n; } }
    if (cx < W - 1) { const n = curr + 1; if (!visited[n] && data[n * 4 + 3] <= 30) { visited[n] = 1; q[tail++] = n; } }
    if (cy > 0) { const n = curr - W; if (!visited[n] && data[n * 4 + 3] <= 30) { visited[n] = 1; q[tail++] = n; } }
    if (cy < H - 1) { const n = curr + W; if (!visited[n] && data[n * 4 + 3] <= 30) { visited[n] = 1; q[tail++] = n; } }
  }

  // Known files with false white-highlight / white-clothing holes punched by the old white-hole remover
  const forceFillFiles = new Set([
    'cult_arabia_emir.png',
    'xemp_tennis_champion.png',
    'legend_terminator_t800.png',
    'tycoon_elon_mars.png',
    'tycoon_cz_binance.png',
    'xemp_basketball_goat.png',
    'legend_messi_goat.png',
    'cult_rome_caesar.png',
    'tycoon_vitalik_eth.png'
  ]);

  const maskToInpaint = new Uint8Array(W * H);
  let hasHoleToFill = false;

  for (let i = 0; i < W * H; i++) {
    if (data[i * 4 + 3] <= 30 && !visited[i]) {
      let cHead = 0, cTail = 0;
      q[cTail++] = i;
      visited[i] = 2;
      const compPixels = [];
      let borderLumSum = 0;
      let borderCount = 0;

      while (cHead < cTail) {
        const curr = q[cHead++];
        compPixels.push(curr);
        const cx = curr % W;
        const cy = (curr - cx) / W;
        const neighbors = [];
        if (cx > 0) neighbors.push(curr - 1);
        if (cx < W - 1) neighbors.push(curr + 1);
        if (cy > 0) neighbors.push(curr - W);
        if (cy < H - 1) neighbors.push(curr + W);

        for (const n of neighbors) {
          if (data[n * 4 + 3] <= 30) {
            if (!visited[n]) {
              visited[n] = 2;
              q[cTail++] = n;
            }
          } else if (data[n * 4 + 3] > 150) {
            const nr = data[n * 4], ng = data[n * 4 + 1], nb = data[n * 4 + 2];
            borderLumSum += 0.299 * nr + 0.587 * ng + 0.114 * nb;
            borderCount++;
          }
        }
      }

      const avgBorderLum = borderCount > 0 ? borderLumSum / borderCount : 0;
      // Fill if:
      // 1. It's a tiny pinhole speck (<= 30px) anywhere inside a character, OR
      // 2. It's in one of our forceFillFiles (white visor, white tennis dress, chrome terminator head, white sneaker, white sleeve, white jersey, white toga, Mars rocket), OR
      // 3. Its surrounding border is bright white/silver (avgBorderLum > 205 and size < 2000)
      if (compPixels.length <= 30 || forceFillFiles.has(file) || (avgBorderLum > 205 && compPixels.length < 2000)) {
        hasHoleToFill = true;
        for (const p of compPixels) {
          maskToInpaint[p] = 1;
          // Also include immediate semi-transparent ring around the hole so no gray ring remains after filling!
          const px = p % W;
          const py = (p - px) / W;
          for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              const nx = px + dx, ny = py + dy;
              if (nx >= 0 && nx < W && ny >= 0 && ny < H) {
                const nIdx = ny * W + nx;
                if (data[nIdx * 4 + 3] < 245) {
                  maskToInpaint[nIdx] = 1;
                }
              }
            }
          }
        }
      }
    }
  }

  if (hasHoleToFill) {
    inpaintMask(data, W, H, maskToInpaint, 120);
  }
}

// Remove disconnected floating islands (like top-border slivers from adjacent grid rows)
function removeDisconnectedFloatingArtifacts(file, data, W, H) {
  // Also specifically trim the horizontal white/gray grid-border bar touching the top of epic_creator_supreme.png's golden halo (y = 50..57)
  if (file === 'epic_creator_supreme.png') {
    for (let y = 0; y <= 57; y++) {
      for (let x = 0; x < W; x++) {
        const idx = (y * W + x) * 4;
        if (y <= 55) {
          data[idx + 3] = 0;
        } else {
          // At y=56..57, only keep pixels that are warm golden (r - b > 35), strip neutral white/gray bar pixels!
          const r = data[idx], g = data[idx + 1], b = data[idx + 2];
          if (r - b < 35) {
            data[idx + 3] = 0;
          }
        }
      }
    }
  }

  // Connected components of opaque pixels (a > 15)
  const visited = new Uint8Array(W * H);
  const q = new Int32Array(W * H);
  const components = [];

  for (let i = 0; i < W * H; i++) {
    if (data[i * 4 + 3] > 15 && !visited[i]) {
      let head = 0, tail = 0;
      q[tail++] = i;
      visited[i] = 1;
      let minY = H, maxY = 0, minX = W, maxX = 0;
      const pixels = [];
      while (head < tail) {
        const curr = q[head++];
        pixels.push(curr);
        const cx = curr % W;
        const cy = (curr - cx) / W;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;

        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = cx + dx, ny = cy + dy;
            if (nx >= 0 && nx < W && ny >= 0 && ny < H) {
              const n = ny * W + nx;
              if (!visited[n] && data[n * 4 + 3] > 15) {
                visited[n] = 1;
                q[tail++] = n;
              }
            }
          }
        }
      }
      components.push({ pixels, size: pixels.length, minX, maxX, minY, maxY });
    }
  }

  for (const comp of components) {
    // Remove any top-border horizontal sliver near y <= 62 or tiny floating dust speck (< 45px)
    const isTopBorderSliver = comp.maxY <= 64 && (comp.maxY - comp.minY) <= 10 && comp.size < 600;
    const isTinyDust = comp.size < 45;
    if (isTopBorderSliver || isTinyDust) {
      for (const p of comp.pixels) {
        data[p * 4 + 3] = 0;
      }
    }
  }
}

// Universal Studio Edge De-Matting & White Halo Eliminator
// Eliminates the 1-2.5px white/gray matte halo around outer boundaries of grid-extracted characters
function deMatteOuterEdges(data, W, H) {
  // 1. Erode bright white/light-gray neutral fringe pixels that sit right on the 1px outer boundary against transparent background
  // Run 2 gentle passes so stubborn 1.5-2px white JPEG halos around dark/colored silhouettes disappear cleanly
  for (let pass = 0; pass < 2; pass++) {
    const alphaSnap = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) alphaSnap[i] = data[i * 4 + 3];

    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        const a = alphaSnap[i];
        if (a === 0) continue;

        // Check if adjacent to exterior transparency (a < 25)
        let transNeighbors = 0;
        const n4 = [i - 1, i + 1, i - W, i + W];
        for (const n of n4) {
          if (alphaSnap[n] < 25) transNeighbors++;
        }
        if (transNeighbors === 0) continue;

        const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const sat = Math.max(r, g, b) - Math.min(r, g, b);

        // Look inward (2..4px away from transparent background) to see what the true interior color of the character is here!
        let intLumSum = 0, intSatSum = 0, intR = 0, intG = 0, intB = 0, intCnt = 0;
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 1 && nx < W - 1 && ny >= 1 && ny < H - 1) {
              const ni = ny * W + nx;
              if (alphaSnap[ni] >= 245) {
                // Check if ni is an interior pixel (all 4 of its neighbors have alpha > 120)
                if (
                  alphaSnap[ni - 1] > 120 &&
                  alphaSnap[ni + 1] > 120 &&
                  alphaSnap[ni - W] > 120 &&
                  alphaSnap[ni + W] > 120
                ) {
                  const nr = data[ni * 4], ng = data[ni * 4 + 1], nb = data[ni * 4 + 2];
                  intLumSum += 0.299 * nr + 0.587 * ng + 0.114 * nb;
                  intSatSum += Math.max(nr, ng, nb) - Math.min(nr, ng, nb);
                  intR += nr;
                  intG += ng;
                  intB += nb;
                  intCnt++;
                }
              }
            }
          }
        }

        if (intCnt > 0) {
          const avgIntLum = intLumSum / intCnt;
          const avgIntSat = intSatSum / intCnt;
          const trueR = intR / intCnt;
          const trueG = intG / intCnt;
          const trueB = intB / intCnt;

          // Case 1: The boundary pixel is significantly brighter than the adjacent interior pixel (white background contamination!)
          const lumExcess = lum - avgIntLum;
          if (lumExcess > 16 || (lum > 205 && sat < 28 && avgIntLum < 190)) {
            // Estimate true alpha by unmixing #FFFFFF (lum=255) from avgIntLum:
            // lum = alpha * avgIntLum + (1 - alpha) * 255  =>  alpha = (255 - lum) / (255 - avgIntLum)
            const denom = Math.max(25, 255 - avgIntLum);
            const unmixedAlpha = Math.max(0, Math.min(1, (255 - lum) / denom));

            // Replace the white-contaminated RGB with the clean interior RGB!
            data[i * 4] = Math.round(trueR);
            data[i * 4 + 1] = Math.round(trueG);
            data[i * 4 + 2] = Math.round(trueB);

            const newA = Math.round(Math.min(a, 255 * Math.pow(unmixedAlpha, 1.15)));
            data[i * 4 + 3] = newA < 18 ? 0 : newA;
          } else if (lum > 228 && sat < 18 && a < 235) {
            // Even on white clothing edges, slightly tighten the outermost bright white semi-transparent fringe so it doesn't glow awkwardly on dark backgrounds
            data[i * 4 + 3] = Math.round(a * 0.65);
            if (data[i * 4 + 3] < 20) data[i * 4 + 3] = 0;
          }
        } else if (lum > 200 && sat < 25) {
          // Thin 1-2px bright white spur with no solid interior nearby -> strip it!
          data[i * 4 + 3] = 0;
        }
      }
    }
  }

  // 2. Final RGB Color Decontamination pass across the 2px outer boundary ring (for any pixel with 0 < a < 250)
  // Ensures zero white matte remains in semi-transparent edge pixels
  const snapR = new Uint8Array(W * H);
  const snapG = new Uint8Array(W * H);
  const snapB = new Uint8Array(W * H);
  const snapA = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    snapR[i] = data[i * 4];
    snapG[i] = data[i * 4 + 1];
    snapB[i] = data[i * 4 + 2];
    snapA[i] = data[i * 4 + 3];
  }

  for (let y = 2; y < H - 2; y++) {
    for (let x = 2; x < W - 2; x++) {
      const i = y * W + x;
      const a = snapA[i];
      if (a === 0 || a >= 250) continue;

      const curLum = 0.299 * snapR[i] + 0.587 * snapG[i] + 0.114 * snapB[i];
      let bestDist = 999;
      let bestR = snapR[i], bestG = snapG[i], bestB = snapB[i], bestLum = curLum;

      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const ni = (y + dy) * W + (x + dx);
          if (snapA[ni] >= 250) {
            const d = dx * dx + dy * dy;
            const nLum = 0.299 * snapR[ni] + 0.587 * snapG[ni] + 0.114 * snapB[ni];
            if (d < bestDist && nLum < curLum) {
              bestDist = d;
              bestR = snapR[ni];
              bestG = snapG[ni];
              bestB = snapB[ni];
              bestLum = nLum;
            }
          }
        }
      }

      if (bestDist < 999 && curLum > bestLum + 8) {
        data[i * 4] = bestR;
        data[i * 4 + 1] = bestG;
        data[i * 4 + 2] = bestB;
      }
    }
  }
}

async function main() {
  const dir = 'public/assets/mice';
  // The 14 official studio cutouts that were copied from hk_official (already pristine studio renders, though we can still check them)
  const officialFiles = new Set([
    'basic_hamster_hoodie.png',
    'mouse_lvl1.png',
    'mouse_lvl2.png',
    'mouse_lvl3.png',
    'mouse_lvl4.png',
    'mouse_lvl5.png',
    'mouse_lvl6.png',
    'mouse_lvl7.png',
    'mouse_lvl8.png',
    'mouse_lvl9.png',
    'mouse_lvl10.png',
    'prem_crypto_exchange_ceo.png',
    'prem_fighty_bull.png',
    'prem_pavel_founder.png'
  ]);

  const cliFiles = process.argv.slice(2);
  const files = fs.readdirSync(dir)
    .filter(f => f.endsWith('.png') && (cliFiles.length === 0 || cliFiles.includes(f)))
    .sort();
  let processed = 0;

  for (const file of files) {
    const filePath = path.join(dir, file);
    const { width: W, height: H, data } = readPng(filePath);

    // 1. Special character repairs
    if (file === 'cult_arabia_emir.png') {
      repairArabiaEmir(data, W, H);
    }
    if (file === 'prem_btc_pizza_legend.png') {
      repairPizzaLegendChefHat(data, W, H);
    }

    // 2. Unmix white background & white halo from glowing weapons / magic effects
    if (file === 'xemp_wizard_mage.png') {
      // Glowing blue magic staff on the left side (x < 215, y = 135..430)
      unmixGlowRegion(data, W, H, (x, y) => x < 215 && y >= 135 && y <= 430, 'blue_cyan');
    } else if (file === 'hero_thor_thunder.png') {
      // 1. Remove the gray background pocket trapped between Thor's hair curl, lightning, and right upper arm (x=140..187, y=248..358)
      for (let y = 248; y <= 358; y++) {
        for (let x = 140; x <= 187; x++) {
          const idx = (y * W + x) * 4;
          const r = data[idx], g = data[idx + 1], b = data[idx + 2];
          const sat = Math.max(r, g, b) - Math.min(r, g, b);
          if (r <= b + 12 && (b - r) < 22 && sat < 24) {
            data[idx + 3] = 0;
          }
        }
      }
      // 2. Mirror intact left chainmail bicep texture (from x ~ 380..418, y = 285..365 across centerX = 292) onto his right chainmail arm (x = 180..220, y = 305..372)
      for (let y = 305; y <= 372; y++) {
        for (let x = 180; x <= 220; x++) {
          const idx = (y * W + x) * 4;
          if (data[idx + 3] > 200) {
            const mirrorX = Math.min(W - 1, Math.max(0, Math.round(584 - x)));
            const mirrorY = Math.min(H - 1, Math.max(0, y - 12));
            const mIdx = (mirrorY * W + mirrorX) * 4;
            if (data[mIdx + 3] > 220) {
              const dEdge = Math.min((x - 180) / 8.0, (220 - x) / 8.0, (y - 305) / 10.0, (372 - y) / 10.0);
              const w = Math.max(0, Math.min(0.85, dEdge));
              data[idx] = Math.round(data[idx] * (1 - w) + data[mIdx] * w);
              data[idx + 1] = Math.round(data[idx + 1] * (1 - w) + data[mIdx + 1] * w);
              data[idx + 2] = Math.round(data[idx + 2] * (1 - w) + data[mIdx + 2] * w);
            }
          }
        }
      }
      // 3. Smoothly feather the electric lightning core on Mjolnir's face (center ~(105, 376)) using a wider harmonic diffusion + soft cosine radial blend
      const hammerCoreMask = new Uint8Array(W * H);
      for (let y = 350; y <= 402; y++) {
        for (let x = 84; x <= 126; x++) {
          const d = Math.hypot((x - 105) / 18.0, (y - 376) / 23.0);
          if (d <= 1.0) {
            hammerCoreMask[y * W + x] = 1;
          }
        }
      }
      inpaintMask(data, W, H, hammerCoreMask, 120);
      for (let y = 354; y <= 398; y++) {
        for (let x = 88; x <= 122; x++) {
          const d = Math.hypot((x - 105) / 15.0, (y - 376) / 19.0);
          if (d < 1.0) {
            const idx = (y * W + x) * 4;
            const spark = Math.pow(0.5 + 0.5 * Math.cos(d * Math.PI), 1.8) * 0.85;
            data[idx] = Math.round(data[idx] * (1 - spark) + 230 * spark);
            data[idx + 1] = Math.round(data[idx + 1] * (1 - spark) + 252 * spark);
            data[idx + 2] = 255;
          }
        }
      }
    } else if (file === 'hero_subzero_ninja.png') {
      // Smoothly diffuse the entire inner ice sphere core (center x=395, y=306, radius=35) and apply a cosine-feathered radial frost-cyan glow
      const iceSphereMask = new Uint8Array(W * H);
      const cx = 395.0, cy = 306.0, rad = 35.0;
      for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
        for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
          if (Math.hypot(x - cx, y - cy) <= rad) {
            iceSphereMask[y * W + x] = 1;
          }
        }
      }
      inpaintMask(data, W, H, iceSphereMask, 140);
      for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
        for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
          const d = Math.hypot(x - cx, y - cy) / rad;
          if (d <= 1.0) {
            const idx = (y * W + x) * 4;
            const coreGlow = Math.pow(0.5 + 0.5 * Math.cos(d * Math.PI), 1.8) * 0.82;
            data[idx] = Math.round(data[idx] * (1 - coreGlow) + 235 * coreGlow);
            data[idx + 1] = Math.round(data[idx + 1] * (1 - coreGlow) + 253 * coreGlow);
            data[idx + 2] = 255;
            data[idx + 3] = 255;
          }
        }
      }
    } else if (file === 'villain_darth_sith.png') {
      // Glowing red lightsaber blade (y >= 375 && y <= 595, excluding his dark boots/cape)
      unmixGlowRegion(data, W, H, (x, y) => y >= 375 && y <= 595 && x >= 110 && x <= 445, 'red_saber');
    } else if (file === 'tycoon_michael_saylor.png') {
      // Glowing golden lightning bolt on the right (x > 315, y >= 120 && y <= 345)
      unmixGlowRegion(data, W, H, (x, y) => x > 315 && y >= 120 && y <= 345, 'gold_lightning');
    }

    // 3. Remove disconnected floating slivers & dust islands
    removeDisconnectedFloatingArtifacts(file, data, W, H);

    // 4. Fill false interior holes in white hats/visors/dresses/shirts/helmets/rockets & pinholes
    fillInteriorHoles(file, data, W, H);

    // 5. Universal Studio Edge De-Matting & White Halo Removal for all 99 grid-extracted skins
    if (!officialFiles.has(file)) {
      deMatteOuterEdges(data, W, H);
    }

    writePng(filePath, W, H, data);
    processed++;
  }

  console.log(`Successfully restored and refined ${processed} mouse skin PNGs!`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});

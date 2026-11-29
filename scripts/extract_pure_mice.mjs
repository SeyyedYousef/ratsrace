import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';

const OUT_DIR = path.resolve('public/assets/mice');
fs.mkdirSync(OUT_DIR, { recursive: true });

// CRC32 table for PNG encoding
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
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

function encodePngRGBA(width, height, rgba) {
  const rawOut = Buffer.alloc(height * (width * 4 + 1));
  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1);
    rawOut[rowStart] = 0; // filter 0
    const srcStart = y * width * 4;
    rgba.copy(rawOut, rowStart + 1, srcStart, srcStart + width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6; // RGBA
  const idat = zlib.deflateSync(rawOut, { level: 6 });
  const pngSig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    pngSig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idat),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function decodeImageToRGBA(imgPath) {
  const info = execFileSync('identify', ['-format', '%w %h', imgPath], {
    encoding: 'utf8',
  }).trim();
  const [wStr, hStr] = info.split(/\s+/);
  const width = parseInt(wStr, 10);
  const height = parseInt(hStr, 10);
  const raw = execFileSync('convert', [imgPath, '-depth', '8', 'rgba:-'], {
    maxBuffer: 64 * 1024 * 1024,
  });
  return { width, height, rgba: Buffer.from(raw) };
}

function extractCellToPureCutout(gridObj, row, col, options = {}) {
  const { width, height, rgba } = gridObj;
  const colsInRow = options.colsInRow || 3;
  const rowsInGrid = options.rowsInGrid || 3;
  const cellW =
    options.x0Frac !== undefined && options.x1Frac !== undefined
      ? Math.floor(width * (options.x1Frac - options.x0Frac))
      : Math.floor(width / colsInRow);
  const cellH = Math.floor(height / rowsInGrid);
  const x0 =
    options.x0Frac !== undefined
      ? Math.floor(width * options.x0Frac)
      : col * Math.floor(width / colsInRow);
  const y0 = row * cellH;

  const cropBottomPct = options.cropBottomPct || 0;
  const effectiveH = Math.floor(cellH * (1 - cropBottomPct));

  const sub = Buffer.alloc(cellW * effectiveH * 4);
  for (let y = 0; y < effectiveH; y++) {
    const srcStart = ((y0 + y) * width + x0) * 4;
    const dstStart = y * cellW * 4;
    rgba.copy(sub, dstStart, srcStart, srcStart + cellW * 4);
  }

  function isBgCandidate(idx) {
    const r = sub[idx];
    const g = sub[idx + 1];
    const b = sub[idx + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC - minC;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (lum >= 241 && sat <= 18) return true;
    if (lum >= 228 && sat <= 8) return true;
    if (options.stripPaleAura && r >= 240 && g >= 220 && b >= 145 && lum >= 222) return true;
    return false;
  }

  // BFS Flood-Fill from the outer borders of the cell
  const visited = new Uint8Array(cellW * effectiveH);
  const queue = new Int32Array(cellW * effectiveH);
  let qHead = 0;
  let qTail = 0;

  function pushIfBg(x, y) {
    if (x < 0 || x >= cellW || y < 0 || y >= effectiveH) return;
    const p = y * cellW + x;
    if (visited[p]) return;
    if (isBgCandidate(p * 4)) {
      visited[p] = 1;
      queue[qTail++] = p;
    }
  }

  for (let x = 0; x < cellW; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, effectiveH - 1);
  }
  for (let y = 0; y < effectiveH; y++) {
    pushIfBg(0, y);
    pushIfBg(cellW - 1, y);
  }

  while (qHead < qTail) {
    const p = queue[qHead++];
    const x = p % cellW;
    const y = (p - x) / cellW;
    pushIfBg(x - 1, y);
    pushIfBg(x + 1, y);
    pushIfBg(x, y - 1);
    pushIfBg(x, y + 1);
  }

  // Clear enclosed pure-white holes (between legs, arms, weapons)
  const holeVisited = new Uint8Array(cellW * effectiveH);
  for (let y = 1; y < effectiveH - 1; y++) {
    for (let x = 1; x < cellW - 1; x++) {
      const startP = y * cellW + x;
      if (visited[startP] || holeVisited[startP]) continue;
      const idx0 = startP * 4;
      if (sub[idx0] > 248 && sub[idx0 + 1] > 248 && sub[idx0 + 2] > 248) {
        const island = [startP];
        holeVisited[startP] = 1;
        let minLum = 255;
        let maxSat = 0;
        for (let i = 0; i < island.length; i++) {
          const cur = island[i];
          const cx = cur % cellW;
          const cy = (cur - cx) / cellW;
          const neighbors = [
            [cx - 1, cy],
            [cx + 1, cy],
            [cx, cy - 1],
            [cx, cy + 1],
          ];
          for (const [nx, ny] of neighbors) {
            if (nx < 0 || nx >= cellW || ny < 0 || ny >= effectiveH) continue;
            const np = ny * cellW + nx;
            if (visited[np] || holeVisited[np]) continue;
            const nIdx = np * 4;
            const nr = sub[nIdx];
            const ng = sub[nIdx + 1];
            const nb = sub[nIdx + 2];
            if (nr > 245 && ng > 245 && nb > 245) {
              holeVisited[np] = 1;
              island.push(np);
              const l = Math.min(nr, ng, nb);
              const s = Math.max(nr, ng, nb) - l;
              if (l < minLum) minLum = l;
              if (s > maxSat) maxSat = s;
            }
          }
        }
        if (island.length >= 20 && minLum >= 246 && maxSat <= 5) {
          for (const p of island) {
            visited[p] = 1;
          }
        }
      }
    }
  }

  // Apply transparency + white-matte decontamination on 2px boundary ring
  for (let y = 0; y < effectiveH; y++) {
    for (let x = 0; x < cellW; x++) {
      const p = y * cellW + x;
      const idx = p * 4;
      if (visited[p]) {
        sub[idx + 3] = 0;
      } else {
        let bgNeighbors = 0;
        if (x > 0 && visited[p - 1]) bgNeighbors++;
        if (x < cellW - 1 && visited[p + 1]) bgNeighbors++;
        if (y > 0 && visited[p - cellW]) bgNeighbors++;
        if (y < effectiveH - 1 && visited[p + cellW]) bgNeighbors++;
        if (bgNeighbors > 0) {
          const r = sub[idx];
          const g = sub[idx + 1];
          const b = sub[idx + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          if (lum > 205) {
            const factor = Math.max(0.05, Math.min(1, (246 - lum) / 41));
            sub[idx] = Math.max(0, Math.min(255, Math.round((r - 255 * (1 - factor)) / factor)));
            sub[idx + 1] = Math.max(0, Math.min(255, Math.round((g - 255 * (1 - factor)) / factor)));
            sub[idx + 2] = Math.max(0, Math.min(255, Math.round((b - 255 * (1 - factor)) / factor)));
            sub[idx + 3] = Math.round(255 * factor);
          }
        }
      }
    }
  }

  // Keep only the main character connected component(s) centered in the cell
  // and discard any tiny accidental edge sliver from an adjacent cell
  const compId = new Int32Array(cellW * effectiveH);
  let nextComp = 1;
  const compSizes = [0];
  const compTouchesLeftOrRightBorder = [false];
  const compCenterDist = [0];
  const bfsQ = new Int32Array(cellW * effectiveH);

  for (let y = 0; y < effectiveH; y++) {
    for (let x = 0; x < cellW; x++) {
      const startP = y * cellW + x;
      if (compId[startP] !== 0 || sub[startP * 4 + 3] <= 20) continue;
      const cid = nextComp++;
      compId[startP] = cid;
      let head = 0;
      let tail = 0;
      bfsQ[tail++] = startP;
      let touchesSideBorder = false;
      let sumX = 0;
      while (head < tail) {
        const cur = bfsQ[head++];
        const cx = cur % cellW;
        const cy = (cur - cx) / cellW;
        sumX += cx;
        if (cx <= 2 || cx >= cellW - 3) touchesSideBorder = true;
        const nbs = [
          [cx - 1, cy],
          [cx + 1, cy],
          [cx, cy - 1],
          [cx, cy + 1],
        ];
        for (const [nx, ny] of nbs) {
          if (nx < 0 || nx >= cellW || ny < 0 || ny >= effectiveH) continue;
          const np = ny * cellW + nx;
          if (compId[np] === 0 && sub[np * 4 + 3] > 20) {
            compId[np] = cid;
            bfsQ[tail++] = np;
          }
        }
      }
      compSizes[cid] = tail;
      compTouchesLeftOrRightBorder[cid] = touchesSideBorder;
      const avgX = sumX / tail;
      compCenterDist[cid] = Math.abs(avgX - cellW * 0.5);
    }
  }

  let mainCid = 1;
  let maxSz = 0;
  for (let cid = 1; cid < nextComp; cid++) {
    if (compSizes[cid] > maxSz) {
      maxSz = compSizes[cid];
      mainCid = cid;
    }
  }

  for (let p = 0; p < cellW * effectiveH; p++) {
    const cid = compId[p];
    if (cid === 0 || cid === mainCid) continue;
    // If a secondary component touches the far left/right border or is tiny noise, erase it
    if (
      compTouchesLeftOrRightBorder[cid] ||
      compSizes[cid] < 80 ||
      compCenterDist[cid] > cellW * 0.38
    ) {
      sub[p * 4 + 3] = 0;
    }
  }

  // Find bounding box of opaque character pixels (trim any tiny stray dust specks < 6px)
  let minX = cellW,
    minY = effectiveH,
    maxX = 0,
    maxY = 0;
  for (let y = 4; y < effectiveH - 4; y++) {
    for (let x = 4; x < cellW - 4; x++) {
      const a = sub[(y * cellW + x) * 4 + 3];
      if (a > 28) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return encodePngRGBA(cellW, effectiveH, sub);
  }

  // Center onto a uniform 520x620 transparent studio canvas matching cut_cm_*
  const outW = 520;
  const outH = 620;
  const charW = maxX - minX + 1;
  const charH = maxY - minY + 1;

  const scale = Math.min(468 / charW, 548 / charH);
  const scaledW = Math.max(1, Math.round(charW * scale));
  const scaledH = Math.max(1, Math.round(charH * scale));
  const dstX0 = Math.floor((outW - scaledW) / 2);
  const dstY0 = Math.floor(outH - scaledH - 20);

  const outBuf = Buffer.alloc(outW * outH * 4);

  // Bilinear sample from sub[minX..maxX, minY..maxY] into outBuf
  for (let dy = 0; dy < scaledH; dy++) {
    const sy = minY + (dy / Math.max(1, scaledH - 1)) * (charH - 1);
    const sy0 = Math.floor(sy);
    const sy1 = Math.min(maxY, sy0 + 1);
    const fy = sy - sy0;

    for (let dx = 0; dx < scaledW; dx++) {
      const sx = minX + (dx / Math.max(1, scaledW - 1)) * (charW - 1);
      const sx0 = Math.floor(sx);
      const sx1 = Math.min(maxX, sx0 + 1);
      const fx = sx - sx0;

      const i00 = (sy0 * cellW + sx0) * 4;
      const i10 = (sy0 * cellW + sx1) * 4;
      const i01 = (sy1 * cellW + sx0) * 4;
      const i11 = (sy1 * cellW + sx1) * 4;

      const w00 = (1 - fx) * (1 - fy);
      const w10 = fx * (1 - fy);
      const w01 = (1 - fx) * fy;
      const w11 = fx * fy;

      const a = Math.round(
        sub[i00 + 3] * w00 + sub[i10 + 3] * w10 + sub[i01 + 3] * w01 + sub[i11 + 3] * w11
      );
      if (a <= 6) continue;

      const r = Math.round(
        sub[i00] * w00 + sub[i10] * w10 + sub[i01] * w01 + sub[i11] * w11
      );
      const g = Math.round(
        sub[i00 + 1] * w00 + sub[i10 + 1] * w10 + sub[i01 + 1] * w01 + sub[i11 + 1] * w11
      );
      const b = Math.round(
        sub[i00 + 2] * w00 + sub[i10 + 2] * w10 + sub[i01 + 2] * w01 + sub[i11 + 2] * w11
      );

      const outX = dstX0 + dx;
      const outY = dstY0 + dy;
      if (outX < 0 || outX >= outW || outY < 0 || outY >= outH) continue;
      const oIdx = (outY * outW + outX) * 4;

      outBuf[oIdx] = r;
      outBuf[oIdx + 1] = g;
      outBuf[oIdx + 2] = b;
      outBuf[oIdx + 3] = a;
    }
  }

  return encodePngRGBA(outW, outH, outBuf);
}

const GRIDS = [
  {
    file: 'src/assets/images/hk_pure_grid_1_warriors_1793768992980.jpg',
    cells: [
      [0, 0, 'xemp_wizard_mage.png'],
      [0, 1, 'cult_viking_ragnar.png'],
      [0, 2, 'xemp_firefighter_hero.png'],
      [1, 0, 'xemp_tennis_champion.png'],
      [1, 1, 'xemp_hipster_beanie.png'],
      [1, 2, 'xemp_witch_sorceress.png'],
      [2, 0, 'xemp_royal_queen.png'],
      [2, 1, 'xemp_bodybuilder_flex.png'],
      [2, 2, 'prem_rockstar_degen.png'],
    ],
  },
  {
    file: 'src/assets/images/hk_pure_grid_2_legends_1793769042766.jpg',
    cells: [
      [0, 0, 'xemp_hulk_titan.png'],
      [0, 1, 'hero_super_krypton.png'],
      [0, 2, 'xemp_native_chief.png'],
      [1, 0, 'xemp_grandma_cookies.png'],
      [1, 1, 'tycoon_blackrock_larry.png'],
      [1, 2, 'xemp_gym_athlete.png'],
      [2, 0, 'cult_sparta_leonidas.png'],
      [2, 1, 'cult_rome_caesar.png'],
      [2, 2, 'cult_egypt_pharaoh.png'],
    ],
  },
  {
    file: 'src/assets/images/hk_pure_grid_3_tycoons_1793769046655.jpg',
    cells: [
      [0, 0, 'prem_jordan_belfort.png'],
      [0, 1, 'cult_arabia_emir.png'],
      [0, 2, 'prem_dubai_sheikh.png'],
      [1, 0, 'prem_london_banker.png'],
      [1, 1, 'prem_swiss_escrow.png'],
      [1, 2, 'prem_monaco_yacht.png'],
      [2, 0, 'epic_satoshi_genesis.png'],
      [2, 1, 'tycoon_steve_visionary.png'],
      [2, 2, 'tycoon_jensen_gpu.png'],
    ],
  },
  {
    file: 'src/assets/images/hk_pure_grid_4_heroes_1793769047606.jpg',
    cells: [
      [0, 0, 'hero_dark_knight.png'],
      [0, 1, 'hero_iron_stark.png'],
      [0, 2, 'hero_spider_mouse.png'],
      [1, 0, 'hero_deadpool_merc.png'],
      [1, 1, 'hero_thor_thunder.png'],
      [1, 2, 'hero_wakanda_panther.png'],
      [2, 0, 'hero_strange_sorcerer.png'],
      [2, 1, 'hero_wolverine_logan.png'],
      [2, 2, 'hero_goku_saiyan.png'],
    ],
  },
  {
    file: 'src/assets/images/hk_pure_grid_5_empires_1793769081371.jpg',
    cells: [
      [0, 0, 'cult_japan_shogun.png'],
      [0, 1, 'cult_persia_cyrus.png'],
      [0, 2, 'cult_russia_oligarch.png'],
      [1, 0, 'cult_ottoman_sultan.png'],
      [1, 1, 'cult_india_maharaja.png'],
      [1, 2, 'cult_china_dragon.png'],
      [2, 0, 'cult_texas_oil_baron.png'],
      [2, 1, 'cult_mexico_mariachi.png'],
      [2, 2, 'cult_brazil_carnival.png'],
    ],
  },
  {
    file: 'src/assets/images/hk_pure_grid_6_cinema_1793769087886.jpg',
    cells: [
      [0, 0, 'villain_godfather_don.png'],
      [0, 1, 'villain_thomas_shelby.png'],
      [0, 2, 'villain_joker_chaos.png'],
      [1, 0, 'legend_neo_matrix.png'],
      [1, 1, 'legend_john_wick.png'],
      [1, 2, 'legend_james_bond_007.png'],
      [2, 0, 'villain_pirate_blackbeard.png'],
      [2, 1, 'legend_sherlock_holmes.png'],
      [2, 2, 'villain_dracula_count.png'],
    ],
  },
  {
    file: 'src/assets/images/hk_pure_grid_7_sports_1793769091504.jpg',
    cells: [
      [0, 0, 'prem_fighty_bull.png'],
      [0, 1, 'prem_f1_speed_scalper.png'],
      [0, 2, 'legend_ronaldo_cr7.png'],
      [1, 0, 'legend_messi_goat.png'],
      [1, 1, 'xemp_basketball_goat.png'],
      [1, 2, 'xemp_mma_champion.png'],
      [2, 0, 'prem_tokyo_sniper.png'],
      [2, 1, 'basic_fomo_survivor.png'],
      [2, 2, 'prem_btc_pizza_legend.png'],
    ],
  },
  {
    file: 'src/assets/images/hk_pure_grid_8_cyber_icons_1793769138049.jpg',
    cells: [
      [0, 0, 'tycoon_anonymous_hacker.png'],
      [0, 1, 'epic_cyber_matrix.png'],
      [0, 2, 'tycoon_mark_metaverse.png'],
      [1, 0, 'legend_mj_moonwalk.png'],
      [1, 1, 'legend_albert_einstein.png'],
      [1, 2, 'villain_heisenberg_cook.png'],
      [2, 0, 'villain_scarface_tony.png'],
      [2, 1, 'legend_terminator_t800.png'],
      [2, 2, 'epic_creator_supreme.png', { stripPaleAura: true }],
    ],
  },
  {
    file: 'src/assets/images/hk_pure_grid_9_elites_fullbody_1793769322109.jpg',
    cells: [
      [0, 0, 'tycoon_donald_trump.png'],
      [0, 1, 'tycoon_elon_mars.png'],
      [0, 2, 'tycoon_pavel_durov.png'],
      [1, 0, 'tycoon_vitalik_eth.png'],
      [1, 1, 'tycoon_cz_binance.png'],
      [1, 2, 'tycoon_warren_buffett.png'],
      [2, 0, 'tycoon_michael_saylor.png', { stripPaleAura: true }],
      [2, 1, 'basic_female_analyst.png'],
      [2, 2, 'tycoon_rothschild_baron.png'],
    ],
  },
  {
    file: 'src/assets/images/hk_pure_grid_10_mythic_1793769146066.jpg',
    cells: [
      [0, 0, 'epic_24k_gold_titan.png', { stripPaleAura: true }],
      [0, 1, 'epic_gram_emperor.png'],
      [0, 2, 'villain_darth_sith.png'],
      [1, 0, 'villain_venom_symbiote.png'],
      [1, 1, 'villain_thanos_titan.png'],
      [1, 2, 'hero_kratos_spartan.png'],
      [2, 0, 'hero_subzero_ninja.png'],
      [2, 1, 'hero_scorpion_ninja.png'],
      [2, 2, 'legend_salvador_dali.png'],
    ],
  },
  {
    file: 'src/assets/images/hk_pure_grid_11_specials_fullbody_1793769279886.jpg',
    cells: [
      [0, 0, 'villain_supreme_general.png', { x0Frac: 0.01, x1Frac: 0.24 }],
      [0, 1, 'villain_napoleon_emperor.png', { x0Frac: 0.23, x1Frac: 0.515 }],
      [0, 2, 'villain_al_capone.png', { x0Frac: 0.515, x1Frac: 0.76 }],
      [1, 0, 'villain_squid_frontman.png'],
      [1, 1, 'epic_central_bank_lord.png'],
      [1, 2, 'epic_astro_moon_commander.png'],
      [2, 0, 'epic_bull_guardian_angel.png'],
      [2, 1, 'prem_marta_wallstreet.png'],
      [2, 2, 'prem_onchain_detective.png'],
    ],
  },
];

let count = 0;
for (const g of GRIDS) {
  console.log('Decoding grid:', g.file);
  const gridObj = decodeImageToRGBA(g.file);
  for (const [r, c, outName, cellOpts] of g.cells) {
    const mergedOpts = { ...(g.options || {}), ...(cellOpts || {}) };
    const pngBuf = extractCellToPureCutout(gridObj, r, c, mergedOpts);
    fs.writeFileSync(path.join(OUT_DIR, outName), pngBuf);
    count++;
  }
}

// Copy the 14 untouched official Hamster Kombat renders (Level 1-10 + 4 distinct cut_cm_* skins)
const PURE_COPIES = [
  ['public/assets/hk_official/cut_cm_295.png', 'mouse_lvl1.png'],
  ['public/assets/hk_official/cut_cm_296.png', 'mouse_lvl2.png'],
  ['public/assets/hk_official/cut_cm_307.png', 'mouse_lvl3.png'],
  ['public/assets/hk_official/cut_cm_298.png', 'mouse_lvl4.png'],
  ['public/assets/hk_official/cut_cm_300.png', 'mouse_lvl5.png'],
  ['public/assets/hk_official/cut_cm_301.png', 'mouse_lvl6.png'],
  ['public/assets/hk_official/cut_cm_302.png', 'mouse_lvl7.png'],
  ['public/assets/hk_official/cut_cm_304.png', 'mouse_lvl8.png'],
  ['public/assets/hk_official/cut_cm_306.png', 'mouse_lvl9.png'],
  ['public/assets/hk_official/cut_cm_308.png', 'mouse_lvl10.png'],
  ['public/assets/hk_official/cut_cm_299.png', 'basic_night_owl_coder.png'],
  ['public/assets/hk_official/cut_cm_294.png', 'basic_hodl_veteran.png'],
  ['public/assets/hk_official/cut_cm_309.png', 'hero_homelander_apex.png'],
  ['public/assets/hk_official/cut_cm_305.png', 'tycoon_jeff_orbital.png'],
];

for (const [src, dst] of PURE_COPIES) {
  fs.copyFileSync(path.resolve(src), path.join(OUT_DIR, dst));
  count++;
}

console.log(`Successfully generated and copied ${count} 100% PURE Handsome Hamster-Mouse character skins!`);

/*
 * Gerador de QR code (modo byte, correção L ou M, versões 1 a 40), sem dependências e sem internet.
 * Segue a norma ISO/IEC 18004. Estrutura e tabelas baseadas em "QR Code generator library",
 * Copyright (c) Project Nayuki. (MIT License) https://www.nayuki.io/page/qr-code-generator-library
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
 * associated documentation files (the "Software"), to deal in the Software without restriction,
 * including without limitation the rights to use, copy, modify, merge, publish, distribute,
 * sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions: The above copyright notice and this
 * permission notice shall be included in all copies or substantial portions of the Software.
 * The Software is provided "as is", without warranty of any kind, express or implied, including but
 * not limited to the warranties of merchantability, fitness for a particular purpose and
 * noninfringement. In no event shall the authors or copyright holders be liable for any claim,
 * damages or other liability, whether in an action of contract, tort or otherwise, arising from, out
 * of or in connection with the Software or the use or other dealings in the Software.
 */
(() => {
  'use strict';

  // Por versão (índice 0 sem uso): códigos de correção por bloco e número de blocos.
  const LEVELS = {
    L: {
      bits: 1,
      ecc: [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
      blocks: [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25]
    },
    M: {
      bits: 0,
      ecc: [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
      blocks: [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49]
    }
  };

  function rawModules(version) {
    let result = (16 * version + 128) * version + 64;
    if (version >= 2) {
      const count = Math.floor(version / 7) + 2;
      result -= (25 * count - 10) * count - 55;
      if (version >= 7) result -= 36;
    }
    return result;
  }

  const dataCodewords = (version, level) =>
    Math.floor(rawModules(version) / 8) - LEVELS[level].ecc[version] * LEVELS[level].blocks[version];

  function alignmentPositions(version) {
    if (version === 1) return [];
    const count = Math.floor(version / 7) + 2;
    const step = version === 32 ? 26 : Math.ceil((version * 4 + 4) / (count * 2 - 2)) * 2;
    const result = [6];
    for (let position = version * 4 + 10; result.length < count; position -= step) result.splice(1, 0, position);
    return result;
  }

  function multiply(x, y) {
    let z = 0;
    for (let i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11d);
      z ^= ((y >>> i) & 1) * x;
    }
    return z;
  }

  function errorCorrection(data, degree) {
    const divisor = Array(degree).fill(0);
    divisor[degree - 1] = 1;
    let root = 1;
    for (let i = 0; i < degree; i++) {
      for (let j = 0; j < degree; j++) {
        divisor[j] = multiply(divisor[j], root);
        if (j + 1 < degree) divisor[j] ^= divisor[j + 1];
      }
      root = multiply(root, 2);
    }
    const result = Array(degree).fill(0);
    for (const byte of data) {
      const factor = byte ^ result.shift();
      result.push(0);
      divisor.forEach((value, index) => { result[index] ^= multiply(value, factor); });
    }
    return result;
  }

  function codewords(bytes, version, level) {
    const capacity = dataCodewords(version, level);
    const bits = [];
    const push = (value, length) => { for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1); };
    push(4, 4);
    push(bytes.length, version < 10 ? 8 : 16);
    for (const byte of bytes) push(byte, 8);
    push(0, Math.min(4, capacity * 8 - bits.length));
    push(0, (8 - bits.length % 8) % 8);
    for (let pad = 0xec; bits.length < capacity * 8; pad ^= 0xec ^ 0x11) push(pad, 8);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));

    const total = Math.floor(rawModules(version) / 8);
    const blockCount = LEVELS[level].blocks[version];
    const eccLength = LEVELS[level].ecc[version];
    const shortBlocks = blockCount - total % blockCount;
    const shortLength = Math.floor(total / blockCount) - eccLength;
    const blocks = [];
    let offset = 0;
    for (let i = 0; i < blockCount; i++) {
      const part = data.slice(offset, offset + shortLength + (i < shortBlocks ? 0 : 1));
      offset += part.length;
      blocks.push({ part, ecc: errorCorrection(part, eccLength) });
    }
    const result = [];
    for (let i = 0; i <= shortLength; i++) for (const block of blocks) if (i < block.part.length) result.push(block.part[i]);
    for (let i = 0; i < eccLength; i++) for (const block of blocks) result.push(block.ecc[i]);
    return result;
  }

  const MASKS = [
    (x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3,
    (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2
  ];

  function penalty(grid) {
    const size = grid.length;
    let score = 0;
    let dark = 0;
    const lines = [...grid, ...grid.map((_, x) => grid.map(row => row[x]))];
    for (const line of lines) {
      let run = 1;
      for (let i = 1; i <= size; i++) {
        if (i < size && line[i] === line[i - 1]) run++;
        else { if (run >= 5) score += run - 2; run = 1; }
      }
      const text = line.map(Number).join('');
      for (const pattern of ['10111010000', '00001011101']) {
        for (let at = text.indexOf(pattern); at !== -1; at = text.indexOf(pattern, at + 1)) score += 40;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (grid[y][x]) dark++;
        if (x && y && grid[y][x] === grid[y - 1][x] && grid[y][x] === grid[y][x - 1] && grid[y][x] === grid[y - 1][x - 1]) score += 3;
      }
    }
    return score + Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
  }

  function build(bytes, version, level) {
    const size = version * 4 + 17;
    const grid = Array.from({ length: size }, () => Array(size).fill(false));
    const fixed = Array.from({ length: size }, () => Array(size).fill(false));
    const set = (x, y, dark) => { grid[y][x] = Boolean(dark); fixed[y][x] = true; };

    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const distance = Math.max(Math.abs(dx), Math.abs(dy));
        const x = cx + dx, y = cy + dy;
        if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, distance !== 2 && distance !== 4);
      }
    }
    const align = alignmentPositions(version);
    const last = align.length - 1;
    align.forEach((cx, i) => align.forEach((cy, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }));

    function drawFormat(mask) {
      const data = LEVELS[level].bits << 3 | mask;
      let rest = data;
      for (let i = 0; i < 10; i++) rest = (rest << 1) ^ ((rest >>> 9) * 0x537);
      const bits = (data << 10 | rest) ^ 0x5412;
      const bit = i => (bits >>> i) & 1;
      for (let i = 0; i <= 5; i++) set(8, i, bit(i));
      set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
      for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
      set(8, size - 8, true);
    }
    drawFormat(0);
    if (version >= 7) {
      let rest = version;
      for (let i = 0; i < 12; i++) rest = (rest << 1) ^ ((rest >>> 11) * 0x1f25);
      const bits = version << 12 | rest;
      for (let i = 0; i < 18; i++) {
        const a = size - 11 + i % 3, b = Math.floor(i / 3);
        set(a, b, (bits >>> i) & 1); set(b, a, (bits >>> i) & 1);
      }
    }

    const words = codewords(bytes, version, level);
    let index = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < size; step++) for (let j = 0; j < 2; j++) {
        const x = right - j;
        const y = ((right + 1) & 2) === 0 ? size - 1 - step : step;
        if (fixed[y][x] || index >= words.length * 8) continue;
        grid[y][x] = Boolean((words[index >>> 3] >>> (7 - (index & 7))) & 1);
        index++;
      }
    }

    const flip = mask => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fixed[y][x] && MASKS[mask](x, y) === 0) grid[y][x] = !grid[y][x]; };
    let best = 0;
    let lowest = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      flip(mask); drawFormat(mask);
      const score = penalty(grid);
      if (score < lowest) { lowest = score; best = mask; }
      flip(mask);
    }
    flip(best); drawFormat(best);
    return grid;
  }

  // Menor versão que comporta o texto. Códigos pequenos usam a correção M, mais resistente.
  function plan(text, maxVersion = 40) {
    const bytes = new TextEncoder().encode(text);
    const fits = (version, level) => bytes.length * 8 + 4 + (version < 10 ? 8 : 16) <= dataCodewords(version, level) * 8;
    for (const [level, limit] of [['M', Math.min(12, maxVersion)], ['L', maxVersion]]) {
      for (let version = 1; version <= limit; version++) if (fits(version, level)) return { bytes, version, level };
    }
    return null;
  }

  window.QR = {
    plan,
    errorCorrection,
    dataCodewords,
    alignmentPositions,
    matrix(text, maxVersion) {
      const choice = plan(text, maxVersion);
      return choice && build(choice.bytes, choice.version, choice.level);
    },
    svg(text, maxVersion) {
      const grid = this.matrix(text, maxVersion);
      if (!grid) return '';
      const border = 4;
      const side = grid.length + border * 2;
      const path = grid.map((row, y) => row.map((dark, x) => dark ? `M${x + border} ${y + border}h1v1h-1z` : '').join('')).join('');
      return `<svg viewBox="0 0 ${side} ${side}" shape-rendering="crispEdges" role="img" aria-label="QR code com o seu caderno"><path fill="#fff" d="M0 0h${side}v${side}H0z"/><path fill="#0d1f16" d="${path}"/></svg>`;
    }
  };
})();

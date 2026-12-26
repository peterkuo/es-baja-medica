// Custom minimalist medical-cross + tiered pay bar icon for es-baja-medica (#f5f3ec & #d9a441 on #2f5746).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRect(u, v, x, y, w, h) {
  return u >= x && u <= x + w && v >= y && v <= y + h;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // Clean minimalist medical cross (upper-left) + 3 stepped pay bars (bottom)
      const crossV = inRect(u, v, n * 0.29, n * 0.18, n * 0.10, n * 0.30);
      const crossH = inRect(u, v, n * 0.19, n * 0.28, n * 0.30, n * 0.10);
      const bar1 = inRect(u, v, n * 0.20, n * 0.72, n * 0.14, n * 0.09); // 0% baseline
      const bar2 = inRect(u, v, n * 0.43, n * 0.58, n * 0.14, n * 0.23); // 60% tier
      const bar3 = inRect(u, v, n * 0.66, n * 0.38, n * 0.14, n * 0.43); // 75% tier
      const isGold = bar1 || (Math.hypot(u - n * 0.73, v - n * 0.26) < n * 0.065);
      const isInk = crossV || crossH || bar2 || bar3;
      const color = isGold ? 0xd9a441 : isInk ? 0xf5f3ec : 0x2f5746;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}

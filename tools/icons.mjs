// Minimalist comparison-bar + percentage mark for MX RESICO 1-2.5% vs PFAE.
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

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / n;
      const v = (y + 0.5) / n;
      // Top thin RESICO bar + lower long PFAE bar + subtle vertical divider
      const topBar = u >= 0.22 && u <= 0.44 && v >= 0.29 && v <= 0.43;
      const botBar = u >= 0.22 && u <= 0.78 && v >= 0.57 && v <= 0.71;
      const accentDot = ((u - 0.72) ** 2 + (v - 0.36) ** 2) <= 0.068 ** 2;
      const isCream = topBar || botBar;
      const color = isCream ? 0xf5f3ec : accentDot ? 0xd9a45b : 0x245340;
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

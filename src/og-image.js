// Zero-dependency pure-JS PNG generator for Open Graph link previews (iMessage / Android Messages)
// Generates an 800x420 RGBA PNG (1.905:1 OG ratio) in ~3ms.

// 5x7 bitmap font (each glyph is 7 rows of 5-bit integers)
const FONT_5X7 = {
  ' ': [0, 0, 0, 0, 0, 0, 0],
  '!': [4, 4, 4, 4, 4, 0, 4],
  '"': [10, 10, 10, 0, 0, 0, 0],
  '#': [10, 31, 10, 10, 31, 10, 0],
  '$': [4, 15, 20, 14, 5, 30, 4],
  '%': [24, 25, 2, 4, 8, 19, 3],
  '&': [12, 18, 20, 8, 21, 18, 13],
  "'": [4, 4, 8, 0, 0, 0, 0],
  '(': [2, 4, 8, 8, 8, 4, 2],
  ')': [8, 4, 2, 2, 2, 4, 8],
  '*': [0, 4, 21, 14, 21, 4, 0],
  '+': [0, 4, 4, 31, 4, 4, 0],
  ',': [0, 0, 0, 0, 4, 4, 8],
  '-': [0, 0, 0, 31, 0, 0, 0],
  '.': [0, 0, 0, 0, 0, 12, 12],
  '/': [1, 1, 2, 4, 8, 16, 16],
  '0': [14, 17, 19, 21, 25, 17, 14],
  '1': [4, 12, 4, 4, 4, 4, 14],
  '2': [14, 17, 1, 6, 8, 16, 31],
  '3': [31, 2, 4, 6, 1, 17, 14],
  '4': [2, 6, 10, 18, 31, 2, 2],
  '5': [31, 16, 30, 1, 1, 17, 14],
  '6': [6, 8, 16, 30, 17, 17, 14],
  '7': [31, 1, 2, 4, 8, 8, 8],
  '8': [14, 17, 17, 14, 17, 17, 14],
  '9': [14, 17, 17, 15, 1, 2, 12],
  ':': [0, 12, 12, 0, 12, 12, 0],
  ';': [0, 12, 12, 0, 4, 4, 8],
  '<': [2, 4, 8, 16, 8, 4, 2],
  '=': [0, 0, 31, 0, 31, 0, 0],
  '>': [8, 4, 2, 1, 2, 4, 8],
  '?': [14, 17, 1, 6, 4, 0, 4],
  '@': [14, 17, 23, 21, 23, 16, 14],
  'A': [14, 17, 17, 31, 17, 17, 17],
  'B': [30, 17, 17, 30, 17, 17, 30],
  'C': [14, 17, 16, 16, 16, 17, 14],
  'D': [28, 18, 17, 17, 17, 18, 28],
  'E': [31, 16, 16, 30, 16, 16, 31],
  'F': [31, 16, 16, 30, 16, 16, 16],
  'G': [14, 17, 16, 23, 17, 17, 15],
  'H': [17, 17, 17, 31, 17, 17, 17],
  'I': [14, 4, 4, 4, 4, 4, 14],
  'J': [7, 2, 2, 2, 2, 18, 12],
  'K': [17, 18, 20, 24, 20, 18, 17],
  'L': [16, 16, 16, 16, 16, 16, 31],
  'M': [17, 27, 21, 21, 17, 17, 17],
  'N': [17, 17, 25, 21, 19, 17, 17],
  'O': [14, 17, 17, 17, 17, 17, 14],
  'P': [30, 17, 17, 30, 16, 16, 16],
  'Q': [14, 17, 17, 17, 21, 18, 13],
  'R': [30, 17, 17, 30, 20, 18, 17],
  'S': [15, 16, 16, 14, 1, 1, 30],
  'T': [31, 4, 4, 4, 4, 4, 4],
  'U': [17, 17, 17, 17, 17, 17, 14],
  'V': [17, 17, 17, 17, 17, 10, 4],
  'W': [17, 17, 17, 21, 21, 27, 17],
  'X': [17, 17, 10, 4, 10, 17, 17],
  'Y': [17, 17, 10, 4, 4, 4, 4],
  'Z': [31, 1, 2, 4, 8, 16, 31],
  '[': [14, 8, 8, 8, 8, 8, 14],
  '\\': [16, 16, 8, 4, 2, 1, 1],
  ']': [14, 2, 2, 2, 2, 2, 14],
  '^': [4, 10, 17, 0, 0, 0, 0],
  '_': [0, 0, 0, 0, 0, 0, 31],
  '`': [8, 4, 2, 0, 0, 0, 0],
  'a': [0, 0, 14, 1, 15, 17, 15],
  'b': [16, 16, 22, 25, 17, 17, 30],
  'c': [0, 0, 14, 16, 16, 17, 14],
  'd': [1, 1, 13, 19, 17, 17, 15],
  'e': [0, 0, 14, 17, 31, 16, 14],
  'f': [6, 9, 8, 28, 8, 8, 8],
  'g': [0, 15, 17, 17, 15, 1, 14],
  'h': [16, 16, 22, 25, 17, 17, 17],
  'i': [4, 0, 12, 4, 4, 4, 14],
  'j': [2, 0, 6, 2, 2, 18, 12],
  'k': [16, 16, 18, 20, 24, 20, 18],
  'l': [12, 4, 4, 4, 4, 4, 14],
  'm': [0, 0, 26, 21, 21, 17, 17],
  'n': [0, 0, 22, 25, 17, 17, 17],
  'o': [0, 0, 14, 17, 17, 17, 14],
  'p': [0, 0, 30, 17, 30, 16, 16],
  'q': [0, 0, 13, 19, 15, 1, 1],
  'r': [0, 0, 22, 25, 16, 16, 16],
  's': [0, 0, 15, 16, 14, 1, 30],
  't': [8, 8, 28, 8, 8, 9, 6],
  'u': [0, 0, 17, 17, 17, 19, 13],
  'v': [0, 0, 17, 17, 17, 10, 4],
  'w': [0, 0, 17, 17, 21, 21, 10],
  'x': [0, 0, 17, 10, 4, 10, 17],
  'y': [0, 0, 17, 17, 15, 1, 14],
  'z': [0, 0, 31, 2, 4, 8, 31],
  '|': [4, 4, 4, 4, 4, 4, 4],
  '~': [0, 0, 10, 21, 0, 0, 0],
};

function wrapText(text, maxChars, maxLines) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const w of words) {
    if (w.length > maxChars) {
      if (current) {
        lines.push(current);
        current = '';
      }
      lines.push(w.slice(0, maxChars - 1) + '...');
    } else if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current += ' ' + w;
    } else {
      lines.push(current);
      current = w;
    }
    if (lines.length >= maxLines) break;
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawText(buf, width, height, text, startX, startY, scale, r, g, b) {
  let cursorX = startX;
  for (const ch of text) {
    const glyph = FONT_5X7[ch] || FONT_5X7['?'];
    for (let row = 0; row < 7; row++) {
      const bits = glyph[row];
      for (let col = 0; col < 5; col++) {
        if (bits & (1 << (4 - col))) {
          for (let sy = 0; sy < scale; sy++) {
            for (let sx = 0; sx < scale; sx++) {
              const px = cursorX + col * scale + sx;
              const py = startY + row * scale + sy;
              if (px >= 0 && px < width && py >= 0 && py < height) {
                const idx = (py * width + px) * 4;
                buf[idx] = r;
                buf[idx + 1] = g;
                buf[idx + 2] = b;
                buf[idx + 3] = 255;
              }
            }
          }
        }
      }
    }
    cursorX += 6 * scale;
  }
}

function fillRoundedRect(buf, width, height, x, y, w, h, radius, r, g, b, a = 255) {
  const x2 = x + w;
  const y2 = y + h;
  for (let py = Math.max(0, y); py < Math.min(height, y2); py++) {
    for (let px = Math.max(0, x); px < Math.min(width, x2); px++) {
      let inside = true;
      if (px < x + radius && py < y + radius) {
        const dx = x + radius - px;
        const dy = y + radius - py;
        inside = dx * dx + dy * dy <= radius * radius;
      } else if (px >= x2 - radius && py < y + radius) {
        const dx = px - (x2 - radius - 1);
        const dy = y + radius - py;
        inside = dx * dx + dy * dy <= radius * radius;
      } else if (px < x + radius && py >= y2 - radius) {
        const dx = x + radius - px;
        const dy = py - (y2 - radius - 1);
        inside = dx * dx + dy * dy <= radius * radius;
      } else if (px >= x2 - radius && py >= y2 - radius) {
        const dx = px - (x2 - radius - 1);
        const dy = py - (y2 - radius - 1);
        inside = dx * dx + dy * dy <= radius * radius;
      }
      if (inside) {
        const idx = (py * width + px) * 4;
        if (a === 255) {
          buf[idx] = r;
          buf[idx + 1] = g;
          buf[idx + 2] = b;
          buf[idx + 3] = 255;
        } else {
          const alpha = a / 255;
          const inv = 1 - alpha;
          buf[idx] = Math.round(r * alpha + buf[idx] * inv);
          buf[idx + 1] = Math.round(g * alpha + buf[idx + 1] * inv);
          buf[idx + 2] = Math.round(b * alpha + buf[idx + 2] * inv);
        }
      }
    }
  }
}

// CRC32 table for PNG chunks
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function adler32(bytes) {
  let a = 1;
  let b = 0;
  for (let i = 0; i < bytes.length; i++) {
    a = (a + bytes[i]) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}

function makeChunk(type, data) {
  const chunk = new Uint8Array(12 + data.length);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, data.length, false);
  for (let i = 0; i < 4; i++) chunk[4 + i] = type.charCodeAt(i);
  chunk.set(data, 8);
  const crc = crc32(chunk.subarray(4, 8 + data.length));
  view.setUint32(8 + data.length, crc, false);
  return chunk;
}

function encodePngRgba(width, height, rgba) {
  // Build raw scanlines with filter byte 0 per row
  const rowSize = 1 + width * 4;
  const raw = new Uint8Array(rowSize * height);
  for (let y = 0; y < height; y++) {
    raw[y * rowSize] = 0;
    raw.set(rgba.subarray(y * width * 4, (y + 1) * width * 4), y * rowSize + 1);
  }

  // Wrap raw in uncompressed zlib DEFLATE stored blocks (max 65535 bytes per block)
  const MAX_BLOCK = 65535;
  const numBlocks = Math.ceil(raw.length / MAX_BLOCK);
  const zlib = new Uint8Array(2 + raw.length + numBlocks * 5 + 4);
  zlib[0] = 0x78;
  zlib[1] = 0x01;
  let offset = 2;
  for (let i = 0; i < numBlocks; i++) {
    const start = i * MAX_BLOCK;
    const end = Math.min(start + MAX_BLOCK, raw.length);
    const len = end - start;
    const isLast = i === numBlocks - 1 ? 1 : 0;
    zlib[offset++] = isLast;
    zlib[offset++] = len & 0xff;
    zlib[offset++] = (len >>> 8) & 0xff;
    const nlen = ~len & 0xffff;
    zlib[offset++] = nlen & 0xff;
    zlib[offset++] = (nlen >>> 8) & 0xff;
    zlib.set(raw.subarray(start, end), offset);
    offset += len;
  }
  const adler = adler32(raw);
  const zlibView = new DataView(zlib.buffer);
  zlibView.setUint32(offset, adler, false);

  // IHDR
  const ihdr = new Uint8Array(13);
  const ihdrView = new DataView(ihdr.buffer);
  ihdrView.setUint32(0, width, false);
  ihdrView.setUint32(4, height, false);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrChunk = makeChunk('IHDR', ihdr);
  const idatChunk = makeChunk('IDAT', zlib);
  const iendChunk = makeChunk('IEND', new Uint8Array(0));

  const out = new Uint8Array(
    sig.length + ihdrChunk.length + idatChunk.length + iendChunk.length
  );
  let pos = 0;
  out.set(sig, pos); pos += sig.length;
  out.set(ihdrChunk, pos); pos += ihdrChunk.length;
  out.set(idatChunk, pos); pos += idatChunk.length;
  out.set(iendChunk, pos);
  return out;
}

export function renderPollOgPng(poll) {
  const width = 800;
  const height = 420;
  const buf = new Uint8Array(width * height * 4);

  // Smooth diagonal dark-blue-slate gradient background
  for (let y = 0; y < height; y++) {
    const ty = y / height;
    for (let x = 0; x < width; x++) {
      const tx = x / width;
      const t = (tx * 0.55 + ty * 0.45);
      const idx = (y * width + x) * 4;
      buf[idx] = Math.round(14 + t * 18);     // R
      buf[idx + 1] = Math.round(22 + t * 32); // G
      buf[idx + 2] = Math.round(48 + t * 65); // B
      buf[idx + 3] = 255;
    }
  }

  // Main card
  fillRoundedRect(buf, width, height, 36, 36, width - 72, height - 72, 24, 24, 34, 58, 235);

  // Top accent badge
  const badgeText =
    poll.pollType === 'stars'
      ? 'STAR RATING POLL'
      : poll.pollType === 'multi'
      ? 'MULTI-CHOICE POLL'
      : 'QUICK POLL';
  const badgeW = badgeText.length * 12 + 34;
  fillRoundedRect(buf, width, height, 68, 66, badgeW, 34, 17, 10, 132, 255, 255);
  drawText(buf, width, height, badgeText, 85, 76, 2, 255, 255, 255);

  // Question text (wrapped up to 3 lines)
  const lines = wrapText(poll.question, 27, 3);
  let qY = 128;
  for (const line of lines) {
    drawText(buf, width, height, line, 68, qY, 4, 248, 250, 252);
    qY += 42;
  }

  // Preview options or stars
  if (poll.pollType === 'stars') {
    const starLabel =
      poll.totalVotes > 0
        ? `Avg ${poll.results.average}/5 stars`
        : 'Rate 1 to 5 stars';
    fillRoundedRect(buf, width, height, 68, 268, 300, 44, 12, 38, 52, 84, 255);
    drawText(buf, width, height, starLabel, 86, 283, 2, 250, 204, 21);
  } else {
    const previewOpts = (poll.options || []).slice(0, 2);
    let optY = 256;
    for (const opt of previewOpts) {
      const label = opt.text.length > 36 ? opt.text.slice(0, 33) + '...' : opt.text;
      fillRoundedRect(buf, width, height, 68, optY, width - 136, 34, 10, 38, 52, 84, 255);
      drawText(buf, width, height, `- ${label}`, 84, optY + 10, 2, 203, 213, 225);
      optY += 42;
    }
  }

  // Footer
  const voteWord = poll.totalVotes === 1 ? 'vote' : 'votes';
  const footer = `By ${poll.creatorName}  |  ${poll.totalVotes} ${voteWord}  |  Tap to vote`;
  const trimmedFooter = footer.length > 52 ? footer.slice(0, 49) + '...' : footer;
  drawText(buf, width, height, trimmedFooter, 68, 350, 2, 148, 163, 184);

  return encodePngRgba(width, height, buf);
}

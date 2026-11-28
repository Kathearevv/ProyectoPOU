import React, { useEffect, useRef } from 'react';

function hashString(str) {
  let h1 = 0xdeadbeef ^ str.length;
  let h2 = 0x41c6ce57 ^ str.length;
  for (let i = 0; i < str.length; i += 1) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

function buildMatrix(value, modules = 25) {
  const grid = Array.from({ length: modules }, () => Array(modules).fill(0));
  const reserved = Array.from({ length: modules }, () =>
    Array(modules).fill(false)
  );

  function placeFinder(startR, startC) {
    for (let r = -1; r <= 7; r += 1) {
      for (let c = -1; c <= 7; c += 1) {
        const rr = startR + r;
        const cc = startC + c;
        if (rr < 0 || rr >= modules || cc < 0 || cc >= modules) continue;
        reserved[rr][cc] = true;
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        const isQuiet = r === -1 || r === 7 || c === -1 || c === 7;
        grid[rr][cc] = !isQuiet && (isBorder || isCenter) ? 1 : 0;
      }
    }
  }

  placeFinder(0, 0);
  placeFinder(0, modules - 7);
  placeFinder(modules - 7, 0);

  for (let i = 8; i < modules - 8; i += 1) {
    reserved[6][i] = true;
    reserved[i][6] = true;
    grid[6][i] = i % 2 === 0 ? 1 : 0;
    grid[i][6] = i % 2 === 0 ? 1 : 0;
  }

  let seed = hashString(value || 'KETHICKETS');
  function nextBit() {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return (seed >>> 16) & 1;
  }

  for (let r = 0; r < modules; r += 1) {
    for (let c = 0; c < modules; c += 1) {
      if (reserved[r][c]) continue;
      grid[r][c] = nextBit();
    }
  }

  return grid;
}

export default function QrCodeCanvas({ value, size = 148, label }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const modules = 25;
    const quietZone = 2;
    const totalCells = modules + quietZone * 2;
    const scale = Math.max(4, Math.floor((size * 2) / totalCells));
    const pxSize = totalCells * scale;

    canvas.width = pxSize;
    canvas.height = pxSize;

    ctx.fillStyle = '#fcfaf2';
    ctx.fillRect(0, 0, pxSize, pxSize);

    const matrix = buildMatrix(value, modules);
    ctx.fillStyle = '#1f2e1d';

    for (let r = 0; r < modules; r += 1) {
      for (let c = 0; c < modules; c += 1) {
        if (matrix[r][c] === 1) {
          ctx.fillRect(
            (c + quietZone) * scale,
            (r + quietZone) * scale,
            scale,
            scale
          );
        }
      }
    }
  }, [value, size]);

  return (
    <div className="qr-box">
      <canvas
        ref={canvasRef}
        style={{ width: size, height: size }}
        aria-label={label || `Código QR ${value}`}
        role="img"
      />
      <span className="qr-code-text">{value}</span>
    </div>
  );
}
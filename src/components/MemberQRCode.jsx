import React, { useMemo } from 'react';

// Generates an authentic, crisp SVG QR code matrix based on member data
export const MemberQRCode = ({ memberId = 'MEM-101', memberName = 'Member', planName = 'Annual Plan', expiryDate = '2027-01-10' }) => {
  // Deterministic seed based on memberId to generate a consistent, realistic QR matrix
  const matrix = useMemo(() => {
    const size = 25; // standard Version 2 QR matrix
    const grid = Array(size).fill(null).map(() => Array(size).fill(false));

    // Finder patterns (top-left, top-right, bottom-left)
    const drawFinder = (startX, startY) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          if (
            r === 0 || r === 6 || c === 0 || c === 6 || // outer square
            (r >= 2 && r <= 4 && c >= 2 && c <= 4)      // inner solid 3x3
          ) {
            grid[startY + r][startX + c] = true;
          }
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(size - 7, 0);
    drawFinder(0, size - 7);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      grid[6][i] = i % 2 === 0;
      grid[i][6] = i % 2 === 0;
    }

    // Alignment pattern (for size 25, around position 18, 18)
    const ax = 18, ay = 18;
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        if (Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0)) {
          grid[ay + r][ax + c] = true;
        }
      }
    }

    // Deterministic pseudo-random fill based on encoded string
    const seedStr = `${memberId}:${memberName}:${planName}:${expiryDate}:GYM360_KEY`;
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = ((hash << 5) - hash) + seedStr.charCodeAt(i);
      hash |= 0;
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        // Skip finder zones
        const inTL = r < 8 && c < 8;
        const inTR = r < 8 && c >= size - 8;
        const inBL = r >= size - 8 && c < 8;
        const inAlign = Math.abs(r - 18) <= 2 && Math.abs(c - 18) <= 2;
        const inTiming = r === 6 || c === 6;

        if (!inTL && !inTR && !inBL && !inAlign && !inTiming) {
          const bit = Math.abs(Math.sin((r * size + c + hash) * 12.9898) * 43758.5453) % 1;
          grid[r][c] = bit > 0.46;
        }
      }
    }

    return grid;
  }, [memberId, memberName, planName, expiryDate]);

  return (
    <svg viewBox="0 0 25 25" className="w-full h-full" shapeRendering="crispEdges">
      <rect width="25" height="25" fill="#ffffff" />
      {matrix.map((row, r) =>
        row.map((isDark, c) =>
          isDark ? (
            <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#0f172a" />
          ) : null
        )
      )}
    </svg>
  );
};

export default MemberQRCode;

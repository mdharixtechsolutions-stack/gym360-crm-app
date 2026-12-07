// Transformation SVG & Utility Assets for Gym360
// Provides clean, resilient SVG fallbacks and metric calculations for member transformations

export const getPlaceholderSvg = (type = 'male_after', name = 'Member') => {
  const isBefore = type.includes('before');
  const isMale = type.includes('male');

  const bgGradientStart = isBefore ? '#334155' : '#064e3b';
  const bgGradientEnd = isBefore ? '#0f172a' : '#022c22';
  const accentColor = isBefore ? '#94a3b8' : '#84cc16';
  const badgeText = isBefore ? 'BEFORE · BASELINE' : 'AFTER · TRANSFORMED';

  const svgContent = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="100%" height="100%">
      <defs>
        <linearGradient id="bg_${type}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${bgGradientStart}"/>
          <stop offset="100%" stop-color="${bgGradientEnd}"/>
        </linearGradient>
        <linearGradient id="accent_${type}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${accentColor}"/>
          <stop offset="100%" stop-color="#ffffff"/>
        </linearGradient>
        <pattern id="grid_${type}" width="30" height="30" patternUnits="userSpaceOnUse">
          <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
        </pattern>
      </defs>
      
      <!-- Background -->
      <rect width="600" height="800" fill="url(#bg_${type})" />
      <rect width="600" height="800" fill="url(#grid_${type})" />
      
      <!-- Top Badge -->
      <g transform="translate(40, 45)">
        <rect width="180" height="34" rx="17" fill="rgba(0,0,0,0.4)" stroke="${accentColor}" stroke-width="1.5" />
        <text x="90" y="22" font-family="system-ui, sans-serif" font-weight="900" font-size="12" fill="${accentColor}" text-anchor="middle" letter-spacing="1.5">${badgeText}</text>
      </g>

      <!-- Watermark / Brand Logo -->
      <g transform="translate(430, 45)">
        <text x="130" y="24" font-family="system-ui, sans-serif" font-weight="900" font-size="14" fill="rgba(255,255,255,0.5)" text-anchor="end" letter-spacing="2">GYM360</text>
      </g>

      <!-- Center Silhouette Figure -->
      <g transform="translate(300, 410)">
        ${isBefore ? `
          <!-- Baseline / Before Silhouette (More relaxed posture, softer lines) -->
          <circle cx="0" cy="-210" r="50" fill="rgba(255,255,255,0.25)" stroke="${accentColor}" stroke-width="2"/>
          <!-- Neck & Traps -->
          <path d="M -22 -160 L 22 -160 L 40 -120 L -40 -120 Z" fill="rgba(255,255,255,0.2)"/>
          <!-- Torso -->
          <path d="M -75 -120 Q -95 -40 -85 70 L -60 180 L 60 180 L 85 70 Q 95 -40 75 -120 Z" fill="rgba(255,255,255,0.22)" stroke="rgba(255,255,255,0.1)" stroke-width="2"/>
          <!-- Arms -->
          <path d="M -75 -115 Q -105 -20 -95 100 L -75 100 Q -85 0 -65 -100 Z" fill="rgba(255,255,255,0.18)"/>
          <path d="M 75 -115 Q 105 -20 95 100 L 75 100 Q 85 0 65 -100 Z" fill="rgba(255,255,255,0.18)"/>
          <!-- Legs -->
          <path d="M -55 180 L -70 340 L -25 340 L -15 190 Z" fill="rgba(255,255,255,0.22)"/>
          <path d="M 55 180 L 70 340 L 25 340 L 15 190 Z" fill="rgba(255,255,255,0.22)"/>
          <!-- Measuring Tape Graphic -->
          <line x1="-120" y1="20" x2="120" y2="20" stroke="${accentColor}" stroke-width="1.5" stroke-dasharray="4 4"/>
          <text x="0" y="14" font-family="system-ui, sans-serif" font-weight="700" font-size="11" fill="${accentColor}" text-anchor="middle">INITIAL ASSESSMENT</text>
        ` : `
          <!-- Transformed Silhouette (V-Taper, defined shoulders, athletic stance) -->
          <circle cx="0" cy="-220" r="48" fill="rgba(255,255,255,0.35)" stroke="${accentColor}" stroke-width="2.5"/>
          <!-- Neck & Trapezius -->
          <path d="M -20 -172 L 20 -172 L 60 -125 L -60 -125 Z" fill="rgba(255,255,255,0.28)"/>
          <!-- V-Taper Torso & Lats -->
          <path d="M -105 -125 Q -120 -60 -65 60 L -45 170 L 45 170 L 65 60 Q 120 -60 105 -125 Z" fill="rgba(255,255,255,0.32)" stroke="${accentColor}" stroke-width="1.5"/>
          <!-- Muscular Arms / Biceps -->
          <path d="M -105 -120 Q -140 -40 -115 70 L -95 70 Q -115 -30 -85 -100 Z" fill="rgba(255,255,255,0.28)"/>
          <path d="M 105 -120 Q 140 -40 115 70 L 95 70 Q 115 -30 85 -100 Z" fill="rgba(255,255,255,0.28)"/>
          <!-- Toned Legs / Quads -->
          <path d="M -45 170 L -60 340 L -20 340 L -10 180 Z" fill="rgba(255,255,255,0.3)"/>
          <path d="M 45 170 L 60 340 L 20 340 L 10 180 Z" fill="rgba(255,255,255,0.3)"/>
          <!-- Star / Laurel Accent -->
          <circle cx="0" cy="-10" r="32" fill="rgba(132, 204, 22, 0.15)" stroke="${accentColor}" stroke-width="2"/>
          <path d="M 0 -22 L 4 -12 L 14 -12 L 6 -4 L 9 6 L 0 0 L -9 6 L -6 -4 L -14 -12 L -4 -12 Z" fill="${accentColor}"/>
        `}
      </g>

      <!-- Bottom Card Info Overlay -->
      <g transform="translate(30, 710)">
        <rect width="540" height="60" rx="16" fill="rgba(15, 23, 42, 0.75)" stroke="rgba(255,255,255,0.15)" stroke-width="1" />
        <text x="24" y="36" font-family="system-ui, sans-serif" font-weight="900" font-size="16" fill="#ffffff">${name}</text>
        <text x="516" y="36" font-family="system-ui, sans-serif" font-weight="800" font-size="12" fill="${accentColor}" text-anchor="end">${isBefore ? 'JOINING BASELINE' : 'VERIFIED PROGRESS'}</text>
      </g>
    </svg>
  `;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svgContent.trim())}`;
};

export const calculateTransformationMetrics = (transformation) => {
  if (!transformation || !transformation.before || !transformation.after) {
    return {
      weightDiff: 0,
      weightDiffText: '0 kg',
      weightType: 'neutral',
      bodyFatDiff: 0,
      bodyFatDiffText: '0%',
      durationDays: 90,
      durationText: '90 Days'
    };
  }

  const beforeWeight = Number(transformation.before.weight) || 0;
  const afterWeight = Number(transformation.after.weight) || 0;
  const weightDiff = Number((afterWeight - beforeWeight).toFixed(1));

  let weightDiffText = '';
  let weightType = 'loss';
  if (weightDiff < 0) {
    weightDiffText = `${weightDiff} kg (Fat Loss)`;
    weightType = 'loss';
  } else if (weightDiff > 0) {
    weightDiffText = `+${weightDiff} kg (Muscle Gain)`;
    weightType = 'gain';
  } else {
    weightDiffText = '0.0 kg (Maintained)';
    weightType = 'neutral';
  }

  const beforeFat = Number(transformation.before.bodyFat) || 0;
  const afterFat = Number(transformation.after.bodyFat) || 0;
  const fatDiff = Number((afterFat - beforeFat).toFixed(1));
  const bodyFatDiffText = beforeFat > 0 && afterFat > 0
    ? `${beforeFat}% → ${afterFat}% (${fatDiff > 0 ? '+' : ''}${fatDiff}%)`
    : 'Tracked';

  // Duration in days
  let durationDays = transformation.durationDays || 90;
  if (transformation.before.date && transformation.after.date) {
    const d1 = new Date(transformation.before.date);
    const d2 = new Date(transformation.after.date);
    const diffTime = Math.abs(d2 - d1);
    const calculatedDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (calculatedDays > 0) durationDays = calculatedDays;
  }

  return {
    weightDiff,
    weightDiffText,
    weightType,
    beforeWeight,
    afterWeight,
    beforeFat,
    afterFat,
    fatDiff,
    bodyFatDiffText,
    durationDays,
    durationText: `${durationDays} Days Transformation`
  };
};

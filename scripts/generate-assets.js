const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, 'assets');
if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });

// AXIS Icon SVG — electric blue orb with concentric rings on dark background
const iconSVG = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="bgGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#0d1117"/>
      <stop offset="100%" stop-color="#000000"/>
    </radialGradient>
    <radialGradient id="orbGrad" cx="40%" cy="35%" r="55%">
      <stop offset="0%" stop-color="#66f0ff"/>
      <stop offset="30%" stop-color="#00d9ff"/>
      <stop offset="70%" stop-color="#0099cc"/>
      <stop offset="100%" stop-color="#006688"/>
    </radialGradient>
    <radialGradient id="glowGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#00d9ff" stop-opacity="0.3"/>
      <stop offset="60%" stop-color="#00d9ff" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#00d9ff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="innerGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#00d9ff" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="#00d9ff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#00d9ff" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="#006688" stop-opacity="0.1"/>
    </linearGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="8" result="coloredBlur"/>
      <feMerge>
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <filter id="bigGlow">
      <feGaussianBlur stdDeviation="20" result="coloredBlur"/>
      <feMerge>
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="1024" height="1024" fill="url(#bgGrad)" rx="180"/>

  <!-- Outer glow -->
  <circle cx="512" cy="480" r="280" fill="url(#glowGrad)"/>

  <!-- Orbital rings -->
  <ellipse cx="512" cy="480" rx="200" ry="200" fill="none" stroke="url(#ringGrad)" stroke-width="1.5" opacity="0.3"/>
  <ellipse cx="512" cy="480" rx="250" ry="250" fill="none" stroke="url(#ringGrad)" stroke-width="1" opacity="0.15"/>
  <ellipse cx="512" cy="480" rx="160" ry="160" fill="none" stroke="url(#ringGrad)" stroke-width="2" opacity="0.2"/>

  <!-- Main orb glow -->
  <circle cx="512" cy="480" r="130" fill="url(#innerGlow)" filter="url(#bigGlow)"/>

  <!-- Main orb -->
  <circle cx="512" cy="480" r="110" fill="url(#orbGrad)" filter="url(#glow)"/>

  <!-- Highlight -->
  <ellipse cx="480" cy="445" rx="35" ry="25" fill="rgba(255,255,255,0.25)"/>

  <!-- Specular dot -->
  <circle cx="468" cy="435" r="8" fill="rgba(255,255,255,0.5)"/>

  <!-- AXIS text -->
  <text x="512" y="720" text-anchor="middle" font-family="Arial, sans-serif" font-size="68" font-weight="800" letter-spacing="18" fill="#ffffff" opacity="0.9">AXIS</text>
  <text x="512" y="770" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="400" letter-spacing="6" fill="#00d9ff" opacity="0.5">ALWAYS WATCHING</text>
</svg>
`;

// Adaptive icon (just the orb, no text, on transparent bg)
const adaptiveIconSVG = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="orbGrad" cx="40%" cy="35%" r="55%">
      <stop offset="0%" stop-color="#66f0ff"/>
      <stop offset="30%" stop-color="#00d9ff"/>
      <stop offset="70%" stop-color="#0099cc"/>
      <stop offset="100%" stop-color="#006688"/>
    </radialGradient>
    <radialGradient id="glowGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#00d9ff" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#00d9ff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="innerGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#00d9ff" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="#00d9ff" stop-opacity="0"/>
    </radialGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="8" result="coloredBlur"/>
      <feMerge>
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <filter id="bigGlow">
      <feGaussianBlur stdDeviation="20" result="coloredBlur"/>
      <feMerge>
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <circle cx="512" cy="512" r="350" fill="url(#glowGrad)"/>
  <circle cx="512" cy="512" r="150" fill="url(#innerGlow)" filter="url(#bigGlow)"/>
  <circle cx="512" cy="512" r="120" fill="url(#orbGrad)" filter="url(#glow)"/>
  <ellipse cx="478" cy="475" rx="40" ry="30" fill="rgba(255,255,255,0.25)"/>
  <circle cx="465" cy="462" r="10" fill="rgba(255,255,255,0.5)"/>
</svg>
`;

// Splash icon (orb centered)
const splashSVG = `
<svg width="200" height="200" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="orbGrad" cx="40%" cy="35%" r="55%">
      <stop offset="0%" stop-color="#66f0ff"/>
      <stop offset="30%" stop-color="#00d9ff"/>
      <stop offset="70%" stop-color="#0099cc"/>
      <stop offset="100%" stop-color="#006688"/>
    </radialGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
      <feMerge>
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  <circle cx="100" cy="100" r="50" fill="url(#orbGrad)" filter="url(#glow)"/>
  <ellipse cx="90" cy="88" rx="15" ry="10" fill="rgba(255,255,255,0.3)"/>
  <circle cx="86" cy="84" r="4" fill="rgba(255,255,255,0.5)"/>
</svg>
`;

// Favicon
const faviconSVG = `
<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="orbGrad" cx="40%" cy="35%" r="55%">
      <stop offset="0%" stop-color="#66f0ff"/>
      <stop offset="50%" stop-color="#00d9ff"/>
      <stop offset="100%" stop-color="#0099cc"/>
    </radialGradient>
  </defs>
  <circle cx="32" cy="32" r="28" fill="url(#orbGrad)"/>
  <ellipse cx="27" cy="27" rx="8" ry="6" fill="rgba(255,255,255,0.3)"/>
</svg>
`;

// Notification icon (simple monochrome)
const notificationSVG = `
<svg width="96" height="96" viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
  <circle cx="48" cy="48" r="36" fill="#00d9ff"/>
  <ellipse cx="42" cy="42" rx="12" ry="8" fill="rgba(255,255,255,0.3)"/>
</svg>
`;

async function generateAssets() {
  console.log('Generating AXIS assets...\n');

  const assets = [
    { name: 'icon.png', svg: iconSVG, width: 1024, height: 1024 },
    { name: 'adaptive-icon.png', svg: adaptiveIconSVG, width: 1024, height: 1024 },
    { name: 'splash-icon.png', svg: splashSVG, width: 200, height: 200 },
    { name: 'favicon.png', svg: faviconSVG, width: 64, height: 64 },
    { name: 'notification-icon.png', svg: notificationSVG, width: 96, height: 96 },
  ];

  for (const asset of assets) {
    const outputPath = path.join(assetsDir, asset.name);
    await sharp(Buffer.from(asset.svg))
      .resize(asset.width, asset.height)
      .png()
      .toFile(outputPath);
    console.log(`  ✓ ${asset.name} (${asset.width}x${asset.height})`);
  }

  console.log('\nAll assets generated!');
}

generateAssets().catch(console.error);

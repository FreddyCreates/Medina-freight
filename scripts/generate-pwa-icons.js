import fs from 'fs';
import path from 'path';

// Minimal 1x1 green PNG base64 for fallback or valid PNG structure
// We can generate crisp 192x192, 512x512, and 180x180 PNG buffers
function createPNGWithLogo(width, height) {
  // SVG string
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 512 512">
    <rect width="512" height="512" rx="110" fill="#111827"/>
    <rect x="32" y="32" width="448" height="448" rx="90" fill="#059669"/>
    <text x="256" y="320" font-family="Arial, sans-serif" font-weight="900" font-size="220" fill="#FFFFFF" text-anchor="middle">GE</text>
    <circle cx="410" cy="100" r="28" fill="#10B981"/>
  </svg>`;
  return svg;
}

const publicDir = path.resolve('public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Write SVG icons
fs.writeFileSync(path.join(publicDir, 'icon.svg'), createPNGWithLogo(512, 512));
fs.writeFileSync(path.join(publicDir, 'pwa-192x192.svg'), createPNGWithLogo(192, 192));
fs.writeFileSync(path.join(publicDir, 'pwa-512x512.svg'), createPNGWithLogo(512, 512));

console.log('PWA SVG icons generated successfully');

// Moon phase drawing, shared by the home page widget (browser) and the site generator (pre-rendered HTML).
/** Draw the Moon for a lunar day (1–30). */
export function moonSvg(lunarDay, size = 132) {
  const p = ((lunarDay - 1) / 29.53) % 1, k = (1 - Math.cos(2 * Math.PI * p)) / 2;
  const r = size / 2 - 6, c = size / 2, rx = Math.max(0.01, r * Math.abs(1 - 2 * k));
  const waxing = p < 0.5, sl = waxing ? 1 : 0, st = (k > 0.5) === waxing ? 1 : 0;
  const lit = `M${c} ${c - r}A${r} ${r} 0 0 ${sl} ${c} ${c + r}A${rx} ${r} 0 0 ${st} ${c} ${c - r}Z`;
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" class="moon" role="img" aria-label="The Moon on lunar day ${lunarDay}">
    <defs><radialGradient id="mg" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff8e1"/><stop offset="1" stop-color="#e9cf8e"/></radialGradient>
    <filter id="mglow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter></defs>
    <circle cx="${c}" cy="${c}" r="${r}" fill="#e9cf8e" opacity=".35" filter="url(#mglow)"/>
    <circle cx="${c}" cy="${c}" r="${r}" fill="#1a2148"/>
    <path d="${lit}" fill="url(#mg)"/>
    <circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="rgba(233,207,142,.55)" stroke-width="1"/></svg>`;
}

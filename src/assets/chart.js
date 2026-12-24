// 고도표의 뼈대. 빌드할 때는 Node가, 화면에서는 브라우저가 같은 함수를 쓴다.
import { BANDS, AXIS, axisPos } from './diagnose.js';

export const W = 360, H = 310, L = 6, R = 354, T = 24, B = 300;
export const X0 = L + 78, X1 = R - 22; // 왼쪽은 띠 이름 자리로 비워 둔다
export const y = (mbps) => B - axisPos(mbps) * (B - T);
const f = (n) => Math.round(n * 10) / 10;

export function plate() {
  const bands = BANDS.map((b) => {
    const top = y(Math.min(b.to, AXIS.max)), bottom = y(Math.max(b.from, AXIS.min));
    return `<rect class="band-${b.id}" x="${L}" y="${f(top)}" width="${R - L}" height="${f(bottom - top)}"/>` +
      `<text class="band-name${b.id === 'water' ? ' w' : ''}" x="${L + 10}" y="${f((top + bottom) / 2 + 4)}">${b.name}</text>`;
  }).join('');
  const lines = [5, 25, 100, 500].map((v) => `<path class="contour" d="M${L} ${f(y(v))}H${R}"/><text class="contour-n" x="${R - 8}" y="${f(y(v) + 4)}" text-anchor="end">${v}</text>`).join('');
  return `<svg id="profile" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="profile-t"><title id="profile-t">걸어간 길의 속도 고도표. 세로는 메가비피에스, 아래에서 위로 물 아래, 낮은 들, 중턱, 능선, 봉우리.</title>` +
    `<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" stroke="#85501f" stroke-width="1.6"/></pattern></defs>` +
    `<rect x="${L}" y="${L}" width="${R - L}" height="${T - L + 1}" class="band-peak"/>${bands}${lines}<g id="p-cliff"></g><g id="p-ref"></g><polyline id="p-trail" class="trail" points=""/><g id="p-ticks"></g><g id="p-pegs"></g>` +
    `<text id="p-hint" class="hint" x="${(X0 + X1) / 2}" y="${f(y(52))}" text-anchor="middle">공유기 옆에서 시작해 느린 방까지</text></svg>`;
}

// 모든 페이지가 쓰는 틀. 머리띠, 꼬리, 미리보기 태그.
export const SITE = (process.env.SITE_URL || 'https://and354212-prog.github.io/wifi-detector').replace(/\/$/, '');
export const REPO = process.env.REPO_URL || 'https://github.com/and354212-prog/wifi-detector';
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const enc = (s) => encodeURIComponent(s);
export const NAME = '와이파이 탐지기';

export const ICON = {
  sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="M7.5 11 12 15.5 16.5 11"/><path d="M5 19.5h14"/></svg>',
};

export function layout({ path = '', title, description, og = 'og/home.png', current = '', body, model, scripts = '', base = null }) {
  const depth = path ? path.split('/').filter(Boolean).length : 0;
  const root = base || (depth ? '../'.repeat(depth) : './');
  const url = `${SITE}/${path}`;
  const full = path ? `${title} · ${NAME}` : title;
  const nav = [['c/products-electronics-networking/', 'AI 추천', 'ai'], ['found/', '찾은 것', 'found'], ['how/', '재는 법', 'how']];
  const notice = !model
    ? 'GenRank.com 자료를 아직 받지 못했습니다. 측정 도구는 그대로 쓸 수 있습니다.'
    : model.sample ? '견본 자료로 만든 화면입니다. 순위와 질문은 GenRank.com 공개 페이지에서 옮겼고, 답변 문장과 AI별 횟수는 화면 시험용으로 지은 것입니다.' : '';
  return `<!doctype html>
<html lang="ko" data-root="${root}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${NAME}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${SITE}/${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1f4d3a">
<link rel="icon" href="${root}assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${root}assets/icon-180.png">
<link rel="preload" href="${root}assets/fonts/display.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/app.css">
</head>
<body>
<a class="skip" href="#main">본문으로 건너뛰기</a>
<header><div class="bar"><div class="wrap">
<a class="brand" href="${root}">${NAME}</a>
<nav aria-label="주요 메뉴">${nav.map(([href, label, id]) => `<a href="${root}${href}"${current === id ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
</div></div>
${notice ? `<div class="notice"><div class="wrap">${notice}</div></div>` : ''}</header>
<main id="main">
${body}
</main>
<footer><div class="wrap">
<p>${model ? `AI 추천 자료의 출처는 <a href="https://www.genrank.com/ko-kr" rel="noopener">GenRank.com</a>입니다. ${model.week} 주 측정, 방법론 ${esc(model.methodology || '')}. AI가 많이 부른 순서이고 품질이나 판매 순위가 아닙니다.` : 'AI 추천 자료의 출처는 <a href="https://www.genrank.com/ko-kr" rel="noopener">GenRank.com</a>입니다.'}</p>
<p>속도는 Cloudflare의 공개 측정 지점에서 내려받는 시간을 잰 간이값입니다. <a href="${root}how/">재는 법과 한계</a> · <a href="${root}demo/">시연 영상</a></p>
<p>GenRank.com 개발·영상 공모전 2027 개발 트랙 출품작. <a href="${REPO}" rel="noopener">코드 저장소</a></p>
</div></footer>
${scripts}
</body>
</html>
`;
}

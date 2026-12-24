// GenRank.com API v2 를 흉내 내는 시험용 서버. sample/data 를 API 모양 그대로 돌려준다.
// 쓰는 법: node tests/mock-api.mjs 8791  그리고 GENRANK_API_BASE=http://127.0.0.1:8791/api/v2 로 수집을 돌린다.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const S = join(dirname(fileURLToPath(import.meta.url)), '..', 'sample', 'data');
const port = Number(process.argv[2] || 8791);
const log = { calls: 0, noAuth: 0, noLang: 0, limited: 0, paths: {} };
const send = (res, status, body, headers = {}) => { res.writeHead(status, { 'content-type': 'application/json', ...headers }); res.end(JSON.stringify(body)); };

createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/__log') return send(res, 200, log);
  log.calls += 1;
  if (!/^Bearer \S+/.test(req.headers.authorization || '')) { log.noAuth += 1; return send(res, 401, { code: 'UNAUTHORIZED', error: 'no key' }); }
  if (u.searchParams.get('language') !== 'ko') log.noLang += 1;
  const p = u.pathname.replace(/^\/api\/v2/, '');
  const kind = p.split('/')[1] + (p.split('/')[3] ? '/' + p.split('/')[3] : '');
  log.paths[kind] = (log.paths[kind] || 0) + 1;
  // 다섯 번째 호출은 한 번 속도 제한으로 돌려보낸다
  if (log.calls === 5 && !log.limited) { log.limited += 1; return send(res, 429, { code: 'RATE_LIMITED', error: 'slow down', retry_after_seconds: 1 }); }
  try {
    if (p === '/runs') return send(res, 200, { runs: [{ week_start: '2026-12-27', status: 'running' }, { week_start: '2026-12-20', status: 'completed' }, { week_start: '2026-12-13', status: 'completed' }, { week_start: '2026-12-06', status: 'completed' }] });
    let m = p.match(/^\/categories\/([^/]+)\/(rankings|matrix|questions|citations)$/);
    if (m) return send(res, 200, JSON.parse(await readFile(join(S, m[2], `${m[1]}.json`), 'utf8')));
    m = p.match(/^\/questions\/([^/]+)\/results$/);
    if (m) {
      const f = join(S, 'answers', decodeURIComponent(m[1]), `${u.searchParams.get('week')}.json`);
      try { return send(res, 200, JSON.parse(await readFile(f, 'utf8'))); }
      catch { return send(res, 404, { code: 'WEEK_NOT_MEASURED', error: 'not measured' }); }
    }
    send(res, 404, { code: 'NOT_FOUND', error: p });
  } catch (e) { send(res, 500, { code: 'MOCK', error: e.message }); }
}).listen(port, '127.0.0.1', () => console.log(`mock ${port}`));

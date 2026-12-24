"""배포된 와이파이 탐지기를 휴대폰 폭으로 실제로 써 보며 화면을 찍는다.
방을 옮기는 것은 브라우저의 연결 속도를 바꿔 흉내 낸다. 영상에도 그렇게 적는다."""
import asyncio, base64, json, os, sys, time, pathlib
from playwright.async_api import async_playwright
BASE = sys.argv[1].rstrip('/') + '/'; OUT = pathlib.Path(sys.argv[2]); (OUT / 'frames').mkdir(parents=True, exist_ok=True)
VW, VH, DPR = 405, 638, 1080 / 405
RIPPLE = """
(() => { const css = document.createElement('style'); css.textContent = '@keyframes tapring{from{transform:translate(-50%,-50%) scale(.35);opacity:.95}to{transform:translate(-50%,-50%) scale(1.25);opacity:0}}.tapring{position:fixed;z-index:99999;width:64px;height:64px;border-radius:50%;border:5px solid #c22d1a;background:rgba(194,45,26,.16);pointer-events:none;animation:tapring .55s ease-out forwards}';
  const add = () => document.head ? document.head.appendChild(css) : setTimeout(add, 20); add();
  addEventListener('pointerdown', (e) => { const d = document.createElement('div'); d.className = 'tapring'; d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 700); }, true);
  window.__ticks = []; const st = window.setTimeout;
  // 눈금이 찍히는 실제 시각을 받아 적는다. 화면의 똑딱 소리와 같은 박자다.
  window.setTimeout = function (fn, ms, ...rest) { if (typeof fn === 'function' && fn.name === 'onTick') window.__ticks.push(performance.timeOrigin + performance.now() + (ms || 0)); return st.call(window, fn, ms, ...rest); }; })();
"""
async def main():
    marks, frames, ticks = [], [], []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required", "--force-device-scale-factor=2.6667"], proxy={"server": os.environ["HTTPS_PROXY"], "bypass": "127.0.0.1,localhost"})
        ctx = await b.new_context(viewport={"width": VW, "height": VH}, device_scale_factor=DPR, is_mobile=True, has_touch=True, locale="ko-KR")
        await ctx.add_init_script(RIPPLE)
        page = await ctx.new_page(); errs = []
        page.on("pageerror", lambda x: errs.append(str(x)[:200]))
        cdp = await ctx.new_cdp_session(page); await cdp.send("Network.enable")
        async def on_frame(ev):
            fn = OUT / 'frames' / f"f{len(frames):05d}.jpg"; fn.write_bytes(base64.b64decode(ev['data'])); frames.append((ev['metadata']['timestamp'], fn.name))
            try: await cdp.send('Page.screencastFrameAck', {'sessionId': ev['sessionId']})
            except Exception: pass
        cdp.on('Page.screencastFrame', lambda ev: asyncio.ensure_future(on_frame(ev)))
        async def cast():
            try: await cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 92, 'everyNthFrame': 1, 'maxWidth': 1080, 'maxHeight': 1701})
            except Exception: pass  # 이미 찍는 중이면 그대로 둔다
        async def speed(mbps, lat): await cdp.send("Network.emulateNetworkConditions", {"offline": False, "latency": lat, "downloadThroughput": mbps * 1e6 / 8, "uploadThroughput": 20e6 / 8})
        def mark(name): marks.append((name, time.time()))
        async def grab_ticks():
            try: ticks.extend(await page.evaluate("window.__ticks || []"))
            except Exception: pass
        async def glide(sel, pad=64, ms=1400):
            await page.evaluate("""([s, pad, ms]) => new Promise((ok) => { const el = document.querySelector(s); const to = Math.max(0, el.getBoundingClientRect().top + scrollY - pad), from = scrollY, t0 = performance.now();
              const step = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; scrollTo(0, from + (to - from) * e); k < 1 ? requestAnimationFrame(step) : ok(); }; requestAnimationFrame(step); })""", [sel, pad, ms])

        # 1 찾은 것: 훅
        await page.goto(BASE + 'found/', wait_until="networkidle"); await cast(); await page.wait_for_timeout(400)
        h1 = await page.inner_text('h1'); mark('hook'); await page.wait_for_timeout(2600)
        await glide('table', 70, 1200); await page.wait_for_timeout(1500)
        # 2 첫 화면
        await speed(480, 8)
        await page.goto(BASE, wait_until="networkidle"); await cast(); await page.wait_for_timeout(300); mark('home'); await page.wait_for_timeout(3600)
        # 3 재기 시작, 공유기 옆
        mark('start'); await page.locator('#go').tap(); await page.wait_for_timeout(900)
        await glide('#readout', 8, 700); await page.wait_for_timeout(5200)
        await page.locator('.room[data-name="공유기 옆"]').tap(); await page.wait_for_selector('.room[data-name="공유기 옆"] .v', timeout=20000); await page.wait_for_timeout(1600)
        # 4 거실
        mark('living'); await speed(215, 14); await page.wait_for_timeout(6200)
        await page.locator('.room[data-name="거실"]').tap(); await page.wait_for_selector('.room[data-name="거실"] .v', timeout=20000); await page.wait_for_timeout(1500)
        # 5 작은방
        mark('small'); await speed(9, 35); await page.wait_for_timeout(7600)
        await page.locator('.room[data-name="작은방"]').tap(); await page.wait_for_selector('.room[data-name="작은방"] .v', timeout=30000); await page.wait_for_timeout(1900)
        rooms = await page.evaluate("[...document.querySelectorAll('.room .v')].map(v => v.parentElement.dataset.name + ' ' + v.textContent)")
        # 6 판정
        mark('verdict'); await page.locator('#stop').tap(); await page.wait_for_selector('#vhead', state='visible'); await grab_ticks(); await speed(480, 8); await page.evaluate("scrollTo({top: 0, behavior: 'smooth'})"); await page.wait_for_timeout(4300)
        verdict = await page.inner_text('#v-title')
        # 7 고도표의 빗금
        mark('chart'); await glide('.plate', 70, 1300); await page.wait_for_timeout(3400)
        mark('plan'); await page.locator('.seg label', has_text='500메가').tap(); await page.wait_for_timeout(3000)
        # 8 AI가 부른 것 가운데 남는 것
        mark('picks'); await glide('#v-steps .picks', 150, 1500); await page.wait_for_timeout(2600)
        n_picks = await page.locator('#v-steps .picks li').count()
        await page.evaluate("""() => new Promise((ok) => { const from = scrollY, to = from + 330, t0 = performance.now(); const step = (t) => { const k = Math.min(1, (t - t0) / 2600); scrollTo(0, from + (to - from) * k); k < 1 ? requestAnimationFrame(step) : ok(); }; requestAnimationFrame(step); })""")
        await page.wait_for_timeout(1800)
        src_seen = await page.evaluate("[...document.querySelectorAll('#v-steps *')].some(e => e.children.length === 0 && /출처 GenRank\\.com/.test(e.textContent) && e.getBoundingClientRect().top > 0 && e.getBoundingClientRect().bottom < innerHeight)")
        # 9 마무리: 첫 화면으로
        await page.goto(BASE, wait_until="networkidle"); await cast(); await page.wait_for_timeout(300); mark('end'); await page.wait_for_timeout(4200); mark('stop')
        await cdp.send('Page.stopScreencast'); await page.wait_for_timeout(300)
        await b.close()
    json.dump({"h1": h1, "verdict": verdict, "rooms": rooms, "picks": n_picks, "src_seen": src_seen, "errors": errs, "marks": marks, "frames": frames, "ticks": ticks}, open(OUT / 'take.json', 'w'), ensure_ascii=False)
    print(json.dumps({"h1": h1, "verdict": verdict, "rooms": rooms, "picks": n_picks, "출처 보임": src_seen, "오류": errs, "프레임": len(frames), "눈금": len(ticks), "길이": round(marks[-1][1] - marks[0][1], 1)}, ensure_ascii=False, indent=1))
asyncio.run(main())

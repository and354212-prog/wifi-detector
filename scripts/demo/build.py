"""찍은 프레임에 자막 띠를 얹어 장면별 파일로 만들고, 이어 붙인 뒤 똑딱 소리를 넣는다."""
import json, os, re, subprocess, sys, bisect, pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont
D = pathlib.Path('/home/claude/demo'); F = '/home/claude/wifi-detector/fonts-src/'
T = json.load(open(D / 'take.json')); marks = dict(T['marks']); t0 = marks['hook']
frames = [(ts - t0, fn) for ts, fn in T['frames']]; times = [f[0] for f in frames]
# 다른 페이지로 넘어간 장면은 새 페이지가 뜬 프레임에서 자막도 함께 바꾼다
for k in ('home', 'end'):
    before = [t for t in times if t < marks[k] - t0]
    if before and (marks[k] - t0) - before[-1] < 2.0: marks[k] = before[-1] + t0
W, H, BAND = 1080, 1920, 220
tot, n = re.search(r'(\d+)편 가운데 (\d+)편', T['h1']).groups()
SITE = 'and354212-prog.github.io/wifi-detector'
NOTE = '출처: GenRank.com  ·  연결 속도를 바꿔 가며 찍은 시연입니다'
SCENES = [
  ('hook', 'home', f'AI 답 {tot}편 가운데 재 보라는 말은 {n}편뿐이었습니다', '출처: GenRank.com  ·  답 원문을 이 사이트가 직접 세었습니다'),
  ('home', 'start', '그래서 사기 전에 그 방에서 먼저 잽니다', NOTE),
  ('start', 'living', '공유기 옆에서 재기 시작', NOTE),
  ('living', 'small', '거실까지 걸어가며 잽니다', NOTE),
  ('small', 'verdict', '작은방에서 속도가 뚝 떨어집니다', NOTE),
  ('verdict', 'chart', '판정은 한 문장입니다', NOTE),
  ('chart', 'plan', '가장 가파르게 떨어진 곳에 빗금이 쳐집니다', NOTE),
  ('plan', 'picks', '요금제를 고르면 그 속도에 선이 그어집니다', NOTE),
  ('picks', 'end', 'AI가 부른 것 가운데 이 집을 고치는 종류만 남습니다', '출처: GenRank.com  ·  AI가 많이 부른 순서이지 품질 순위가 아닙니다'),
  ('end', 'stop', '공유기를 사기 전에 먼저 재 보세요', f'{SITE}  ·  출처: GenRank.com'),
]
def band(text, small, path):
    im = Image.new('RGB', (W, BAND), '#15251c'); d = ImageDraw.Draw(im)
    big = ImageFont.truetype(F + 'NanumMyeongjo-ExtraBold.ttf', 58); sm = ImageFont.truetype(F + 'NanumGothic-Bold.ttf', 27)
    words, lines, cur = text.split(' '), [], ''
    for w in words:
        if d.textlength((cur + ' ' + w).strip(), font=big) <= W - 96: cur = (cur + ' ' + w).strip()
        else: lines.append(cur); cur = w
    lines.append(cur)
    if len(lines) == 2 and len(lines[1].split(' ')) == 1 and len(lines[0].split(' ')) > 2:  # 외톨이 낱말을 피한다
        a = lines[0].split(' '); lines = [' '.join(a[:-1]), a[-1] + ' ' + lines[1]]
    lh = 72; y = (BAND - 52 - lh * len(lines)) // 2 + 4
    for ln in lines: d.text(((W - d.textlength(ln, font=big)) / 2, y), ln, font=big, fill='#ffffff'); y += lh
    d.text(((W - d.textlength(small, font=sm)) / 2, BAND - 50), small, font=sm, fill='#f1d697')
    d.line([(0, BAND - 1), (W, BAND - 1)], fill='#85501f', width=2); im.save(path); return len(lines)
def frame_at(t): return frames[max(0, bisect.bisect_right(times, t) - 1)][1]
def comp(t, text, small, out):
    band(text, small, D / 'b.png'); im = Image.new('RGB', (W, H), '#15251c'); im.paste(Image.open(D / 'b.png'), (0, 0)); im.paste(Image.open(D / 'frames' / frame_at(t)).convert('RGB'), (0, BAND)); im.save(out, quality=90)
if sys.argv[1] == 'preview':
    picks = [(1.6, 0), (marks['start'] - t0 + 0.45, 2), (marks['living'] - t0 - 0.6, 2), (marks['verdict'] - t0 - 0.8, 4), (marks['verdict'] - t0 + 3, 5), (marks['plan'] - t0 - 0.4, 6), (marks['picks'] - t0 - 0.4, 7), (marks['end'] - t0 - 2.2, 8)]
    for i, (t, s) in enumerate(picks): comp(t, SCENES[s][2], SCENES[s][3], D / f'pv{i}.jpg')
    sheet = Image.new('RGB', (4 * 540 + 36, 2 * 960 + 12), '#666')
    for i in range(8): sheet.paste(Image.open(D / f'pv{i}.jpg').resize((540, 960)), ((i % 4) * 552, (i // 4) * 972))
    sheet.save(D / 'preview_sheet.jpg', quality=88); print('preview ok', [round(t, 1) for t, _ in picks])
    # 화면이 비는 프레임이 있는지: 파일 크기가 아주 작은 것
    small = [(round(t, 2), fn, os.path.getsize(D / 'frames' / fn)) for t, fn in frames if os.path.getsize(D / 'frames' / fn) < 30000]; print('작은 프레임', len(small), small[:12])

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0: print(r.stderr[-1500:]); raise SystemExit(1)
if sys.argv[1] == 'render':
    out = D / 'out'; out.mkdir(exist_ok=True); parts = []
    for i, (a, b, text, small) in enumerate(SCENES):
        ta, tb = marks[a] - t0, marks[b] - t0; band(text, small, out / f'band{i}.png')
        seq = [(ta, frame_at(ta))] + [(t, fn) for t, fn in frames if ta < t < tb]
        lines = ["ffconcat version 1.0"]
        for (t, fn), nxt in zip(seq, seq[1:] + [(tb, None)]):
            lines += [f"file '{D}/frames/{fn}'", f"duration {max(0.001, nxt[0] - t):.4f}"]
        lines.append(f"file '{D}/frames/{seq[-1][1]}'"); (out / f'list{i}.txt').write_text('\n'.join(lines) + '\n')
        tmp, fin = out / f'scene{i}.tmp.mp4', out / f'scene{i}.mp4'
        run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', str(out / f'list{i}.txt'), '-i', str(out / f'band{i}.png'),
             '-filter_complex', f'[0:v]fps=30,scale=1080:1700:flags=lanczos,setsar=1,pad={W}:{H}:0:{BAND}:color=0x15251c[v];[v][1:v]overlay=0:0,format=yuv420p',
             '-t', f'{tb - ta:.3f}', '-r', '30', '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-an', str(tmp)])
        os.replace(tmp, fin); parts.append(fin); print('scene', i, a, round(tb - ta, 2), 's', len(seq), 'frames')
    (out / 'parts.txt').write_text(''.join(f"file '{p}'\n" for p in parts))
    run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', str(out / 'parts.txt'), '-c', 'copy', str(out / 'video.tmp.mp4')]); os.replace(out / 'video.tmp.mp4', out / 'video.mp4')
    # 똑딱 소리: 화면의 소리와 같은 파형을 눈금이 찍힌 시각에 얹는다. 1750Hz 네모파, 22ms.
    sr = 48000; total = marks['stop'] - t0; au = np.zeros(int(sr * (total + 0.5)), dtype=np.float32)
    n = int(sr * 0.03); tt = np.arange(n) / sr
    env = np.where(tt < 0.002, 0.0001 * (0.22 / 0.0001) ** (tt / 0.002), 0.22 * (0.0001 / 0.22) ** ((tt - 0.002) / 0.020)); env[tt > 0.022] = 0
    click = (np.sign(np.sin(2 * np.pi * 1750 * tt)) * env * 0.9).astype(np.float32)
    ticks = sorted(x / 1000 - t0 for x in T['ticks']); last = -1
    for tk in ticks:
        if tk - last < 0.012 or tk < 0 or tk > total: continue
        last = tk; k = int(tk * sr); au[k:k + n] += click[:len(au[k:k + n])]
    au = np.clip(au, -1, 1); pcm = (au * 32767).astype('<i2'); st = np.stack([pcm, pcm], axis=1)
    import wave
    with wave.open(str(out / 'ticks.wav'), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(st.tobytes())
    final = D / 'wifi-detector-demo.mp4'
    run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(out / 'video.mp4'), '-i', str(out / 'ticks.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', str(D / 'final.tmp.mp4')]); os.replace(D / 'final.tmp.mp4', final)
    print('done', final, round(os.path.getsize(final) / 1e6, 1), 'MB', 'ticks', len(ticks))

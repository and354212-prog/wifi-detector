"""제목 글꼴과 숫자 글꼴을 화면에 실제로 쓰는 글자만 남겨 woff2로 만든다.
사용법: python3 scripts/fonts.py <제목 글자 파일> <출력 폴더>
나눔명조는 SIL OFL의 예약 글꼴 이름 조항이 있어, 줄인 글꼴은 이름을 바꿔 싣는다."""
import sys, pathlib
from fontTools import subset

ROOT = pathlib.Path(__file__).resolve().parent.parent / "fonts-src"

def make(src, out, text, family):
    o = subset.Options()
    o.flavor = "woff2"; o.layout_features = ["kern", "liga", "tnum", "lnum"]; o.name_IDs = [1, 2, 4, 6]
    o.notdef_outline = True; o.desubroutinize = True; o.hinting = False
    font = subset.load_font(str(ROOT / src), o)
    s = subset.Subsetter(o); s.populate(text=text); s.subset(font)
    for rec in font["name"].names:
        if rec.nameID in (1, 4): rec.string = family
        if rec.nameID == 6: rec.string = family.replace(" ", "")
    subset.save_font(font, str(out), o)
    return out.stat().st_size

if __name__ == "__main__":
    text = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
    out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    a = make("NanumMyeongjo-ExtraBold.ttf", out / "display.woff2", text, "Sanmaek Subset")
    b = make("BarlowCondensed-SemiBold.ttf", out / "num.woff2", "0123456789.,:/-% MbpsGK", "Pyogo Subset")
    print(f"display.woff2 {a} bytes, {len(set(text))} glyphs; num.woff2 {b} bytes")

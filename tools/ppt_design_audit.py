"""PPT 디자인 자동 점검 (python-pptx 서브모듈 사용)
사용법: python3 -I audit.py <pptx> [<pptx> ...]
점검 항목: 글자 넘침, 최소 글자 크기, 색 대비(WCAG), 화면 밖 요소, 사진 해상도, 글꼴 통일, 슬라이드당 글자 수
"""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'opensource', 'python-pptx', 'src'))
from pptx import Presentation
from pptx.util import Emu
from PIL import ImageFont
from collections import Counter

FONT_R = '/usr/share/fonts/truetype/nanum/NanumBarunGothic.ttf'
FONT_B = '/usr/share/fonts/truetype/nanum/NanumBarunGothicBold.ttf'
NS = {'a': 'http://schemas.openxmlformats.org/drawingml/2006/main'}
EMU_IN = 914400
_fonts = {}


def font(size, bold):
    k = (round(size * 4), bold)
    if k not in _fonts:
        _fonts[k] = ImageFont.truetype(FONT_B if bold else FONT_R, max(1, int(size * 4)))  # 1pt = 4px 해상도로 측정
    return _fonts[k]


def rgb(hexs):
    return tuple(int(hexs[i:i + 2], 16) / 255 for i in (0, 2, 4))


def lum(c):
    f = lambda v: v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = map(f, c)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)


def blend(fg, bg, alpha):
    return tuple(f * alpha + b * (1 - alpha) for f, b in zip(fg, bg))


def solid_fill(sp):
    """도형의 단색 채우기 (색, 불투명도). 없으면 None"""
    el = sp._element.find('.//p:spPr/a:solidFill/a:srgbClr', {**NS, 'p': 'http://schemas.openxmlformats.org/presentationml/2006/main'})
    if el is None:
        return None
    a = el.find('a:alpha', NS)
    alpha = int(a.get('val')) / 100000 if a is not None else 1.0
    return rgb(el.get('val')), alpha


def bbox(sp):
    return (sp.left / EMU_IN, sp.top / EMU_IN, (sp.left + sp.width) / EMU_IN, (sp.top + sp.height) / EMU_IN)


def inside(pt, b):
    return b[0] <= pt[0] <= b[2] and b[1] <= pt[1] <= b[3]


def wrap_height(tf, width_in):
    """문단별로 줄바꿈을 흉내 내 필요한 높이(인치)를 계산"""
    total = 0
    W = width_in * 72 * 4
    for para in tf.paragraphs:
        runs = [(r.text, r.font.size.pt if r.font.size else 18, bool(r.font.bold)) for r in para.runs]
        if not runs:
            total += 12 / 72 * 1.2
            continue
        sp_el = para._p.find('a:pPr/a:lnSpc/a:spcPct', NS)
        mult = int(sp_el.get('val')) / 100000 if sp_el is not None else 1.0
        maxsize = max(s for _, s, _ in runs)
        lines, x = 1, 0
        for text, size, bold in runs:
            f = font(size, bold)
            for ch in text:
                w = f.getlength(ch)
                if x + w > W and ch != ' ':
                    lines += 1
                    x = w
                else:
                    x += w
        total += lines * maxsize * 1.2 * mult / 72
    return total


def audit(path):
    prs = Presentation(path)
    SW, SH = prs.slide_width / EMU_IN, prs.slide_height / EMU_IN
    issues, fonts_used, stats = [], Counter(), []
    for i, slide in enumerate(prs.slides, 1):
        bg = slide.background.fill
        try:
            slide_bg = rgb(str(bg.fore_color.rgb))
        except Exception:
            slide_bg = (1, 1, 1)
        shapes = list(slide.shapes)
        chars, min_body = 0, 99
        for z, sp in enumerate(shapes):
            b = bbox(sp)
            # 1) 화면 밖 (장식 원은 일부러 걸친 것이므로 텍스트·사진만 검사)
            if (sp.has_text_frame and sp.text_frame.text.strip()) or sp.shape_type == 13:
                if b[0] < -0.01 or b[1] < -0.01 or b[2] > SW + 0.01 or b[3] > SH + 0.01:
                    issues.append((i, '화면 밖', f'{sp.name} {tuple(round(v, 2) for v in b)}'))
            # 2) 사진 해상도 (표시 크기 기준 150dpi 이상 권장)
            if sp.shape_type == 13:
                px_w, px_h = sp.image.size
                cl, cr = sp.crop_left, sp.crop_right
                vis_px = px_w * (1 - cl - cr)
                dpi = vis_px / (sp.width / EMU_IN)
                if dpi < 150:
                    issues.append((i, '사진 해상도', f'{sp.name} {dpi:.0f}dpi (150 미만)'))
            if not (sp.has_text_frame and sp.text_frame.text.strip()):
                continue
            tf = sp.text_frame
            text = tf.text.strip()
            chars += len(text)
            # 3) 글자 넘침
            need = wrap_height(tf, b[2] - b[0])
            have = b[3] - b[1]
            if need > have * 1.05 + 0.02:
                issues.append((i, '글자 넘침', f'"{text[:22]}…" 필요 {need:.2f}in > 상자 {have:.2f}in'))
            # 4) 글자 크기 / 글꼴 / 대비
            center = ((b[0] + b[2]) / 2, (b[1] + b[3]) / 2)
            back = slide_bg
            for under in shapes[: z + 1]:  # 자기 자신 포함, 아래쪽부터 겹쳐 칠하기
                if under.shape_type == 13 and inside(center, bbox(under)):
                    back = None  # 사진 위 글자는 대비 계산 생략
                    continue
                f = solid_fill(under)
                if f and inside(center, bbox(under)) and back is not None:
                    back = blend(f[0], back, f[1])
            for para in tf.paragraphs:
                for r in para.runs:
                    if len(r.text.strip()) <= 1 and not r.text.strip().isalnum():  # ●, ›, “ 같은 장식 기호 제외
                        continue
                    size = r.font.size.pt if r.font.size else 18
                    fonts_used[r.font.name] += 1
                    if len(r.text.strip()) > 1:
                        min_body = min(min_body, size)
                    if size < 11 and len(r.text.strip()) > 1:
                        issues.append((i, '작은 글씨', f'{size}pt "{r.text.strip()[:20]}"'))
                    if back is not None and r.font.color and r.font.color.type is not None:
                        c = contrast(rgb(str(r.font.color.rgb)), back)
                        need_c = 3.0 if (size >= 18 or (size >= 14 and r.font.bold)) else 4.5
                        if c < need_c:
                            issues.append((i, '색 대비 부족', f'{c:.2f}:1 < {need_c} ({size}pt "{r.text.strip()[:16]}")'))
        stats.append((i, chars, min_body))
    return issues, fonts_used, stats


for path in sys.argv[1:]:
    issues, fonts_used, stats = audit(path)
    print('=' * 70)
    print(path.split('/')[-1])
    print('글꼴:', dict(fonts_used))
    print('슬라이드별 글자 수/최소 글자 크기:', ' '.join(f'{i}:{c}자/{m:g}pt' for i, c, m in stats))
    cnt = Counter(k for _, k, _ in issues)
    print('문제 요약:', dict(cnt) if cnt else '없음')
    for i, k, msg in issues:
        print(f'  [슬라이드 {i:2d}] {k}: {msg}')

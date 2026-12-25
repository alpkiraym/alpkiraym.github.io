#!/usr/bin/env python3
"""Giray Akademi ortak teması (25 Aralık 2026): gündüz (krem–yeşil–altın) ve gece (koyu yeşil–altın).
Gece görünümü telefon/bilgisayar gece modundayken kendiliğinden gelir.

  python3 araclar/tema_uygula.py <depo klasörü> [...]

Her depoda görünüm dosyasını (kaynak/sablon.html, kaynak/app.html ya da index.html) bulur; <head> sonuna
  <!-- ===== TEMA ===== --> … <!-- ===== /TEMA ===== -->
parçasını koyar (varsa yeniler). Parça üç kısımdan oluşur:
  1) ortak renkler ve kurallar (araclar/tema.css)
  2) o sayfada doğrudan yazılmış renklerin gece karşılığı (bu betik kendisi çıkarır)
  3) varsa o derse özel satırlar (araclar/tema_ozel/<depo>.css)
Yeni derste: betiği çalıştır, sonra kaynak/derle.py ile derle. Gereken paket: pip install tinycss2
"""
import re, sys, colorsys
from pathlib import Path
import tinycss2

BURA = Path(__file__).resolve().parent
BAS, SON = '<!-- ===== TEMA · Giray Akademi (araclar/tema_uygula.py yazar, elle düzeltilmez) ===== -->', '<!-- ===== /TEMA ===== -->'
RENK = re.compile(r'#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)')
# gecede açık renge dönen değişkenler: üstlerindeki beyaz yazı koyulaşır
ACILAN = re.compile(r'var\(--(green|green-?2|accent2?|ok|bad|good|gold|red|ink|muted)\)')


def coz(c):
    c = c.strip()
    if c[0] == '#':
        h = c[1:]
        if len(h) in (3, 4): h = ''.join(x * 2 for x in h)
        v = [int(h[i:i + 2], 16) / 255 for i in range(0, len(h), 2)]
        return (*v[:3], v[3] if len(v) > 3 else 1)
    v = [float(x) for x in re.findall(r'[\d.]+', c)]
    return v[0] / 255, v[1] / 255, v[2] / 255, v[3] if len(v) > 3 else 1


def yaz(h, l, s, a=1):
    r, g, b = [round(x * 255) for x in colorsys.hls_to_rgb(h, l, s)]
    return f'rgba({r},{g},{b},{a:g})' if a < 1 else f'#{r:02x}{g:02x}{b:02x}'


def cevir(ozellik, c, zemin):
    r, g, b, a = coz(c)
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    if ozellik.startswith('background'):
        if l < .72 or a < .3: return c
        if max(r, g, b) - min(r, g, b) < .12: return f'rgba(15,28,23,{a:g})' if a < 1 else '#1b2e26' if l > .97 else '#24382f'   # beyaz ve krem tonları
        return yaz(h, .17, min(s, .32), a)
    if ozellik == 'color':
        if l < .56:
            z = [colorsys.rgb_to_hls(*coz(x)[:3])[1] for x in RENK.findall(zemin)]
            if z and .45 < z[0] < .72: return c   # altın düğme gibi, gecede de aynı kalan zemin
            return '#efe9da' if s < .2 else yaz(h, .79, min(s, .6), a)
        return '#10211a' if l > .85 and ACILAN.search(zemin) else c
    if ozellik.startswith('border') or ozellik.startswith('outline'):
        if l > .6: return yaz(h, .29, min(s, .28), a)
        return yaz(h, .55, min(s, .35), a) if l < .4 else c
    return c


def geceye(kurallar):
    cik = []
    for k in kurallar:
        if k.type == 'at-rule' and k.lower_at_keyword == 'media' and k.content is not None:
            kosul = tinycss2.serialize(k.prelude).strip()
            if 'print' in kosul or 'prefers-color' in kosul: continue
            ic = geceye(tinycss2.parse_rule_list(k.content, skip_comments=True, skip_whitespace=True))
            if ic: cik.append(f'@media {kosul}{{{"".join(ic)}}}')
        elif k.type == 'qualified-rule':
            sec = re.sub(r'\s+', ' ', re.sub(r'/\*.*?\*/', '', tinycss2.serialize(k.prelude), flags=re.S)).strip()
            if ':root' in sec: continue
            B = [d for d in tinycss2.parse_declaration_list(k.content, skip_comments=True, skip_whitespace=True) if d.type == 'declaration']
            zemin = ' '.join(tinycss2.serialize(d.value) for d in B if d.lower_name.startswith('background'))
            y = []
            for d in B:
                v = tinycss2.serialize(d.value).strip()
                if d.lower_name.startswith('--') or not RENK.search(v) or 'url(' in v: continue
                n = RENK.sub(lambda m: cevir(d.lower_name, m[0], zemin), v)
                if n != v: y.append(f'{d.lower_name}:{n}{"!important" if d.important else ""}')
            if y: cik.append(f'{sec}{{{";".join(y)}}}')
    return cik


def dosya(depo):
    for a in ('kaynak/sablon.html', 'kaynak/app.html', 'index.html'):
        if (depo / a).exists(): return depo / a


def uygula(depo):
    p = dosya(depo); s = p.read_text(encoding='utf-8')
    s = re.sub(re.escape(BAS) + r'.*?' + re.escape(SON) + r'\n?', '', s, flags=re.S)
    kendi = re.sub(r'<!-- =+ ALT ÇUBUK.*?/ALT ÇUBUK =+ -->', '', s, flags=re.S)
    kendi = re.sub(r'<script\b.*?</script>', '', kendi, flags=re.S)
    STIL = lambda t: '\n'.join(re.findall(r'<style[^>]*>(.*?)</style>', t, re.S))
    cevir_ = lambda t: ''.join(geceye(tinycss2.parse_stylesheet(t, skip_comments=True, skip_whitespace=True)))
    i = kendi.index('</head>')
    G = cevir_(STIL(kendi[:i]))
    # gövdede gelen stiller (Bildir penceresi vb.) temadan sonra okunur; gece karşılıkları "html" ile güçlendirilir
    ekler = kendi[i:] + ''.join((depo / e).read_text(encoding='utf-8') for e in ('kaynak/bildir.html', 'kaynak/simulasyon.html') if (depo / e).exists())
    E = cevir_(STIL(re.sub(r'<script\b.*?</script>', '', ekler, flags=re.S)))
    G += re.sub(r'(?<=[{}])([^{}@]+)\{', lambda m: ','.join('html ' + x.strip() for x in m[1].split(',')) + '{', '}' + E)[1:]
    ortak = (BURA / 'tema.css').read_text(encoding='utf-8').strip()
    oz = BURA / 'tema_ozel' / (depo.name + '.css')
    oz = oz.read_text(encoding='utf-8').strip() if oz.exists() else ''
    if oz.startswith('/* TEK'): G = ortak = ''
    blok = f'{BAS}\n<style>\n@media (prefers-color-scheme:dark){{\n{G}\n}}\n{ortak}\n{oz}\n</style>\n{SON}\n'
    i = s.index('</head>'); s = s[:i] + blok + s[i:]
    p.write_text(s, encoding='utf-8')
    print(f'{depo.name}: {p.relative_to(depo)} · gece kuralı {G.count("{")} · parça {len(blok) / 1000:.1f} KB')


if __name__ == '__main__':
    if len(sys.argv) < 2: print(__doc__)
    for d in sys.argv[1:]: uygula(Path(d).resolve())

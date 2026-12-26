"""Weekly copy of the Google Scholar "Cited by" box into publications.html.
Scholar has no API and may block the request; then the page keeps its last numbers.
Usage: python scripts/scholar.py [saved_scholar_page.html]"""
import re, sys, datetime, pathlib, urllib.request

URL = 'https://scholar.google.com/citations?user=qZ5db8kAAAAJ&hl=en'
PAGE = pathlib.Path(__file__).resolve().parent.parent / 'publications.html'

def fetch():
    if len(sys.argv) > 1:
        return pathlib.Path(sys.argv[1]).read_text(encoding='utf-8', errors='replace')
    req = urllib.request.Request(URL, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36', 'Accept-Language': 'en'})
    return urllib.request.urlopen(req, timeout=30).read().decode('utf-8', 'replace')

def block(html, today):
    cells = [int(x) for x in re.findall(r'class="gsc_rsb_std">(\d+)<', html)]
    since = re.findall(r'class="gsc_rsb_sth"[^>]*>(Since \d{4})<', html)
    years = [int(x) for x in re.findall(r'class="gsc_g_t"[^>]*>(\d{4})<', html)]
    bars = re.findall(r'<a[^>]*class="gsc_g_a"[^>]*style="[^"]*z-index:(\d+)[^"]*"[^>]*><span class="gsc_g_al">(\d+)</span>', html)
    if len(cells) != 6 or not since or not years:
        raise ValueError('Scholar page not recognised')
    # a year with no citations has no bar; Scholar's z-index counts back from the last year
    per = {years[-int(z)]: int(n) for z, n in bars}
    top = max(per.values(), default=1)
    rows = ''.join(f'<tr><th scope="row">{n}</th><td>{cells[2*i]}</td><td>{cells[2*i+1]}</td></tr>' for i, n in enumerate(['Citations', 'h-index', 'i10-index']))
    vals = [per.get(y, 0) for y in years]
    n, base, tall, slot = len(years), 200, 150, 540 / len(years)
    pts = [(round(10 + slot * (i + .5), 1), round(base - v / top * tall, 1)) for i, v in enumerate(vals)]
    # each bar a small 3D block (front, side, top); the latest year in amber with a pulsing dot
    def block(i, x, y, v, yr):
        w, dx, dy, last = slot * .5, 9, 7, i == n - 1
        l, r = x - w / 2, x + w / 2
        return (f'<g class="bar{" now" if last else ""}" style="transition-delay:{i * 90}ms">'
                f'<polygon class="side" points="{r:.1f},{y} {r + dx:.1f},{y - dy} {r + dx:.1f},{base - dy} {r:.1f},{base}"/>'
                f'<polygon class="top" points="{l:.1f},{y} {l + dx:.1f},{y - dy} {r + dx:.1f},{y - dy} {r:.1f},{y}"/>'
                f'<rect x="{l:.1f}" y="{y}" width="{w:.1f}" height="{base - y:.1f}"/></g>'
                f'<text x="{x + dx / 2:.1f}" y="{y - dy - 10}" class="n{" now" if last else ""}">{v}</text><text x="{x}" y="228">{yr}</text>')
    bars = ''.join(block(i, x, y, v, yr) for i, ((x, y), v, yr) in enumerate(zip(pts, vals, years)))
    line = ' '.join(f'{x},{y}' for x, y in pts)
    dots = ''.join(f'<circle cx="{x}" cy="{y}" r="4.5"{' class="now"' if i == n - 1 else ''}/>' for i, (x, y) in enumerate(pts))
    label = 'Citations per year: ' + ', '.join(f'{yr} {v}' for yr, v in zip(years, vals))
    return (f'<!-- scholar:start -->\n      <table><tr><td></td><th scope="col">All</th><th scope="col">{since[0]}</th></tr>{rows}</table>\n'
            f'      <svg class="cites" viewBox="0 0 560 240" role="img" aria-label="{label}">{bars}<polyline points="{line}" pathLength="1"/>{dots}</svg>\n'
            f'      <p class="source">From <a href="{URL.replace("&", "&amp;")}" target="_blank" rel="noopener">Google Scholar</a>, {today.day} {today:%B %Y}.</p>\n      <!-- scholar:end -->')

def main():
    try:
        new = block(fetch(), datetime.date.today())
    except Exception as e:
        print('Scholar not read, page unchanged:', e)
        return
    page = PAGE.read_text(encoding='utf-8')
    out, n = re.subn(r'<!-- scholar:start -->.*?<!-- scholar:end -->', lambda m: new, page, flags=re.S)
    assert n == 1, 'markers missing in publications.html'
    # only the date changed: leave the page alone so there is no weekly commit for nothing
    strip = lambda s: re.sub(r'Google Scholar</a>, [^<]*', '', s)
    if strip(out) != strip(page):
        PAGE.write_text(out, encoding='utf-8', newline='')
        print('updated')
    else:
        print('no change')

if __name__ == '__main__':
    main()

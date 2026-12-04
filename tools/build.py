#!/usr/bin/env python3
"""Build index.html from content/*.md (the Instructable text) and tools/template.html.

Run from the repository root:  python3 tools/build.py
Directives (one per line) inside the Markdown:
  @img PATH | caption          image for the step's gallery
  @file PATH_OR_URL | label    download chip
  @video URL | title           video chip
  @tinkercad URL | title       "open in Tinkercad" chip
  @more DOC.md | label         link to the longer write-up on GitHub
  @math TEXT                   formula box
  @results v=label; v=label    result tiles
  @table h|h|h ... @end        simple table (Markdown inside cells)
  @calc led|transistor|555, @chart astable|pot|mono, @gates, @clocksim,
  @clockwave, @chips, @pinout, @partno, @levels  interactive widgets
"""
import glob, html, os, re
import markdown

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GH = 'https://github.com/MeshanNawod/8-bit-computer/blob/main/'

GROUPS = [
    ('start', 'Getting started', 'The series, my files and the supplies', ['intro', 'supplies']),
    ('basics', 'Know your components', 'Steps 1–12', [f'step-{i}' for i in range(1, 13)]),
    ('gates', 'Parts 1–2: Switch and logic gates', 'Steps 13–19', [f'step-{i}' for i in range(13, 20)]),
    ('clock', 'Part 3: The clock', 'Steps 20–31', [f'step-{i}' for i in range(20, 32)]),
    ('ics', 'Integrated circuits and datasheets', 'Steps 32–35', [f'step-{i}' for i in range(32, 36)]),
    ('lab', 'Interactive lab', 'Circuit symbols, gates, potentiometers', ['lab-key', 'lab-gates', 'lab-pots']),
    ('course', 'Step by step to a processor', 'Following Dr. Erunika Dayaratna’s Computer Architecture lectures', ['c-path', 'roadmap', 'c-nand', 'c-kmap', 'c-time', 'c-latches', 'c-adders', 'c-sub', 'c-mux', 'c-decoder', 'c-compare', 'c-registers', 'c-alu', 'c-proc8', 'c-ram', 'c-proc32', 'c-eater']),
    ('guide', 'Build guide from the lecture notes', 'From one transistor to a processor: theory, then ICs, then transistors', ['b-start', 'b-switch', 'b-gates', 'b-kmap', 'b-latch', 'b-flipflop', 'b-counters', 'b-adder', 'b-4bit', 'b-registers', 'b-mux', 'b-alu', 'b-shifter', 'b-proc8', 'b-ram', 'b-proc32']),
]

md = markdown.Markdown(extensions=['sane_lists'])


def render_md(text):
    lines = []
    for ln in text.split('\n'):
        m = re.match(r'^( +)(- |\d+\. )', ln)
        if m:  # python-markdown needs 4-space nesting
            depth = (len(m.group(1)) + 1) // 3 if len(m.group(1)) == 3 else len(m.group(1)) // 2
            ln = '    ' * depth + ln.lstrip()
        ln = ln.replace('- [ ] ', '- <span class="tick">☐</span> ')
        lines.append(ln)
    md.reset()
    out = md.convert('\n'.join(lines))
    out = re.sub(r'<p><strong>([^<]*(?:<(?!/strong>)[^<]*)*)</strong></p>', r'<p class="sub"><strong>\1</strong></p>', out)
    return out.replace('<a href="http', '<a target="_blank" rel="noopener" href="http')


def chip(kind, url, label):
    icons = {'file': '⤓', 'video': '▶', 'tinkercad': '⚡', 'more': '📄'}
    if kind == 'file' and not url.startswith('http'):
        href = url
    elif kind == 'more':
        href = GH + url
    else:
        href = url
    ext = '' if (kind == 'file' and not url.startswith('http')) else ' target="_blank" rel="noopener"'
    cls = {'tinkercad': 'chip tk', 'video': 'chip yt', 'file': 'chip dl', 'more': 'chip more'}[kind]
    pre = {'tinkercad': 'Open in Tinkercad: ', 'video': '', 'file': '', 'more': ''}[kind]
    return f'<a class="{cls}" href="{html.escape(href)}"{ext}><i>{icons[kind]}</i>{html.escape(pre + label)}</a>'


def widget(name, arg=''):
    if name == 'calc':
        return f'<div class="widget" data-w="calc-{arg}"></div>'
    if name == 'chart':
        ids = {'astable': ('chartAstable', 'Capacitor and output voltage over time', 'The capacitor (blue) charges to ⅔ Vcc and discharges to ⅓ Vcc. Each turn flips the output (orange). Hover to read values.'),
               'pot': ('chartPot', 'Clock speed vs knob position', 'Frequency on a log scale. Most of the speed range sits in the first few percent of the knob\'s travel.'),
               'mono': ('chartMono', 'One bouncy button press', 'The button (aqua) bounces several times, but the output (orange) gives one clean 110 ms pulse. It ends when the capacitor (blue) reaches ⅔ Vcc.')}[arg]
        return f'<figure class="widget chart"><figcaption><span class="wtag">Interactive chart</span><b>{ids[1]}</b>{ids[2]}</figcaption><div id="{ids[0]}"></div></figure>'
    return f'<div class="widget" data-w="{name}"></div>'


def parse_block(body):
    """Return (gallery_images, html) for a step body."""
    imgs, parts, buf, chips = [], [], [], []
    lines = body.split('\n')
    i = 0

    def flush():
        if chips:
            parts.append('<div class="chips">' + ''.join(chips) + '</div>')
            chips.clear()
        t = '\n'.join(buf).strip()
        if t:
            parts.append(render_md(t))
        buf.clear()

    while i < len(lines):
        ln = lines[i]
        m = re.match(r'^@([\w-]+)\s*(.*)$', ln)
        if not m:
            if chips and ln.strip():
                flush()
            buf.append(ln)
            i += 1
            continue
        name, arg = m.group(1), m.group(2).strip()
        if name == 'fig':
            flush()
            p, cap = [s.strip() for s in arg.split('|', 1)]
            parts.append(f'<figure class="fig"><button type="button" class="zoom" aria-label="Enlarge: {html.escape(cap)}"><img src="{p}" alt="{html.escape(cap)}" loading="lazy"></button><figcaption>{html.escape(cap)}</figcaption></figure>')
            i += 1
            continue
        if name == 'img':
            p, cap = [s.strip() for s in arg.split('|', 1)]
            imgs.append((p, cap))
        elif name in ('file', 'video', 'tinkercad', 'more'):
            if not chips:
                t = '\n'.join(buf).strip()
                if t:
                    parts.append(render_md(t))
                buf.clear()
            u, lab = [s.strip() for s in arg.split('|', 1)]
            chips.append(chip(name, u, lab))
        else:
            flush()
            if name == 'math':
                parts.append('<div class="formula">' + render_md(arg)[3:-4] + '</div>')
            elif name == 'results':
                tiles = ''.join(f'<div><b>{html.escape(v)}</b><span>{html.escape(l)}</span></div>' for v, l in (x.split('=', 1) for x in arg.split(';')))
                parts.append(f'<div class="results">{tiles}</div>')
            elif name == 'table':
                head = arg.split('|')
                rows = []
                i += 1
                while lines[i].strip() != '@end':
                    rows.append(lines[i].split('|'))
                    i += 1
                cell = lambda c: render_md(c.strip())[3:-4]
                t = '<div class="tablewrap"><table><thead><tr>' + ''.join(f'<th>{cell(h)}</th>' for h in head) + '</tr></thead><tbody>'
                t += ''.join('<tr>' + ''.join(f'<td>{cell(c)}</td>' for c in r) + '</tr>' for r in rows) + '</tbody></table></div>'
                parts.append(t)
            else:
                parts.append(widget(name, arg))
        i += 1
    flush()
    return imgs, '\n'.join(parts)


def gallery(imgs, sid):
    if not imgs:
        return ''
    out = []
    for k, (p, cap) in enumerate(imgs):
        cls = 'g-main' if k == 0 else 'g-thumb'
        out.append(f'<figure class="{cls}"><button type="button" class="zoom" aria-label="Enlarge: {html.escape(cap)}"><img src="{p}" alt="{html.escape(cap)}" loading="lazy"></button><figcaption>{html.escape(cap)}</figcaption></figure>')
    n = len(imgs)
    return f'<div class="gallery n{min(n, 4)}">' + ''.join(out) + '</div>'


def main():
    text = ''.join(open(f, encoding='utf-8').read() + '\n' for f in sorted(glob.glob(os.path.join(ROOT, 'content', '*.md'))))
    chunks = re.split(r'^## ', text, flags=re.M)[1:]
    steps = {}
    for ch in chunks:
        head, body = ch.split('\n', 1)
        m = re.match(r'(.*?)\s*\{#([\w-]+)\}$', head.strip())
        title, sid = m.group(1), m.group(2)
        imgs, body_html = parse_block(body)
        steps[sid] = (title, imgs, body_html)

    toc, main_html = [], []
    for gid, gtitle, gsub, ids in GROUPS:
        items = []
        sec = [f'<section class="group" id="g-{gid}"><header class="ghead"><span class="gnum">{gsub}</span><h2>{gtitle}</h2></header>']
        for sid in ids:
            title, imgs, body = steps[sid]
            num = sid.split('-')[1] if sid.startswith('step-') else ''
            short = re.sub(r'^Step \d+: ', '', title)
            items.append(f'<li><a href="#{sid}">{"<span>" + num + "</span>" if num else "<span>•</span>"}{html.escape(short)}</a></li>')
            badge = f'<span class="snum">Step {num}</span>' if num else ''
            sec.append(f'<article class="step" id="{sid}">{badge}<h3><a href="#{sid}">{html.escape(short)}</a></h3>{gallery(imgs, sid)}<div class="prose">{body}</div></article>')
        sec.append('</section>')
        main_html.append('\n'.join(sec))
        toc.append(f'<li class="tg"><a href="#g-{gid}">{gtitle}</a><ol>{"".join(items)}</ol></li>')

    tpl = open(os.path.join(ROOT, 'tools', 'template.html'), encoding='utf-8').read()
    out = tpl.replace('<!--TOC-->', '\n'.join(toc)).replace('<!--GUIDE-->', '\n'.join(main_html))
    open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(out)
    print('index.html:', len(out), 'bytes,', len(steps), 'sections')


if __name__ == '__main__':
    main()

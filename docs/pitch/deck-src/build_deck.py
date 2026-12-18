"""Build the competition deck from scratch: docs/pitch/files/Su-Tech.pptx and Su-Tech.pdf.

Steps: download photos (photos.json) -> tint them -> render icons -> pptxgenjs -> animations -> PDF.
Needs: `npm install` in this folder, Python with Pillow, the fonts Manrope and Inter installed,
and Microsoft PowerPoint on Windows for the PDF (skip it with --no-pdf).
Usage: python build_deck.py [--no-pdf] [--preview]
"""
import os
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, 'build')
FILES = os.path.normpath(os.path.join(HERE, '..', 'files'))
PPTX = os.path.join(FILES, 'Su-Tech.pptx')
PDF = os.path.join(FILES, 'Su-Tech.pdf')


def run(cmd, **kw):
    print('>', ' '.join(cmd))
    subprocess.run(cmd, check=True, **kw)


def powerpoint(script: str) -> None:
    run(['powershell', '-NoProfile', '-NonInteractive', '-Command', script])


def main() -> None:
    os.makedirs(os.path.join(BUILD, 'm'), exist_ok=True)
    run([sys.executable, os.path.join(HERE, 'fetch_photos.py'), os.path.join(BUILD, 'src')])
    run([sys.executable, os.path.join(HERE, 'build_all.py'), os.path.join(BUILD, 'src'), os.path.join(BUILD, 'm')], cwd=HERE)
    for f in os.listdir(os.path.join(HERE, 'own')):            # logo, bot screenshots, QR code: the author's own
        shutil.copy(os.path.join(HERE, 'own', f), os.path.join(BUILD, 'm', f))
    node_env = dict(os.environ, NODE_PATH=os.path.join(HERE, 'node_modules'))
    run(['node', os.path.join(HERE, 'assets6.js')], cwd=BUILD, env=node_env)
    run(['node', os.path.join(HERE, 'deck7.js')], cwd=BUILD, env=dict(node_env, OUT='static.pptx'))
    run([sys.executable, os.path.join(HERE, 'animate.py'), os.path.join(BUILD, 'static.pptx'), PPTX])
    if '--no-pdf' not in sys.argv:
        # ppSaveAsPDF = 32; hidden slides (reviews, limitations) are left out of the PDF on purpose
        powerpoint(f"$a = New-Object -ComObject PowerPoint.Application; $p = $a.Presentations.Open('{PPTX}', -1, 0, 0); "
                   f"$p.SaveAs('{PDF}', 32); $p.Close(); $a.Quit()")
    if '--preview' in sys.argv:
        out = os.path.join(BUILD, 'preview')
        os.makedirs(out, exist_ok=True)
        powerpoint(f"$a = New-Object -ComObject PowerPoint.Application; $p = $a.Presentations.Open('{PPTX}', -1, 0, 0); "
                   f"for ($i = 1; $i -le $p.Slides.Count; $i++) {{ $p.Slides.Item($i).Export((Join-Path '{out}' ('slide-{{0:D2}}.png' -f $i)), 'PNG', 1600, 900) }}; "
                   f"$p.Close(); $a.Quit()")
    print('done:', PPTX)


if __name__ == '__main__':
    main()

"""Download the slide photos listed in photos.json from Wikimedia Commons.

Each entry names the Commons file, its author and licence; the licence is checked against
Commons before the file is saved, so a changed licence stops the build.
Usage: python fetch_photos.py <out-dir>      (writes <out-dir>/<name>.jpg, about 2400 px wide)
"""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
UA = {'User-Agent': 'SuTechDeckBuild/1.0 (school project presentation build)'}


def get(url: str) -> bytes:
    for attempt in range(5):
        time.sleep(2 + 8 * attempt)   # Commons answers 429 to fast clients
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code != 429:
                raise
    raise RuntimeError(f'Commons keeps refusing {url}')


def main(out: str) -> None:
    os.makedirs(out, exist_ok=True)
    photos = json.load(open(os.path.join(HERE, 'photos.json'), encoding='utf-8'))
    for p in photos:
        dst = os.path.join(out, p['name'] + '.jpg')
        if os.path.exists(dst):
            print('have', p['name'])
            continue
        q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'titles': p['file'], 'prop': 'imageinfo',
                                    'iiprop': 'url|extmetadata', 'iiurlwidth': 2400})
        page = next(iter(json.loads(get('https://commons.wikimedia.org/w/api.php?' + q))['query']['pages'].values()))
        info = page['imageinfo'][0]
        lic = info['extmetadata']['LicenseShortName']['value']
        if re.sub(r'\s+', ' ', lic).strip() != p['license']:
            raise SystemExit(f"{p['name']}: licence on Commons is '{lic}', photos.json says '{p['license']}'")
        data = get(info.get('thumburl') or info['url'])
        if data[:2] != b'\xff\xd8':
            raise SystemExit(f"{p['name']}: not a JPEG")
        open(dst, 'wb').write(data)
        print('got ', p['name'], len(data) // 1024, 'KB', p['license'], p['author'])


if __name__ == '__main__':
    main(sys.argv[1])

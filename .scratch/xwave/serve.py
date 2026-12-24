#!/usr/bin/env python3
"""生肖/山海经候选选择页静态服务 + POST /save 接收挑选结果。
用法: python3 serve.py [port]   根目录 /tmp/icon-ref，结果写 .scratch/xwave/picks.json"""
import http.server
import json
import os
import sys

ROOT = '/tmp/icon-ref'
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'picks.json')
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8901


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def do_POST(self):
        path, _, query = self.path.partition('?')
        if path != '/save':
            self.send_error(404)
            return
        out = OUT
        for kv in query.split('&'):
            if kv.startswith('out='):
                name = kv[4:]
                if name.replace('-', '').replace('_', '').isalnum():
                    out = os.path.join(HERE, name + '.json')
        n = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(n)
        data = json.loads(body)
        data['_saved_at'] = __import__('datetime').datetime.now().isoformat()
        with open(out, 'w') as f:
            json.dump(data, f, ensure_ascii=False, indent=1)
        print(f'SAVED {len(data.get("picks", {}))} picks -> {out}', flush=True)
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(b'{"ok":true}')

    def log_message(self, *a):
        pass


http.server.ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()

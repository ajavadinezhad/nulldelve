#!/usr/bin/env python3
"""Local playtest server: serves the game with the Google sign-in gate skipped.

Development only. The game files on disk are never changed; this server rewrites
two responses in memory, so GitHub Pages and the Android build keep the real gate.
Cloud saves and sync are unavailable in this mode; progress stays in the browser.

Usage: python3 tools/local-play.py [port]   then open http://127.0.0.1:<port>/
"""
import http.server, os, re, sys
from functools import partial

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATCHES = {
    '/src/player-identity.js': [
        (r'export function operatorAccessReady\(state\)\{return ', 'export function operatorAccessReady(state){return true||'),
        (r'export function shouldShowWelcome\(state\)\{return ', 'export function shouldShowWelcome(state){return false&&'),
    ],
    '/src/main.js': [
        (r"\n(\s*)menu\.show\('welcome'\);\n(\s*)return \{ok:", r"\n\1menu.show('main');launchRequestedOperation();\n\2return {ok:"),
    ],
}

class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_GET(self):
        path = self.path.split('?', 1)[0]
        if path not in PATCHES:
            return super().do_GET()
        with open(os.path.join(ROOT, path.lstrip('/')), encoding='utf-8') as f:
            text = f.read()
        for pattern, replacement in PATCHES[path]:
            text, count = re.subn(pattern, replacement, text)
            if not count:
                self.log_message('local-play: patch for %s no longer matches; sign-in may still show', path)
        body = text.encode('utf-8')
        self.send_response(200)
        self.send_header('Content-Type', 'text/javascript; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8001
    server = http.server.ThreadingHTTPServer(('127.0.0.1', port), partial(Handler, directory=ROOT))
    print(f'NullDelve local playtest (sign-in skipped): http://127.0.0.1:{port}/')
    server.serve_forever()

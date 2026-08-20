"""
Lightweight Python HTTP Server for Sales Analytics Dashboard
Run with: python serve.py
"""

import http.server
import socketserver
import os
import sys

PORT = 3000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)
    
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        super().end_headers()

def run():
    # Set standard output encoding to utf-8 if possible
    if sys.stdout.encoding != 'utf-8':
        try:
            sys.stdout.reconfigure(encoding='utf-8')
        except Exception:
            pass

    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        print("=" * 60)
        print(f"  Sales Analytics Dashboard running at http://localhost:{PORT}")
        print(f"  Serving from: {DIRECTORY}")
        print("  Press Ctrl+C to stop server")
        print("=" * 60)
        httpd.serve_forever()

if __name__ == '__main__':
    run()

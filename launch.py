"""Open the private review on this computer."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser

# A stable loopback origin preserves service-worker storage between runs.
root = Path(__file__).resolve().parent / 'site'
with ThreadingHTTPServer(('127.0.0.1', 8765), partial(SimpleHTTPRequestHandler, directory=root)) as server:
    url = f'http://127.0.0.1:{server.server_port}/'
    print(url, flush=True)
    webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass

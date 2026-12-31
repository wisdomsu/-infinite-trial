"""Wait for the test page even if the Edge launcher hands off to another process."""
from contextlib import contextmanager
import tempfile
import subprocess
import threading
import time
from pathlib import Path
import main

@contextmanager
def test_folder():
    # Edge can briefly retain database locks after its launcher exits.
    tmp = tempfile.TemporaryDirectory()
    try:
        yield tmp.name
    finally:
        for attempt in range(30):
            try:
                tmp.cleanup()
                break
            except PermissionError:
                if attempt == 29:
                    raise
                time.sleep(.2)

class CheckHandler(main.Handler):
    def do_POST(self):
        if self.path != '/test-result':
            self.send_error(404)
            return
        self.server.result = self.rfile.read(min(2048, int(self.headers['Content-Length']))).decode()
        self.send_response(204)
        self.end_headers()
        self.server.done.set()

def run_page(server, args, expected):
    server.done = threading.Event()
    screenshot = next((Path(a.split('=',1)[1]) for a in args if a.startswith('--screenshot=')),None)
    started = time.time_ns()
    result = subprocess.run(args,capture_output=True,timeout=35)
    if not server.done.wait(15):
        raise AssertionError(('page did not finish',result.returncode,result.stderr[-300:]))
    if screenshot:
        for _ in range(100):
            if screenshot.exists() and screenshot.stat().st_mtime_ns >= started:
                break
            time.sleep(.05)
        else:
            raise AssertionError('no fresh screenshot')
    time.sleep(.35)
    assert server.result == expected, server.result

"""Rifà il poster A4 di Bokkillion (poster/Bokkillion-poster-A4.pdf) da poster/poster.html.
Uso: python3 tools/make_poster.py   (dalla cartella principale della repo, serve Google Chrome)
Il QR (poster/Bokkillion-QR.png) si rigenera solo se manca, e solo se è installato il pacchetto qrcode."""
import functools, http.server, pathlib, subprocess, threading

ROOT = pathlib.Path(__file__).resolve().parent.parent
POSTER = ROOT / "poster"
URL = "https://amendolamikel77-afk.github.io/Bokkilion/"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

qr_png = POSTER / "Bokkillion-QR.png"
if not qr_png.exists():
    import qrcode
    qrcode.make(URL, error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=24, border=4).save(qr_png)

# piccolo server locale: Chrome carica pagina, QR e caratteri come nel browser
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(POSTER))
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
threading.Thread(target=srv.serve_forever, daemon=True).start()
out = POSTER / "Bokkillion-poster-A4.pdf"
subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=8000",
                "--run-all-compositor-stages-before-draw", f"--print-to-pdf={out}",
                f"http://127.0.0.1:{srv.server_address[1]}/poster.html"], check=True, capture_output=True)
srv.shutdown()
print("ok", out)

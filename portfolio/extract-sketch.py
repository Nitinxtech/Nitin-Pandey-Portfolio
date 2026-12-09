"""Pull your pen-sketch portrait out of the ChatGPT portfolio HTML.

Usage:
  1. Save the ChatGPT page as chatgpt.html in this folder.
  2. Run:  python3 extract-sketch.py chatgpt.html
  3. It writes sketch.jpg next to index.html. The terminal page will then
     reveal that drawing with a scribbling pen.
"""
import base64
import re
import sys

src = sys.argv[1] if len(sys.argv) > 1 else "chatgpt.html"
html = open(src, encoding="utf-8", errors="ignore").read()
found = re.findall(r"data:image/jpeg;base64,([A-Za-z0-9+/=]+)", html)
if not found:
    sys.exit("No embedded JPEG found in " + src)
best = max(found, key=len)
data = base64.b64decode(best)
open("sketch.jpg", "wb").write(data)
print("Wrote sketch.jpg (%d bytes) from the largest of %d embedded images." % (len(data), len(found)))

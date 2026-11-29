"""Assemble index.html from src/."""
from pathlib import Path
s = Path(__file__).parent / "src"
t = (s / "template.html").read_text()
for tag, f in [("/*STYLE*/", "style.css"), ("/*ENGINE*/", "engine.js"), ("/*APP*/", "app.js")]:
    t = t.replace(tag, (s / f).read_text() + ("\n" + (s / "ocr.js").read_text() + "\n" + (s / "foods.js").read_text() if f == "app.js" else ""))
(Path(__file__).parent / "index.html").write_text(t)

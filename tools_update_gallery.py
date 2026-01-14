#!/usr/bin/env python3
import datetime
import re
import subprocess
from pathlib import Path
from typing import Optional

ROOT = Path(__file__).resolve().parent
IMG_DIR = ROOT / "img"
HTML_PATH = ROOT / "index.html"

SUPPORTED_EXTS = {".jpg", ".jpeg", ".png", ".dng"}
SIZE_CLASSES = ["wide", "tall", "medium", "medium", "small", "small"]


def parse_sips_creation(path: Path) -> Optional[datetime.date]:
    try:
        result = subprocess.run(
            ["sips", "-g", "creation", str(path)],
            check=False,
            capture_output=True,
            text=True,
        )
    except FileNotFoundError:
        return None

    if result.returncode != 0:
        return None

    for line in result.stdout.splitlines():
        line = line.strip()
        if line.startswith("creation:"):
            value = line.split("creation:", 1)[1].strip()
            try:
                dt = datetime.datetime.strptime(value, "%Y:%m:%d %H:%M:%S")
                return dt.date()
            except ValueError:
                return None
    return None


def file_date(path: Path) -> datetime.date:
    stat = path.stat()
    return datetime.date.fromtimestamp(stat.st_mtime)


def build_articles(files: list[Path]) -> str:
    lines: list[str] = []
    for index, path in enumerate(files):
        date = parse_sips_creation(path) or file_date(path)
        date_str = date.strftime("%Y-%m-%d")
        name = path.stem
        size_class = SIZE_CLASSES[index % len(SIZE_CLASSES)]
        lines.append(
            "      <article class=\"photo {cls}\" data-date=\"{date}\" data-location=\"\" data-event=\"\">".format(
                cls=size_class,
                date=date_str,
            )
        )
        lines.append(
            "        <img alt=\"{name}\" src=\"img/{file}\" />".format(
                name=name,
                file=path.name,
            )
        )
        lines.append("        <div class=\"caption\">{}</div>".format(name))
        lines.append("      </article>")
    return "\n".join(lines)


def main() -> None:
    if not IMG_DIR.exists():
        raise SystemExit("img directory not found")

    files = [
        path
        for path in sorted(IMG_DIR.iterdir())
        if path.suffix.lower() in SUPPORTED_EXTS
    ]
    if not files:
        raise SystemExit("no images found")

    html = HTML_PATH.read_text(encoding="utf-8")
    articles = build_articles(files)

    pattern = re.compile(
        r"(<section class=\"gallery\">)(.*?)(</section>)",
        flags=re.DOTALL,
    )
    match = pattern.search(html)
    if not match:
        raise SystemExit("gallery section not found")

    replacement = "\n".join([match.group(1), articles, "    " + match.group(3)])
    updated = pattern.sub(replacement, html, count=1)
    HTML_PATH.write_text(updated, encoding="utf-8")


if __name__ == "__main__":
    main()

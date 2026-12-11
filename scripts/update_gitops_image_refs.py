import argparse
import re
from pathlib import Path

API_IMAGE = "ghcr.io/homeserver-paas/dont-starve-mz-api"
WEB_IMAGE = "ghcr.io/homeserver-paas/dont-starve-mz-web"
TAG_PATTERN = re.compile(r"[0-9a-f]{7,40}\Z")
DIGEST_PATTERN = re.compile(r"sha256:[0-9a-f]{64}\Z")


def _update_image(lines, image_name, image_tag, digest):
    starts = [index for index, line in enumerate(lines) if line == f"  - name: {image_name}"]
    if len(starts) != 1:
        raise ValueError(f"Expected exactly one image entry for {image_name}, found {len(starts)}")

    start = starts[0]
    end = next(
        (index for index in range(start + 1, len(lines)) if lines[index].startswith("  - name: ")),
        len(lines),
    )
    block = lines[start:end]
    tag_lines = [index for index, line in enumerate(block) if line.startswith("    newTag:")]
    digest_lines = [index for index, line in enumerate(block) if line.startswith("    digest:")]

    if len(tag_lines) != 1:
        raise ValueError(f"Expected exactly one newTag for {image_name}, found {len(tag_lines)}")
    if len(digest_lines) > 1:
        raise ValueError(f"Expected at most one digest for {image_name}, found {len(digest_lines)}")

    tag_index = tag_lines[0]
    block[tag_index] = f"    newTag: {image_tag}"
    if digest_lines:
        block[digest_lines[0]] = f"    digest: {digest}"
    else:
        block.insert(tag_index + 1, f"    digest: {digest}")

    return lines[:start] + block + lines[end:]


def update_manifest_text(text, image_tag, api_digest, web_digest):
    if not TAG_PATTERN.fullmatch(image_tag):
        raise ValueError("Image tag must be a 7- to 40-character lowercase commit SHA")
    for digest in (api_digest, web_digest):
        if not DIGEST_PATTERN.fullmatch(digest):
            raise ValueError("Image digest must use sha256 followed by 64 lowercase hexadecimal characters")

    has_trailing_newline = text.endswith("\n")
    lines = text.splitlines()
    lines = _update_image(lines, API_IMAGE, image_tag, api_digest)
    lines = _update_image(lines, WEB_IMAGE, image_tag, web_digest)
    updated = "\n".join(lines)
    return updated + ("\n" if has_trailing_newline else "")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--manifest", required=True, type=Path)
    parser.add_argument("--tag", required=True)
    parser.add_argument("--api-digest", required=True)
    parser.add_argument("--web-digest", required=True)
    args = parser.parse_args()

    manifest = args.manifest
    original = manifest.read_text(encoding="utf-8")
    updated = update_manifest_text(original, args.tag, args.api_digest, args.web_digest)
    manifest.write_text(updated, encoding="utf-8")


if __name__ == "__main__":
    main()

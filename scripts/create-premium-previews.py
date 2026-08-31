#!/usr/bin/env python3
"""Create encrypted, 12-page premium book previews.

The output files contain a 12-byte AES-GCM nonce followed by ciphertext and
the authentication tag. Plain PDF previews are written only to the requested
temporary directory for visual quality assurance.
"""

from __future__ import annotations

import argparse
import base64
import os
from pathlib import Path

from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from pypdf import PdfReader, PdfWriter


BOOKS = {
    "voces-sagradas": "LIBRO DE CANTOS DR.C ENRIQUE OROZCO OK.pdf",
    "secretos-de-osun": "LIBRO DE OSUN LISTO 1.pdf",
    "256-refranes-tomo-i": "256 REFRANES DE IFA DR.C ENRIQUE OROZCO RUBIO.pdf",
    "256-refranes-tomo-ii": "NUEVO LIBRO DE REFRANES 2DO TOMO.pdf",
    "ogboni-huellas-historia": "LIBRO OGBONI LISTO OK(4).pdf",
}

PREVIEW_PAGES = 12


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-dir", type=Path, required=True)
    parser.add_argument("--plain-dir", type=Path, required=True)
    parser.add_argument("--encrypted-dir", type=Path, required=True)
    parser.add_argument(
        "--key-env",
        default="IFA_PREVIEW_KEY",
        help="Environment variable holding the base64-encoded AES-256 key",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    encoded_key = os.environ.get(args.key_env)
    if not encoded_key:
        raise SystemExit(f"Missing environment variable: {args.key_env}")

    key = base64.b64decode(encoded_key, validate=True)
    if len(key) != 32:
        raise SystemExit("The preview key must decode to exactly 32 bytes")

    args.plain_dir.mkdir(parents=True, exist_ok=True)
    args.encrypted_dir.mkdir(parents=True, exist_ok=True)
    cipher = AESGCM(key)

    for slug, source_name in BOOKS.items():
        source = args.source_dir / source_name
        reader = PdfReader(source)
        if len(reader.pages) < PREVIEW_PAGES:
            raise RuntimeError(f"{source_name} has fewer than {PREVIEW_PAGES} pages")

        writer = PdfWriter()
        for page in reader.pages[:PREVIEW_PAGES]:
            writer.add_page(page)

        plain_path = args.plain_dir / f"{slug}-primeras-12-paginas.pdf"
        with plain_path.open("wb") as output:
            writer.write(output)

        pdf_bytes = plain_path.read_bytes()
        nonce = os.urandom(12)
        encrypted = nonce + cipher.encrypt(nonce, pdf_bytes, None)
        encrypted_path = args.encrypted_dir / f"{slug}.pdf.enc"
        encrypted_path.write_bytes(encrypted)

        print(
            f"{slug}: {PREVIEW_PAGES} pages, {len(pdf_bytes)} PDF bytes, "
            f"{len(encrypted)} encrypted bytes"
        )


if __name__ == "__main__":
    main()

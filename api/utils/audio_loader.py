"""
audio_loader.py — Download and cache audio files from URLs.

Downloads audio from a remote URL (Supabase Storage, S3, etc.) to a local
temporary file. Handles browser-style request headers to avoid 403 errors
from CDN/storage providers that check the User-Agent.
"""

import os
import ssl
import tempfile
import urllib.request
import logging

logger = logging.getLogger(__name__)


def download_audio(
    audio_url: str,
    suffix: str = ".wav",
    max_bytes: int | None = None,
    timeout: int = 90,
) -> str:
    """
    Download an audio file from a URL to a secure temporary file.

    Args:
        audio_url: HTTPS URL to the audio file.
        suffix: File extension for the temporary file (e.g. ".wav", ".mp3").

    Returns:
        Path to the downloaded temporary file. Caller is responsible for
        deleting this file after use.

    Raises:
        ValueError: If the URL is missing.
        RuntimeError: If the download fails.
    """
    if not audio_url:
        raise ValueError("audio_url is required")

    # Determine suffix from URL if not provided
    if suffix == ".wav":
        for ext in [".mp3", ".flac", ".ogg", ".aac", ".m4a"]:
            if audio_url.lower().split("?")[0].endswith(ext):
                suffix = ext
                break

    logger.info(f"Downloading audio from: {audio_url[:80]}...")

    # Create a TLS context that skips hostname verification (needed for some
    # self-signed or Supabase Storage URLs in local dev environments)
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE

    request = urllib.request.Request(
        audio_url,
        headers={
            "User-Agent": (
                "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/120.0.0.0 Safari/537.36"
            )
        },
    )

    try:
        fd, tmp_path = tempfile.mkstemp(suffix=suffix)
        os.close(fd)  # Close the FD so urllib can write to the path

        with urllib.request.urlopen(request, context=ctx, timeout=timeout) as resp, \
             open(tmp_path, "wb") as out_file:
            if max_bytes:
                remaining = max_bytes
                while remaining > 0:
                    chunk = resp.read(min(65536, remaining))
                    if not chunk:
                        break
                    out_file.write(chunk)
                    remaining -= len(chunk)
            else:
                out_file.write(resp.read())

        logger.info(f"Downloaded to: {tmp_path}")
        return tmp_path

    except Exception as e:
        # Clean up the temp file if something went wrong
        if "tmp_path" in locals() and os.path.exists(tmp_path):
            os.remove(tmp_path)
        raise RuntimeError(f"Failed to download audio from {audio_url}: {e}") from e


def cleanup(path: str) -> None:
    """Remove a temporary audio file. Silently ignores missing files."""
    if path and os.path.exists(path):
        os.remove(path)
        logger.debug(f"Cleaned up: {path}")

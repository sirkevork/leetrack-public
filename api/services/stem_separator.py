"""
stem_separator.py — Stem Separation Service (Demucs v4 via Replicate + Supabase Persistence)

This service orchestrates audio stem separation:
1. Calls Replicate API (cjwbw/demucs) with the audio URL.
2. Demucs outputs temporary URLs for 4 stems: drums, bass, vocals, other.
3. Downloads stem bytes and re-uploads each stem to Supabase Storage at:
   stems/{session_id}/{stem_name}.wav in the 'audio-uploads' bucket.
4. Returns a dictionary of permanent Supabase public URLs for each stem.
"""

import os
import logging
import requests
from typing import Dict, Optional
import replicate
from supabase import create_client, Client

logger = logging.getLogger(__name__)

# Demucs v4 model on Replicate
DEMUCS_MODEL_VERSION = "cjwbw/demucs:25a173d083e314650ae7727e630ab8fdd70cc32cb2aa468f3aa84d28d0f9ed4a"

def get_supabase_client() -> Optional[Client]:
    url = os.getenv("NEXT_PUBLIC_SUPABASE_URL") or os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")
    if not url or not key:
        logger.warning("Supabase URL or Key not configured.")
        return None
    try:
        return create_client(url, key)
    except Exception as e:
        logger.error(f"Failed to create Supabase client: {e}")
        return None

def separate_stems(audio_url: str, session_id: str) -> Dict[str, str]:
    """
    Separates an audio file into 4 stems using Replicate Demucs v4 and
    persists them to Supabase Storage.

    Args:
        audio_url: Public accessible URL to the audio file.
        session_id: Unique UUID string for the coaching session.

    Returns:
        Dict mapping stem names ('drums', 'bass', 'vocals', 'other') to permanent public URLs.
    """
    api_token = os.getenv("REPLICATE_API_TOKEN") or os.getenv("REPLICA_API_TOKEN")
    if not api_token:
        logger.warning("REPLICATE_API_TOKEN is missing — stem separation skipped.")
        return {}

    logger.info(f"Starting Demucs stem separation for session {session_id} on audio: {audio_url}")
    
    # 1. Invoke Replicate Demucs
    try:
        os.environ["REPLICATE_API_TOKEN"] = api_token
        output = replicate.run(
            DEMUCS_MODEL_VERSION,
            input={
                "audio": audio_url,
                "stem": "none",
                "jobs": 0
            }
        )
        logger.info(f"Replicate Demucs completed for session {session_id}.")
    except Exception as e:
        logger.error(f"Replicate Demucs failed: {e}")
        raise RuntimeError(f"Stem separation failed: {e}")

    # Output from Replicate is a dictionary of stem names to transient URLs (or FileOutput objects)
    stems_result: Dict[str, str] = {}
    
    if isinstance(output, dict):
        for key, val in output.items():
            stems_result[str(key).lower()] = str(val)
    else:
        logger.warning(f"Unexpected output type from Replicate: {type(output)}")

    # 2. Persist stems to Supabase Storage
    supabase = get_supabase_client()
    final_stems: Dict[str, str] = {}

    for stem_name, replicate_url in stems_result.items():
        if supabase:
            try:
                logger.info(f"Downloading stem '{stem_name}' from Replicate to persist to Supabase...")
                resp = requests.get(replicate_url, timeout=90)
                if resp.status_code == 200:
                    storage_path = f"stems/{session_id}/{stem_name}.wav"
                    bucket = supabase.storage.from_("audio-uploads")
                    
                    # Upload stem to Supabase bucket
                    bucket.upload(
                        path=storage_path,
                        file=resp.content,
                        file_options={"content-type": "audio/wav", "upsert": "true"}
                    )
                    
                    public_url = bucket.get_public_url(storage_path)
                    final_stems[stem_name] = public_url
                    logger.info(f"Persisted stem '{stem_name}' to Supabase: {public_url}")
                else:
                    logger.warning(f"Failed to download stem '{stem_name}' from Replicate: HTTP {resp.status_code}")
                    final_stems[stem_name] = replicate_url
            except Exception as e:
                logger.error(f"Error persisting stem '{stem_name}' to Supabase: {e}")
                final_stems[stem_name] = replicate_url
        else:
            final_stems[stem_name] = replicate_url

    return final_stems

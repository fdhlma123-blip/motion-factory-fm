#!/usr/bin/env python3
"""Arabic TTS per line. Free, no API key.
Primary: edge-tts (online, natural voice, word boundaries).  Fallback: espeak-ng (offline, robotic).
Usage: python3 tts.py <project_dir>
Writes: <project>/voice/lines/<id>.mp3|wav and <project>/voice/raw.json
"""
import asyncio, json, os, subprocess, sys

proj = sys.argv[1]
script = json.load(open(os.path.join(proj, "script.json"), encoding="utf-8"))
out_dir = os.path.join(proj, "voice", "lines")
os.makedirs(out_dir, exist_ok=True)
voice = script.get("voice", "ar-SA-HamedNeural")
rate = script.get("rate", "+0%")
pitch = script.get("pitch", "+0Hz")


async def edge_line(text, path):
    import edge_tts
    words = []
    try:
        com = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    except TypeError:
        com = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
    with open(path, "wb") as f:
        async for ch in com.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                s = ch["offset"] / 1e7
                words.append({"w": ch["text"], "s": s, "e": s + ch["duration"] / 1e7})
    if os.path.getsize(path) < 800:
        raise RuntimeError("empty audio")
    return words


def espeak_line(text, path):
    subprocess.run(["espeak-ng", "-v", "ar", "-s", "150", "-w", path, text], check=True)
    return []


async def main():
    res = []
    for ln in script["lines"]:
        text = ln.get("speak") or ln["text"]
        mp3 = os.path.join(out_dir, ln["id"] + ".mp3")
        engine, words = "edge", []
        for attempt in range(3):
            try:
                words = await edge_line(text, mp3)
                break
            except Exception as e:  # noqa
                print(f"[tts] edge attempt {attempt+1} failed for {ln['id']}: {e}", file=sys.stderr)
                engine = None
                await asyncio.sleep(1.5)
        if engine is None:
            mp3 = os.path.join(out_dir, ln["id"] + ".wav")
            try:
                words = espeak_line(text, mp3)
                engine = "espeak"
                print(f"[tts] using espeak fallback for {ln['id']}", file=sys.stderr)
            except Exception as e:  # noqa
                print(f"[tts] espeak failed: {e}", file=sys.stderr)
                sys.exit(2)
        res.append({"id": ln["id"], "file": os.path.relpath(mp3, proj), "engine": engine, "words": words})
    json.dump({"lines": res}, open(os.path.join(proj, "voice", "raw.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)


asyncio.run(main())

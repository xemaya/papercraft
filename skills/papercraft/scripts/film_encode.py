"""Frames and stems of a papercraft film (scripts/film_server.mjs received them) -> one checked MP4.

    python scripts/film_encode.py <project folder> [--film .film] [--out out/film.mp4] [--crf 20] [--paper-gain 1.5]
                                                   [--force] [--no-check]
    python scripts/film_encode.py <project folder> check <film.mp4>      the checks alone, on any encode
    python scripts/film_encode.py <project folder> sheet [PREFIX] [--cols 4] [--width 640]
                                                         review stills (<film>/shots/PREFIX*.jpg) -> one contact sheet

Encode: <film>/frames/f00000.jpg ... (lib/paper-film.js names every frame by its place in the WHOLE film, whichever
sheet rendered it) + <film>/audio/music.wav + every paper_<sheet>.wav -> H.264 yuv420p bt709, AAC, faststart.
It refuses a film with missing frames (and says which), and never overwrites an encode unless --force.

Check (after every encode): the frame count and length against the plan, a table of acts / cuts / cards, the level
of each act (an act far below the others, or a silent one, is a broken stem), every stretch where the picture stands
still or goes black, and <film>/review/cuts.jpg: the frame before and the frame after every cut and act change, side
by side. LOOK at that sheet: a cut that changes nothing, a subject that jumps across the frame, a cut onto a flat
that has not covered the frame yet are all visible there and nowhere in the numbers.
Needs ffmpeg and ffprobe on PATH; nothing else. Exit code 1 when a check fails.
"""
import argparse
import glob
import json
import os
import re
import shutil
import subprocess
import sys


def run(cmd, capture=True):
    r = subprocess.run(cmd, stdout=subprocess.PIPE if capture else None, stderr=subprocess.STDOUT if capture else None, text=True)
    return r.returncode, (r.stdout or "")


def need(tool):
    path = shutil.which(tool)
    if not path:
        sys.exit(f"film_encode: {tool} is not on PATH (install ffmpeg)")
    return path


def load_cues(film):
    """The plan as the page wrote it: acts and duration from any sheet, cuts / cards / flats / flaps from all of them."""
    plan = {"fps": 30, "duration": None, "acts": [], "cuts": [], "cards": [], "flats": [], "flaps": [], "sheets": []}
    for p in sorted(glob.glob(os.path.join(film, "audio", "cues_*.json"))):
        with open(p, encoding="utf-8") as f:
            c = json.load(f)
        plan["fps"], plan["duration"], plan["acts"] = c.get("fps", 30), c.get("duration"), c.get("acts", [])
        plan["sheets"].append(c.get("sheet"))
        for k in ("cuts", "cards", "flats", "flaps"):
            plan[k] += c.get(k, [])
    plan["cuts"] = sorted(set(round(t, 4) for t in plan["cuts"]))
    plan["cards"].sort(key=lambda c: c["t0"])
    return plan


def frame_gaps(frames_dir):
    names = sorted(f for f in os.listdir(frames_dir) if re.fullmatch(r"f\d{5}\.jpg", f)) if os.path.isdir(frames_dir) else []
    have = {int(n[1:6]) for n in names}
    n = (max(have) + 1) if have else 0
    missing = [i for i in range(n) if i not in have]
    runs, start = [], None
    for i in missing + [None]:
        if start is None:
            start = prev = i
        elif i is not None and i == prev + 1:
            prev = i
        else:
            runs.append((start, prev))
            start = prev = i
    return n, [r for r in runs if r[0] is not None]


def encode(a):
    ffmpeg = need("ffmpeg")
    film, frames, audio = a.film, os.path.join(a.film, "frames"), os.path.join(a.film, "audio")
    plan = load_cues(film)
    fps = plan["fps"]
    n, gaps = frame_gaps(frames)
    if not n:
        sys.exit(f"film_encode: no frames in {frames} (render the film first: open the first sheet with ?render=clear)")
    want = round(plan["duration"] * fps) if plan["duration"] else n
    problems = [f"frames {s:05d}-{e:05d} are missing" for s, e in gaps]
    if n != want:
        problems.append(f"{n} frames, the plan needs {want} ({plan['duration']} s at {fps} fps): a sheet has not rendered")
    if problems:
        sys.exit("film_encode: the film is not complete:\n  " + "\n  ".join(problems))
    out = a.out
    if os.path.exists(out) and not a.force:
        sys.exit(f"film_encode: {out} exists (an earlier cut?): pass --out another name, or --force to replace it")
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    music = os.path.join(audio, "music.wav")
    stems = sorted(glob.glob(os.path.join(audio, "paper_*.wav")))
    cmd = [ffmpeg, "-y", "-loglevel", "error", "-framerate", str(fps), "-i", os.path.join(frames, "f%05d.jpg")]
    tracks = ([music] if os.path.exists(music) else []) + stems
    for t in tracks:
        cmd += ["-i", t]
    if tracks:
        m = 1 if os.path.exists(music) else 0
        parts = []
        if stems:
            ins = "".join(f"[{i + 1 + m}:a]" for i in range(len(stems)))
            parts.append(f"{ins}amix=inputs={len(stems)}:normalize=0,volume={a.paper_gain}[p]")
        if m and stems:
            parts.append("[1:a][p]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]")
        elif m:
            parts.append("[1:a]alimiter=limit=0.95[a]")
        else:
            parts.append("[p]alimiter=limit=0.95[a]")
        cmd += ["-filter_complex", ";".join(parts), "-map", "0:v", "-map", "[a]", "-c:a", "aac", "-b:a", "192k"]
    cmd += ["-c:v", "libx264", "-preset", "slow", "-crf", str(a.crf), "-pix_fmt", "yuv420p", "-vf", "scale=in_range=pc:out_range=tv",
            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
            "-movflags", "+faststart", "-t", f"{n / fps:.4f}", out]
    code, log = run(cmd)
    if code:
        sys.exit("film_encode: ffmpeg failed\n" + log)
    print(f"encoded {out}: {n} frames, {n / fps:.2f} s, {os.path.getsize(out) / 1e6:.1f} MB"
          + (f", music + {len(stems)} paper stem(s)" if os.path.exists(music) else f", {len(stems)} paper stem(s), NO music.wav"))
    return 0 if a.no_check else check(a, out)


def check(a, mp4):
    ffmpeg, ffprobe = need("ffmpeg"), need("ffprobe")
    plan, bad = load_cues(a.film), []
    fps = plan["fps"]
    code, js = run([ffprobe, "-v", "error", "-count_packets", "-show_entries", "stream=codec_type,codec_name,width,height,nb_read_packets,pix_fmt:format=duration", "-of", "json", mp4])
    if code:
        sys.exit("film_encode: ffprobe failed\n" + js)
    info = json.loads(js)
    v = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
    au = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    dur, frames = float(info["format"]["duration"]), int(v["nb_read_packets"])
    print(f"\n{mp4}\n  {v['width']}x{v['height']} {v['codec_name']} {v['pix_fmt']}, {frames} frames, {dur:.2f} s, audio: {au['codec_name'] if au else 'NONE'}")
    if plan["duration"]:
        if frames != round(plan["duration"] * fps):
            bad.append(f"{frames} frames, the plan has {round(plan['duration'] * fps)}")
        if abs(dur - plan["duration"]) > 0.1:
            bad.append(f"{dur:.2f} s long, the plan is {plan['duration']} s")
    if not au:
        bad.append("no audio stream")
    # the plan, as a table: read it against the storyboard
    if plan["acts"]:
        print("\n  act          sheet        from     to   cuts  cards  level (mean / peak dB)")
        levels = []
        for act in plan["acts"]:
            cuts = [c for c in plan["cuts"] if act["t0"] < c < act["t1"]]
            cards = [c for c in plan["cards"] if act["t0"] <= c["t0"] < act["t1"]]
            mean = peak = None
            if au:
                _, log = run([ffmpeg, "-hide_banner", "-ss", str(act["t0"]), "-t", str(act["t1"] - act["t0"]), "-i", mp4, "-vn", "-af", "volumedetect", "-f", "null", "-"])
                m1, m2 = re.search(r"mean_volume: (-?[\d.]+|-inf)", log), re.search(r"max_volume: (-?[\d.]+|-inf)", log)
                mean, peak = (float(m1.group(1)) if m1 else None), (float(m2.group(1)) if m2 else None)
                levels.append((act["id"], mean))
            print(f"  {act['id']:<12} {act['sheet']:<10} {act['t0']:7.2f} {act['t1']:6.2f}  {len(cuts) + 1:4d}  {len(cards):5d}  {mean if mean is not None else '-':>6} / {peak if peak is not None else '-'}")
        heard = sorted(m for _, m in levels if m is not None and m > -90)
        if heard:
            mid = heard[len(heard) // 2]
            for name, m in levels:
                if m is None or m < -60:
                    bad.append(f"act {name} is silent")
                elif m < mid - 14:
                    bad.append(f"act {name} is {mid - m:.0f} dB below the film's middle level: a stem is missing or its sheet's sounds did not render")
        sheets = {act["sheet"] for act in plan["acts"]}
        for s in sorted(sheets - set(plan["sheets"])):
            bad.append(f"sheet {s} wrote no cue list: its audio() did not run")
    # a paper film always moves a little and is never black: a still or dark stretch is a stalled clock or a lost sheet
    _, log = run([ffmpeg, "-hide_banner", "-i", mp4, "-an", "-vf", "scale=480:-2,freezedetect=n=0.0015:d=1.5,blackdetect=d=0.15:pix_th=0.06", "-f", "null", "-"])
    for s, d in re.findall(r"freeze_start: ([\d.]+)[\s\S]*?freeze_duration: ([\d.]+)", log):
        bad.append(f"the picture stands still for {float(d):.1f} s from {float(s):.2f} s")
    for s, e in re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", log):
        bad.append(f"black from {float(s):.2f} to {float(e):.2f} s")
    # every cut, as the frame before it and the frame after it
    marks = sorted(set(plan["cuts"]) | {act["t0"] for act in plan["acts"] if act["t0"] > 0})
    if marks:
        review = os.path.join(a.film, "review")
        os.makedirs(review, exist_ok=True)
        for f in glob.glob(os.path.join(review, "cut_*.jpg")):
            os.remove(f)
        for i, t in enumerate(marks):
            k = round(t * fps)
            for side, fr in (("a", k - 1), ("b", k)):       # ffmpeg seeks to the first frame AT or AFTER -ss: aim half a frame early
                run([ffmpeg, "-y", "-loglevel", "error", "-ss", f"{max(0, fr - 0.5) / fps:.4f}", "-i", mp4, "-frames:v", "1", "-vf", "scale=640:-2", "-q:v", "4", os.path.join(review, f"cut_{i:03d}{side}.jpg")])
        sheet_out = os.path.join(review, "cuts.jpg")
        rows = len(marks)
        run([ffmpeg, "-y", "-loglevel", "error", "-pattern_type", "glob", "-i", os.path.join(review, "cut_*.jpg"), "-vf", f"tile=2x{rows}:padding=6:color=white", "-frames:v", "1", "-q:v", "3", sheet_out])
        print(f"\n  {rows} cut(s) at " + ", ".join(f"{t:g}" for t in marks) + f" s\n  before | after of each, top to bottom: {sheet_out}   <- look at it")
    if plan["cards"]:
        print("\n  cards")
        for c in plan["cards"]:
            print(f"  {c['t0']:7.2f} - {c['t1']:6.2f}  {c['text']}")
    if bad:
        print("\n  FAILED\n  - " + "\n  - ".join(bad))
        return 1
    print("\n  checks passed (frames, length, levels, no still or black stretch)")
    return 0


def sheet(a):
    ffmpeg = need("ffmpeg")
    shots = os.path.join(a.film, "shots")
    files = sorted(glob.glob(os.path.join(shots, a.prefix + "*.jpg")))
    if not files:
        sys.exit(f"film_encode: no stills named {a.prefix}*.jpg in {shots}")
    review = os.path.join(a.film, "review")
    os.makedirs(review, exist_ok=True)
    out = os.path.join(review, f"sheet_{a.prefix or 'all'}.jpg")
    rows = -(-len(files) // a.cols)
    code, log = run([ffmpeg, "-y", "-loglevel", "error", "-pattern_type", "glob", "-i", os.path.join(shots, a.prefix + "*.jpg"),
                     "-vf", f"scale={a.width}:-2,tile={a.cols}x{rows}:padding=6:color=white", "-frames:v", "1", "-q:v", "3", out])
    if code:
        sys.exit("film_encode: ffmpeg failed\n" + log)
    print(f"{len(files)} stills -> {out}")
    return 0


def main():
    ap = argparse.ArgumentParser(description="papercraft film: frames + stems -> a checked MP4")
    ap.add_argument("project")
    ap.add_argument("command", nargs="?", default="encode", choices=["encode", "check", "sheet"])
    ap.add_argument("arg", nargs="?", default=None, help="check: the MP4; sheet: the stills' name prefix")
    ap.add_argument("--film", default=".film", help="where film_server.mjs wrote (default <project>/.film)")
    ap.add_argument("--out", default=os.path.join("out", "film.mp4"))
    ap.add_argument("--crf", type=int, default=20)
    ap.add_argument("--paper-gain", type=float, default=1.5)
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--no-check", action="store_true")
    ap.add_argument("--cols", type=int, default=4)
    ap.add_argument("--width", type=int, default=640)
    a = ap.parse_args()
    root = os.path.abspath(a.project)
    a.film = a.film if os.path.isabs(a.film) else os.path.join(root, a.film)
    a.out = a.out if os.path.isabs(a.out) else os.path.join(root, a.out)
    if a.command == "check":
        if not a.arg:
            sys.exit("film_encode: check needs the MP4")
        return check(a, a.arg if os.path.isabs(a.arg) else os.path.join(root, a.arg))
    if a.command == "sheet":
        a.prefix = a.arg or ""
        return sheet(a)
    return encode(a)


if __name__ == "__main__":
    sys.exit(main())

import sys, json
from faster_whisper import WhisperModel

model = WhisperModel("small", device="cpu", compute_type="int8")
segments, _ = model.transcribe(sys.argv[1], word_timestamps=False)
out = [{"start": s.start, "end": s.end, "text": s.text.strip()} for s in segments]
print(json.dumps(out, ensure_ascii=False))

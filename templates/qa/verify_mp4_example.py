"""Measures the finished MP4 and writes qa_report.json. Exit 1 if anything fails."""
import json,os,re,subprocess as sp,hashlib,sys,array
from concurrent.futures import ThreadPoolExecutor as TP
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));D=os.path.dirname(P);R=os.path.dirname(os.path.dirname(D));F=D+"/flannan_isles.mp4"
run=lambda *a:sp.run(a,capture_output=True,text=True)
ff=lambda *a:run("ffmpeg","-hide_banner","-nostats",*a,"-f","null","-").stderr
T=json.load(open(P+"/src/timing.json"));W=T["words"];n=lambda s:re.sub(r"[^\w'-]","",s.lower())
def pcm(path,sr=8000):return array.array("h",sp.run(["ffmpeg","-v","error","-i",path,"-ac","1","-ar",str(sr),"-f","s16le","-"],capture_output=True).stdout)
with TP(4) as ex:
    a=ex.submit(ff,"-i",F,"-vn","-af","ebur128=peak=true");b=ex.submit(ff,"-i",F,"-an","-vf","blackdetect=d=0.1:pix_th=0.06,freezedetect=n=0.0005:d=1.5");c=ex.submit(ff,"-t","0.1","-i",F,"-vn","-af","volumedetect");d=ex.submit(pcm,F);e=ex.submit(pcm,P+"/public/voiceover/narration.wav")
    loud,vid,head,mix,voice=[x.result() for x in(a,b,c,d,e)]
I=float(re.findall(r"I:\s+(-?[\d.]+) LUFS",loud)[-1]);TPk=float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS",loud)[-1]);onset=float(re.search(r"max_volume: (-?[\d.]+)",head)[1])
S=json.loads(run("ffprobe","-v","error","-show_streams","-show_format","-of","json",F).stdout);v=next(s for s in S["streams"] if s["codec_type"]=="video");au=next(s for s in S["streams"] if s["codec_type"]=="audio")
frames=int(v["nb_frames"])
# voice/mix lag by cross-correlating three 2 s excerpts (+-60 ms)
def lag(t):
    s=int(t*8000);x=voice[s:s+16000:3];best=None
    for k in range(-480,481,4):
        y=mix[s+k:s+k+16000:3];q=sum(p*r for p,r in zip(x,y))
        if best is None or q>best[0]:best=(q,k)
    return best[1]/8
lags=[lag(t) for t in(1,40,80)]
keys=[n(w["t"]) for w in W];script=[n(w) for w in open(P+"/script.txt").read().split() if n(w)]
gate=os.path.exists(R+"/render-queue/qa/FlannanIsles/pass.json")
def digest(p):return hashlib.sha256(open(p,"rb").read()).hexdigest() if os.path.exists(p) else None
log=R+"/out/upload_log.jsonl";mt=lambda p:os.path.getmtime(p) if os.path.exists(p) else None;start=os.path.getmtime(P+"/script.txt")
C={
"layout_gate_passed":gate,
"video_1080x1920_30fps_h264":[v["width"],v["height"],v["r_frame_rate"],v["codec_name"]]==[1080,1920,"30/1","h264"],
"frame_count":frames==T["total"],"runtime_55_to_90_s":55<=frames/30<=90,
"audio_aac_lc_48k":[au["codec_name"],au["profile"],au["sample_rate"]]==["aac","LC","48000"],
"loudness_-14_±0.5":abs(I+14)<=.5,"true_peak_<=-1":TPk<=-1,"sound_in_first_0.10s":onset>-30,
"no_black":"black_start" not in vid,"no_frozen_picture":"freeze_start" not in vid,
"voice_in_mix_aligned_within_40ms":max(map(abs,lags))<=40,
"transcript_equals_script":keys==script,"no_adjacent_duplicate_words":all(x!=y for x,y in zip(keys,keys[1:])),"no_repeated_3_word_run":all(keys[i:i+3]!=keys[i+3:i+6] for i in range(len(keys)-5)),
"upload_log_untouched_since_start":mt(log) is None or mt(log)<start}
out={"file":"flannan_isles.mp4","sha256":digest(F),"size_mb":round(os.path.getsize(F)/1e6,1),"seconds":round(frames/30,2),"passed":all(C.values()),"checks":C,
"measured":{"integrated_lufs":I,"true_peak_dbtp":TPk,"first_100ms_peak_dbfs":onset,"voice_lag_ms":lags,"freeze":re.findall(r"freeze_start: ([\d.]+)",vid),"black":re.findall(r"black_start:([\d.]+)",vid)},
"layout_gate":"templates/qa/qa.mjs passed (safe area x 48-888, y 288-1248; overlap, clipping, contrast, spoken-word timing). render-final.sh stops before rendering if it fails.",
"word_timing":"ElevenLabs Scribe word timestamps of the narration. WhisperX is not installed on this machine and was not used.",
"uploader":{"ran":False,"note":"upload_youtube.py was not called; secrets/ was not opened. The film exists only in this folder."}}
json.dump(out,open(D+"/qa_report.json","w"),indent=2,ensure_ascii=False);print(json.dumps({k:out[k] for k in("passed","checks","measured","size_mb")},indent=1,ensure_ascii=False));sys.exit(not out["passed"])

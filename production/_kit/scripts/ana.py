import sys, librosa, numpy as np
for p in sys.argv[1:]:
    y, sr = librosa.load(p, sr=16000)
    f0, v, _ = librosa.pyin(y, fmin=60, fmax=500, sr=sr, frame_length=1024)
    f0 = f0[~np.isnan(f0)]
    rms = librosa.feature.rms(y=y)[0]
    print(p, "f0 med %.0f p10 %.0f p90 %.0f" % (np.median(f0), np.percentile(f0,10), np.percentile(f0,90)), "dur %.1f" % (len(y)/sr), "rms var %.2f" % (rms.std()/rms.mean()))

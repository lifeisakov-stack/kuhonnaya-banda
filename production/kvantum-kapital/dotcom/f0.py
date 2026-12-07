import sys, librosa, numpy as np
for p in sys.argv[1:]:
    y, sr = librosa.load(p, sr=16000)
    f0, v, _ = librosa.pyin(y, fmin=70, fmax=500, sr=sr)
    print(p, "median F0 = %.0f Hz" % np.nanmedian(f0[v]))

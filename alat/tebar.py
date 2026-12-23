"""Sebar N titik mengikuti peta kerapatan (Voronoi berbobot): makin terang petanya, makin rapat titiknya."""
import numpy as np
from scipy.spatial import cKDTree
def tebar(peta, N, putaran=45, benih=1):
    h,w = peta.shape; rng = np.random.default_rng(benih); p = peta.ravel()/peta.sum()
    i = rng.choice(p.size, N, replace=False, p=p); T = np.stack([i%w+rng.random(N), i//w+rng.random(N)],-1)
    y,x = np.nonzero(peta>1e-4); X = np.stack([x+.5,y+.5],-1); b = peta[y,x]
    for _ in range(putaran):
        k = cKDTree(T).query(X, workers=4)[1]; m = np.bincount(k,b,N); ok = m>0
        for j in (0,1): T[ok,j] = np.bincount(k,b*X[:,j],N)[ok]/m[ok]
    return T

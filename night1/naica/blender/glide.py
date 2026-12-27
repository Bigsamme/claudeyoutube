"""The moment the wall breaks: a slow push through sparkling white crystals. Plate frame 0 = film frame 2040; ends under the red flush at 2210."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cavelib import *
N = TOTAL(176)
c = Cave("white", samples=int(os.environ.get("SPP", 40)), seed=11)


def update(f):
    u = f / 176
    c.GL.set(1.0 + 1.6 * math.exp(-f / 14))
    c.view((2.6 - 3.4 * u, -7.0 + 9.4 * u, 4.6 + 1.6 * math.sin(u * 2.2)), (-1.0 + 1.6 * u, 14, 5.8 + .8 * u), 50, roll=-4 + 7 * u)


animate(update, N)

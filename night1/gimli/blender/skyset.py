"""The jet over the evening clouds: used by hook.py and payoff.py. The jet stands still, the clouds run past under it."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jetlib import *

E1 = (4.6, 7.9, 2.5)  # the left engine
HOLDS = {"dead_engine": Hold((10.6, 1.9, 6.6), 52, az=117, up=9, fov=44, roll=-8), "cockpit_glass": Hold((22.6, 1.2, 5.3), 5.0, az=136, up=6, fov=44), "whole_jet": Hold((3, 0, 6.4), 74, az=128, up=17, fov=46, roll=-12)}


class SkySet:
    def __init__(s, lit=2.2):
        s.w = w = Set("#F2B27C", 1700, "#4F82BD", -.05, 40); w.sc.view_settings.look = "AgX - High Contrast"; s.sky = Sky(w, (.52, .80, .20), [(-.3, "#B98A80"), (-.02, "#F2B27C"), (.04, "#F6C48A"), (.12, "#B9B6D0"), (.27, "#5C8FCB"), (.6, "#2A62A8"), (1, "#173F7C")], power=6.0, ambient=.8)
        w.cam = camera(w.sc, (0, 60, 6), (0, 0, 5), 44); w.cam.data.clip_end = 9000; w.cam.data.clip_start = .1; s.jet = Jet(w, lit=lit); s.clouds = Clouds(w); s.jet.main.hide_render = True
        for o in (*s.jet.main.children, *s.jet.nose.children): o.hide_render = True
        for o in w.c.objects:
            if o.name.startswith("ndoor"): o.hide_render = True
    def pose(s, f, a, speed=45.0, bank=0.0, dx=0.0):
        t = f / 30; s.jet.fan(a); s.clouds.root.location.x = 90 - speed * (t + dx); s.jet.root.rotation_euler = (bank + .012 * math.sin(t * 1.3), -.02 + .006 * math.sin(t * .9), 0); s.jet.root.location = (0, 0, .15 * math.sin(t * 1.1))

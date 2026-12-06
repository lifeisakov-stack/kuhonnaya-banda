// Scene registry for "What If the Sun Disappeared Tomorrow?" — one component per script.json id
import React from 'react';
import * as A from './A';
import * as B from './B';
import * as C from './C';
export type { SceneProps } from './env';
type SC = React.FC<{ f: number; d: number }>;

export const MAP: Record<string, SC> = {
  s01: A.Vanish, s02: A.ParkCalm, s03: A.Spoiler, s04: A.Title,
  s05: A.LightTrip, s06: A.Basking, s07: A.Orbit, s08: A.ParkLife, s09: A.Tick, s10: A.Click,
  s11: A.NoonMidnight, s12: A.EclipseGirl, s13: A.Forever, s14: A.Jupiter, s15: A.Chaos, s16: A.Grid,
  s17: B.Slingshot, s18: B.MoonLeash, s19: B.ColdBegins,
  s20: B.Week, s21: B.Crops, s22: B.EmptyStore, s23: B.LastCan, s24: B.Choice, s25: B.FrozenGlobe, s26: B.ToIceland, s27: B.Geothermal,
  s28: B.IceRun, s29: B.LastFlight, s30: B.Subscribe, s31: C.NightFlight, s32: C.IcelandTown, s33: C.InGreenhouse,
  s34: C.YearOne, s35: C.OceanCut, s36: C.Vents, s37: C.Domes,
  s38: C.AirSnow, s39: C.Rogue, s40: C.NearestStar,
  s41: C.SunBack, s42: C.StepOut, s43: C.Ending,
  default: A.Vanish,
};

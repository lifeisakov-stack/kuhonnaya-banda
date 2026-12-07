// Scene registry for "What If the Internet Died Tomorrow?" — one component per script.json id
import React from 'react';
import * as A from './A';
import * as B from './B';
import * as C from './C';
import type { SceneProps } from './common';
export type { SceneProps };

export const MAP: Record<string, React.FC<SceneProps>> = {
  s01: A.WorldDark, s02: A.Asleep, s03: A.CashVsCard, s04: A.FrankTeaser, s05: A.Day38Tease, s06: A.Title,
  s07: A.Alarm, s08: A.Refresh, s09: A.NoSignal, s10: A.Everywhere,
  s11: A.Rewind2021, s12: A.AppsVanish, s13: A.BadgeDenied, s14: A.MapGone,
  s15: A.PhonesUp, s16: A.CardError, s17: A.CashOnly, s18: A.WalletScene, s19: A.AtmLine, s20: A.CashKing,
  s21: B.Noon, s22: B.BlueDotScene, s23: B.LostTrucks, s24: B.Airport, s25: B.BlueScreens, s26: B.Everything,
  s27: B.Knocking, s28: B.MeetMaya, s29: B.NoNews,
  s30: B.KitchenRadio, s31: B.RadioMessage, s32: B.ByDriving,
  s33: B.ShelvesThin, s34: B.CantTalk, s35: B.RiceCake,
  s36: B.GarageNoise, s37: B.ThisIsFrank, s38: B.FrankSpeaks, s39: B.Ionosphere, s40: B.Connected, s41: B.NotesLine, s42: B.WhoIsYourFrank,
  s43: C.MayaList, s44: C.BakerScene, s45: C.EveningTalk, s46: C.ScreenTime, s47: C.WeekTwo, s48: C.HardTimes, s49: C.PaperBoy,
  s50: C.Rebuild, s51: C.AtmWorks, s52: C.LastInLine, s53: C.Volcano, s54: C.RepairShip, s55: C.Day38,
  s56: C.Buzz, s57: C.Flood, s58: C.FirstText, s59: C.TheMessage, s60: C.Laugh, s61: C.PutAway, s62: C.Tomorrow,
  default: A.Title,
};

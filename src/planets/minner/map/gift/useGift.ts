import { useCallback, useEffect, useState } from "react";
import { getSave, updateSave } from "../../../../shared/storage/gameSave";
import type { Walk } from "../walk";
import { start } from "../world";
import type { useMapSounds } from "../useMapSounds";

const poses = ["curled", "belly", "chin", "ears"] as const;
export type Pose = typeof poses[number];

type Phase = "wrapped" | "opening" | "zoomOut" | "awake" | "settling" | "sleeping" | "waking";
export type GiftScene = {
  phase: Phase;
  taps: number;
  since: number;
  pose: Pose;
};

const seconds = () => performance.now() / 1000;

function nextPose(previous?: Pose) {
  const choices = poses.filter(pose => pose !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
}

function scene(phase: Phase, pose: Pose, taps = 0): GiftScene {
  return { phase, pose, taps, since: seconds() };
}

export function useGift(walk: Walk, sound: ReturnType<typeof useMapSounds>) {
  const [gift, setGift] = useState(() => scene(getSave().minner.gift ? "sleeping" : "wrapped", nextPose()));
  const [reading, setReading] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { phase, pose } = gift;
    let timer: number;
    if (phase === "opening") {
      timer = window.setTimeout(() => setReading(true), reduced ? 700 : 2150);
    } else if (phase === "settling") {
      timer = window.setTimeout(() => setGift(scene("sleeping", pose)), reduced ? 0 : 1570);
    }
    return () => window.clearTimeout(timer);
  }, [gift]);

  // Only the frame that has restored the full map can hand control back.
  const finishZoom = useCallback((current: GiftScene, time: number) => {
    if (current.phase === "zoomOut" || (current.phase === "waking" && time - current.since >= 1.32)) {
      setGift(scene("awake", current.pose));
    }
  }, []);

  function tap() {
    const { phase, pose, taps } = gift;
    if (reading) return;
    if (phase === "wrapped") {
      sound(taps === 4 ? "reveal" : "paper");
      if (taps === 4) {
        updateSave({ minner: { gift: true } });
        setGift(scene("opening", pose));
      } else {
        setGift(scene("wrapped", pose, taps + 1));
      }
    } else if (phase === "sleeping") {
      sound(taps ? "wake" : "purr");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setGift(taps ? scene(reduced ? "zoomOut" : "waking", pose) : scene("sleeping", pose, 1));
    } else if (phase === "awake") {
      // Walking somewhere else cancels the arrival callback, just like a visit.
      walk.go(start, undefined, () => {
        walk.stop();
        walk.facing = "south";
        setGift(scene("settling", nextPose(pose)));
      });
    }
  }

  function read() {
    walk.stop();
    setReading(true);
  }

  function close() {
    setReading(false);
    if (gift.phase === "opening") setGift(scene("zoomOut", gift.pose));
  }

  return { gift, tap, reading, read, close, finishZoom };
}

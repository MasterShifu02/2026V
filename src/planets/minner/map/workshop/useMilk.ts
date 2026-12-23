import { useWorkshopVoice } from "./useWorkshopVoice";

export function useMilk(record: HTMLAudioElement) {
  const { active, started, start, stop, prepare } = useWorkshopVoice(record, "milk.m4a", 4500);
  return { drinking: active, started, startDrinking: start, stopDrinking: stop, prepareMilk: prepare };
}

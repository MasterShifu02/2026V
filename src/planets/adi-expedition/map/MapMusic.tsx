import { useGameSave, updateSave } from "../../../shared/storage/gameSave";
import { useCallback } from "react";
import { useBackgroundMusic } from "../../../shared/useBackgroundMusic";
import { mapAudioConfig } from "./mapAudio";

const { tracks, volume, missingMessage } = mapAudioConfig;

export function MapMusic() {
  const { settings } = useGameSave();
  const trackIndex = Math.max(0, tracks.findIndex(track => track.path === settings.track));

  const nextTrack = useCallback(() => {
    const next = (trackIndex + 1) % tracks.length;
    updateSave({ settings: { track: tracks[next].path } });
  }, [trackIndex]);

  const track = tracks[trackIndex];
  const music = useBackgroundMusic({
    path: track.path,
    label: track.title,
    volume,
    missingMessage,
    onEnded: nextTrack
  });

  return (
    <div className="world-map-audio">
      <button type="button" className="world-map-audio__button" onClick={music.toggle}>
        {music.isPlaying ? "Pause music" : "Play music"}
      </button>
      <button type="button" className="world-map-audio__button" onClick={nextTrack}>
        Neste sang
      </button>
      <span className="world-map-audio__track">
        Spor {trackIndex + 1}/{tracks.length}
      </span>
      {music.notice && <p className="world-map-audio__status">{music.notice}</p>}
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { mapAudioConfig } from "./mapAudio";

export function MapMusic() {
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [musicNotice, setMusicNotice] = useState<string | null>(null);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrackIndexRef = useRef(0);
  const playTrack = (trackIndex: number, reason: "auto" | "manual") => {
    if (!audioRef.current) {
      setMusicNotice("Fant ikke hovedside-musikken. Legg inn HovedTheme.mp3 og HovedTheme2.mp3.");
      return;
    }

    const track = mapAudioConfig.tracks[trackIndex];
    if (!track) {
      return;
    }

    currentTrackIndexRef.current = trackIndex;
    setCurrentTrackIndex(trackIndex);
    audioRef.current.src = track.path;
    audioRef.current.currentTime = 0;
    audioRef.current.load();

    const playPromise = audioRef.current.play();
    if (playPromise) {
      playPromise
        .then(() => {
          setIsMusicPlaying(true);
          setMusicNotice(
            reason === "auto" ? `Spiller: ${track.title}` : `Byttet til: ${track.title}`
          );
        })
        .catch(() => {
          setIsMusicPlaying(false);
          setMusicNotice("Trykk pa musikk-knappen for a starte hovedside-musikken.");
        });
    }
  };

  const handleMusicToggle = () => {
    if (!audioRef.current) {
      setMusicNotice("Fant ikke hovedside-musikken. Legg inn HovedTheme.mp3 og HovedTheme2.mp3.");
      return;
    }

    if (isMusicPlaying) {
      audioRef.current.pause();
      setIsMusicPlaying(false);
      setMusicNotice("Musikk pauset.");
      return;
    }

    if (!audioRef.current.src) {
      playTrack(currentTrackIndexRef.current, "manual");
      return;
    }

    const playPromise = audioRef.current.play();
    if (playPromise) {
      playPromise
        .then(() => {
          setIsMusicPlaying(true);
          const track = mapAudioConfig.tracks[currentTrackIndexRef.current];
          setMusicNotice(track ? `Spiller: ${track.title}` : "Musikk spiller.");
        })
        .catch(() => {
          setIsMusicPlaying(false);
          setMusicNotice("Trykk igjen for a starte musikken.");
        });
    }
  };

  const handleNextTrack = () => {
    const nextTrackIndex = (currentTrackIndexRef.current + 1) % mapAudioConfig.tracks.length;
    playTrack(nextTrackIndex, "manual");
  };

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "auto";
    audio.loop = false;
    audio.volume = mapAudioConfig.volume;
    audioRef.current = audio;

    const handleAudioError = () => {
      setIsMusicPlaying(false);
      setMusicNotice("Fant ikke hovedside-musikken. Legg inn HovedTheme.mp3 og HovedTheme2.mp3.");
    };

    const handleAudioEnded = () => {
      const nextTrackIndex = (currentTrackIndexRef.current + 1) % mapAudioConfig.tracks.length;
      playTrack(nextTrackIndex, "auto");
    };

    audio.addEventListener("error", handleAudioError);
    audio.addEventListener("ended", handleAudioEnded);

    playTrack(0, "auto");

    return () => {
      audio.pause();
      audio.removeEventListener("error", handleAudioError);
      audio.removeEventListener("ended", handleAudioEnded);
      audio.src = "";
      audioRef.current = null;
    };
  }, []);

  return (
    <div className="world-map-audio">
      <button type="button" className="world-map-audio__button" onClick={handleMusicToggle}>
        {isMusicPlaying ? "Pause music" : "Play music"}
      </button>
      <button type="button" className="world-map-audio__button" onClick={handleNextTrack}>
        Neste sang
      </button>
      <span className="world-map-audio__track">
        Spor {currentTrackIndex + 1}/{mapAudioConfig.tracks.length}
      </span>
      {musicNotice && <p className="world-map-audio__status">{musicNotice}</p>}
    </div>
  );
}

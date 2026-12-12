import { useCallback, useEffect, useRef, useState } from "react";
import { siteConfig } from "../../app/siteConfig";
import { StarfieldCanvas } from "../../shared/starfield/StarfieldCanvas";
import { useBackgroundMusic } from "../../shared/useBackgroundMusic";
import { useDelayedAction } from "../../shared/useDelayedAction";
import { usePageTitle } from "../../shared/usePageTitle";
import { openingAudioConfig } from "../openingAudio";
import { createMessages } from "./messages";
import "./styles.css";

type IntroSceneProps = {
  worldName: string;
  onEnterUniverse: () => void;
};

const messages = createMessages(siteConfig.recipientName);

export function IntroScene({ worldName, onEnterUniverse }: IntroSceneProps) {
  usePageTitle(siteConfig.pageTitle);
  const [showContinue, setShowContinue] = useState(false);
  const [warping, startWarp] = useDelayedAction(siteConfig.introWarpDurationMs);
  const music = useBackgroundMusic(openingAudioConfig);
  const whoosh = useRef<HTMLAudioElement | null>(null);
  const onSequenceComplete = useCallback(() => setShowContinue(true), []);

  useEffect(() => () => whoosh.current?.pause(), []);

  function enterUniverse() {
    if (warping) return;
    const audio = new Audio(openingAudioConfig.warpWhooshPath);
    audio.volume = openingAudioConfig.warpWhooshVolume;
    whoosh.current = audio;
    void audio.play().catch(() => {
      // A blocked sound effect should not interrupt the transition.
    });
    music.fadeOut(Math.min(Math.max(siteConfig.introWarpDurationMs - 220, 450), 950));
    startWarp(onEnterUniverse);
  }

  return (
    <>
      <StarfieldCanvas messages={messages} onSequenceComplete={onSequenceComplete} />
      <button type="button" className="intro-music-control" onClick={music.toggle}>
        {music.isPlaying ? "Pause music" : "Play music"}
      </button>
      {music.notice && <p className="intro-music-status">{music.notice}</p>}
      <button
        className={`continue-button ${showContinue ? "is-visible" : ""}`}
        type="button"
        onClick={enterUniverse}
        disabled={warping}
      >
        Fortsett til universet
      </button>
      <p className={`intro-story ${showContinue ? "is-visible" : ""}`}>
        I det du trykker, åpnes stjernehimmelen og veien til {worldName}.
      </p>
      <div className={`warp-transition ${warping ? "is-active" : ""}`} aria-hidden>
        <div className="warp-transition__hole" />
      </div>
    </>
  );
}

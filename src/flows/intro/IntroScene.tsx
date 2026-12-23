import { useCallback, useEffect, useRef, useState } from "react";
import { memories } from "../../app/profile";
import { siteConfig } from "../../app/siteConfig";
import { StarfieldCanvas } from "../../shared/starfield/StarfieldCanvas";
import { useBackgroundMusic } from "../../shared/useBackgroundMusic";
import { useDelayedAction } from "../../shared/useDelayedAction";
import { usePageTitle } from "../../shared/usePageTitle";
import { MemoryStar } from "../access/MemoryStar";
import { openingAudioConfig } from "../openingAudio";
import { createMessages } from "./messages";
import "./styles.css";

const messages = createMessages(siteConfig.recipientName);

export function IntroScene({ onEnterUniverse }: { onEnterUniverse: () => void }) {
  usePageTitle(siteConfig.pageTitle);
  const [complete, setComplete] = useState(false);
  const [warping, startWarp] = useDelayedAction(siteConfig.introWarpDurationMs);
  const music = useBackgroundMusic(openingAudioConfig);
  const whoosh = useRef<HTMLAudioElement | null>(null);
  const onSequenceComplete = useCallback(() => setComplete(true), []);

  useEffect(() => () => whoosh.current?.pause(), []);

  function enterUniverse() {
    if (warping || document.hidden || document.querySelector("dialog[open]")) return;
    const audio = new Audio(openingAudioConfig.warpWhooshPath);
    audio.volume = openingAudioConfig.warpWhooshVolume;
    whoosh.current = audio;
    void audio.play().catch(() => {});
    music.fadeOut(950);
    startWarp(onEnterUniverse);
  }

  const advance = useRef(enterUniverse);
  useEffect(() => { advance.current = enterUniverse; });
  useEffect(() => {
    if (!complete || warping) return;
    const timer = window.setInterval(() => advance.current(), 2200);
    return () => window.clearInterval(timer);
  }, [complete, warping]);

  return (
    <main>
      <StarfieldCanvas messages={messages} fadeFrames={memories ? 250 : 90} onSequenceComplete={onSequenceComplete} />
      {!warping && <>
        <MemoryStar />
        <button type="button" className="intro-music-control" onClick={music.toggle}>
          {music.isPlaying ? "Pause music" : "Play music"}
        </button>
        <button className="continue-button" type="button" onClick={enterUniverse}>
          Fortsett til universet
        </button>
      </>}
      {warping && <div className="warp-transition is-active" aria-hidden>
        <div className="warp-transition__hole" />
      </div>}
    </main>
  );
}

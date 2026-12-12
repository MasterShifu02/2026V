import { useEffect, useRef, useState } from "react";
import { withBase } from "../../../shared/basePath";
import { Clockmaker } from "./Clockmaker";
import { drawReason } from "./drawReason";
import { LooseKey } from "./KeyBow";
import { WindingKey } from "./WindingKey";
import { createClockwork } from "./melody";
import "./music-box.css";

export type MusicBoxLock = {
  hasKey: boolean;
  unlocked: boolean;
  unlock: () => void;
};

const historyKey = "ani_minner_music_box_story_v2";

function firstVisit() {
  try {
    return localStorage.getItem(historyKey) !== "read";
  } catch {
    return true;
  }
}

function Story() {
  return (
    <span className="letter__story">
      <span>Adi er det siste gjenlevende mennesket på Minner. Det sies at den kongelige urmakeren kan gjemme et helt minne mellom to klokkeslag.</span>
      <span>Han laget spilledåsen i julegave til Ani, sitt livs kjærlighet. Den lille trefiguren er Adi selv. Slik kan han alltid danse for henne.</span>
    </span>
  );
}

function Letter({ story, reason, toggle }: { story: boolean; reason?: string; toggle: () => void }) {
  const action = story ? (reason ? "Vis hilsenen" : "Vis konvolutten") : "Les historien";
  return (
    <button type="button" className="box-letter" onClick={toggle} aria-label={action}
      aria-expanded={story} aria-describedby="letter-content">
      <span id="letter-content" aria-live="polite" aria-atomic="true">
        {story ? <Story /> : reason ? (
          <span className="letter__message" key={reason}>
            <span lang="en">Reasons Why I Love You</span>
            <span lang="en" className="letter__reason">
              “{reason.split(/\*([^*]+)\*/).map((part, i) => i % 2 ? <em key={i}>{part}</em> : part)}”
            </span>
            <span>Din Adi</span>
          </span>
        ) : (
          <span className="letter__envelope">
            <span className="letter__seal" aria-hidden>♥</span>
            <span>Til Ani</span>
          </span>
        )}
      </span>
    </button>
  );
}

function ClosedBox({ hasKey, unlock }: MusicBoxLock) {
  const scene = (
    <span className="box-scene">
      <img src={withBase("/images/worlds/minner/music-box-closed.webp")} alt="Lukket spilledåse" draggable={false} />
      {hasKey && <span className="closed-box__socket" aria-hidden />}
    </span>
  );
  if (!hasKey) {
    return (
      <div className="closed-box">
        {scene}
        <span>Nøkkelen ligger i Adis favorittsokk i huset.</span>
      </div>
    );
  }
  return (
    <button type="button" className="closed-box" onClick={unlock} aria-labelledby="box-action">
      {scene}
      <span id="box-action" className="closed-box__insert"><LooseKey />Sett inn nøkkelen</span>
    </button>
  );
}

export function MusicBox(props: MusicBoxLock) {
  const [story, setStory] = useState(firstVisit);
  const [reason, setReason] = useState<string>();
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const mechanism = useRef<ReturnType<typeof createClockwork>>();

  useEffect(() => {
    try {
      localStorage.setItem(historyKey, "read");
    } catch {
      // The box is still usable if this browser blocks persistent storage.
    }
    return () => {
      mechanism.current?.close();
      mechanism.current = undefined;
    };
  }, []);

  function prepare() {
    try {
      mechanism.current ??= createClockwork();
    } catch {
      // A silent visit must still reveal the letter after a full turn.
    }
  }

  function stop() {
    mechanism.current?.close();
    mechanism.current = undefined;
    setPlaying(false);
  }

  function finishMelody() {
    stop();
    setReason(undefined);
    setStory(false);
  }

  function play() {
    setReason(drawReason());
    setStory(false);
    const mechanismAtStart = mechanism.current;
    if (!mechanismAtStart) {
      setFailed(true);
      return;
    }
    setFailed(false);
    setPlaying(true);
    void mechanismAtStart.play(finishMelody).catch(() => {
      if (mechanism.current !== mechanismAtStart) return;
      stop();
      setFailed(true);
    });
  }

  return (
    <>
      <h2 id="visit-title" className="box-heading">Adi sin spilledåse</h2>
      {props.unlocked ? (
        <>
          <div className="box-scene" data-playing={playing}>
            <img src={withBase("/images/worlds/minner/music-box.webp")} alt="Åpen spilledåse" draggable={false} />
            <div className="box-scene__stars" aria-hidden>
              <i /><i /><i /><i /><i /><i />
            </div>
            <Clockmaker />
            <WindingKey playing={playing} prepare={prepare} tick={() => mechanism.current?.tick()} play={play} />
          </div>
          {playing && (
            <button type="button" className="box-stop" onClick={stop}>
              <span aria-hidden>■</span> Stopp melodien
            </button>
          )}
          {failed && <p className="box-error" role="status">Melodien kunne ikke spilles. Hilsenen er her likevel.</p>}
        </>
      ) : <ClosedBox {...props} />}
      <Letter story={story} reason={reason} toggle={() => setStory(!story)} />
    </>
  );
}

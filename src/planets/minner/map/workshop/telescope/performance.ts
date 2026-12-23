import { pauseWorkshopMusic } from "../pauseWorkshopMusic";

// The recording is the clock for the dance.
export function startPerformance(
  song: HTMLAudioElement,
  record: HTMLAudioElement,
  interrupt: () => () => void,
  finish: () => void,
  silent: (seconds: number) => void
) {
  const events = new AbortController();
  const { signal } = events;
  const resume = pauseWorkshopMusic(record, interrupt);
  let timer = 0;

  function stop() {
    if (signal.aborted) return;
    events.abort();
    window.clearTimeout(timer);
    song.pause();
    resume();
  }

  function unavailable() {
    if (signal.aborted) return;
    const seconds = song.currentTime;
    stop();
    silent(seconds);
  }

  function waiting() {
    window.clearTimeout(timer);
    timer = window.setTimeout(unavailable, 6000);
  }

  function play() {
    waiting();
    void song.play().catch(error => {
      if (error.name !== "AbortError") unavailable();
    });
  }

  song.addEventListener("waiting", waiting, { signal });
  song.addEventListener("playing", () => window.clearTimeout(timer), { signal });
  song.addEventListener("ended", finish, { signal });
  song.addEventListener("error", unavailable, { signal });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.clearTimeout(timer);
      song.pause();
    } else {
      play();
    }
  }, { signal });

  if (song.error) song.load();
  song.currentTime = 0;
  play();
  return stop;
}

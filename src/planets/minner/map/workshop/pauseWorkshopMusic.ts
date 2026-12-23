// Hold the soundtrack before pausing a record. Give it back only once
// the record can play again, so the two never overlap.
export function pauseWorkshopMusic(record: HTMLAudioElement, interrupt: () => () => void) {
  const release = interrupt();
  const resumeRecord = !record.paused && !record.ended;
  if (resumeRecord) record.pause();
  return () => {
    if (resumeRecord && record.src) void record.play().then(release, release);
    else release();
  };
}

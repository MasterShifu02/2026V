import { flushSave, useSaveStatus } from "./gameSave";

export function SaveNotice() {
  const status = useSaveStatus();
  if (status === "saved" || status === "saving") return null;
  return (
    <aside className="save-notice" role="alert">
      {status === "unreadable"
        ? "Kan ikke lese lagringen. Fremdrift i denne fanen blir ikke lagret."
        : status === "temporary"
          ? "Siste endringer er ikke lagret. Hold fanen åpen."
          : "Fremdriften er lagret, men sikkerhetskopien mangler."}
      {status !== "unreadable" && (
        <button type="button" onClick={() => void flushSave()}>
          Prøv igjen
        </button>
      )}
    </aside>
  );
}

import { personalize } from "../app/profile";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { resetProgress, useSaveStatus } from "../shared/storage/gameSave";
import type { ResetScope } from "../shared/storage/schema";
import "./settings.css";

const icons = {
  gear: "M9 4l.6-2h4.8l.6 2 2.4 1.4 2.1-.4 2.3 4-1.5 1.6v2.8l1.5 1.6-2.3 4-2.1-.4L15 20l-.6 2H9.6L9 20l-2.4-1.4-2.1.4-2.3-4 1.5-1.6v-2.8L2.2 9l2.3-4 2.1.4L9 4ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z",
  music:
    "M9 17V5l11-2v12M9 9l11-2M9 17a3.2 2.6 -15 1 1-6.2 1.6A3.2 2.6 -15 1 1 9 17ZM20 15a3.2 2.6 -15 1 1-6.2 1.6A3.2 2.6 -15 1 1 20 15Z",
  minner: "M4 8a9 9 0 1 1-.2 7M4 3v5h5M12 8v8m-3.5-6 7 4m0-4-7 4",
  all: "M4 8a9 9 0 1 1-.2 7M4 3v5h5M12 8l1.1 2.9L16 12l-2.9 1.1L12 16l-1.1-2.9L8 12l2.9-1.1Z",
  close: "M6 6l12 12M18 6 6 18",
  next: "m10 6 6 6-6 6",
  check: "m4 12 5 5L20 6"
};

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={icons[name]} />
    </svg>
  );
}

const labels = { minner: "Start Minner på nytt", all: "Start hele spillet på nytt" };

type Props = { playing: boolean; toggle: () => void };

export function Settings({ playing, toggle }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [scope, setScope] = useState<ResetScope>();
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const status = useSaveStatus();
  const cancel = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);

  function changeScope(next?: ResetScope) {
    setError(false);
    setScope(next);
  }

  useEffect(() => {
    if (dialog.current?.open) (scope ? cancel : close).current?.focus();
  }, [scope]);

  async function confirm() {
    if (!scope || busy) return;
    setBusy(true);
    if (!(await resetProgress(scope))) {
      setError(true);
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="universe-settings"
        aria-label="Innstillinger"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <Icon name="gear" />
      </button>
      <dialog
        className="preferences"
        ref={dialog}
        aria-labelledby="settings-title"
        onKeyDown={(event) => event.stopPropagation()}
        onClick={(event) => {
          event.stopPropagation();
          if (event.target === event.currentTarget && !busy) dialog.current?.close();
        }}
        onCancel={(event) => {
          if (scope || busy) event.preventDefault();
          if (!busy) changeScope();
        }}
        onClose={() => changeScope()}
      >
        <div className="preferences__body">
          <button
            ref={close}
            type="button"
            className="preferences__close"
            aria-label="Lukk innstillinger"
            disabled={busy}
            onClick={() => dialog.current?.close()}
          >
            <Icon name="close" />
          </button>
          <div className="preferences__star" aria-hidden>
            ✦
          </div>
          <h2 id="settings-title">{scope ? labels[scope] + "?" : "Innstillinger"}</h2>
          {!scope ? (
            <>
              <button
                type="button"
                className="preferences__row"
                role="switch"
                aria-checked={playing}
                onClick={toggle}
              >
                <Icon name="music" />
                Musikk
                <span className="preferences__switch" />
              </button>
              <h3>Fremdrift</h3>
              {(["minner", "all"] as const).map((item) => (
                <button
                  type="button"
                  className="preferences__row"
                  key={item}
                  disabled={status === "unreadable"}
                  onClick={() => changeScope(item)}
                >
                  <Icon name={item} />
                  {labels[item]}
                  <Icon name="next" />
                </button>
              ))}
              <p className="preferences__status" aria-live="polite">
                {status === "saved" ? (
                  <>
                    <Icon name="check" /> Lagret i denne nettleseren
                  </>
                ) : status === "saving" ? (
                  "Lagrer …"
                ) : status === "backup" ? (
                  "Lagret uten sikkerhetskopi"
                ) : (
                  "Kun midlertidig lagring"
                )}
              </p>
            </>
          ) : (
            <>
              <p className="preferences__copy">
                {scope === "minner"
                  ? personalize("Freia venter i gaven igjen. Lysene slukner, og all fremdrift på Minner slettes. Fremdriften på de andre planetene beholdes.")
                  : "Du begynner under stjernehimmelen igjen. All fremdrift på alle planetene slettes."}
              </p>
              <p className="preferences__warning">Dette kan ikke angres.</p>
              {error && <p role="alert">Kunne ikke bekrefte nullstillingen. Prøv igjen.</p>}
              <div className="preferences__actions">
                <button type="button" ref={cancel} disabled={busy} onClick={() => changeScope()}>
                  Avbryt
                </button>
                {scope === "all" ? (
                  <HoldToReset confirm={confirm} busy={busy} />
                ) : (
                  <button type="button" disabled={busy} onClick={confirm}>
                    Start på nytt
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}

// Only a deliberate hold can reset the whole game by touch or mouse.
// Keyboard and assistive activation use the explicit confirmation button.
function HoldToReset({ confirm, busy }: { confirm: () => void; busy: boolean }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<number>();
  function stop() {
    window.clearTimeout(timer.current);
    setHolding(false);
  }
  useEffect(() => {
    window.addEventListener("blur", stop);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener("blur", stop);
    };
  }, []);
  function start(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || busy) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setHolding(true);
    timer.current = window.setTimeout(confirm, 2000);
  }
  return (
    <button
      type="button"
      className="preferences__hold"
      disabled={busy}
      data-holding={holding}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
      onBlur={stop}
      onPointerMove={(event) => {
        if (!holding) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        )
          stop();
      }}
      onContextMenu={(event) => event.preventDefault()}
      onClick={(event) => {
        if (event.detail === 0) confirm();
      }}
    >
      <span>Hold i 2 sekunder</span>
      <span>Start på nytt</span>
    </button>
  );
}

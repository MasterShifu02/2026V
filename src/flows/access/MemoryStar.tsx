import { useEffect, useRef, useState, type FormEvent } from "react";
import { withBase } from "../../shared/basePath";
import { memories } from "../../app/profile";
import { client, signOut } from "./private";
import "./styles.css";

export function MemoryStar({ retry = false }: { retry?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (retry) ref.current?.showModal();
  }, [retry]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!client || busy) return;
    setBusy(true);
    setError("");
    try {
      const { data, error } = await client.auth.signInWithPassword({ email: email.trim(), password });
      if (error || !data.session) throw error;
      if (location.pathname === withBase("/")) location.reload();
      else location.replace(withBase("/") + "#intro");
    } catch {
      setError("Kunne ikke logge inn. Sjekk e-post og passord og prøv igjen.");
    } finally { setBusy(false); }
  }

  return <>
    <button className="memory-star" type="button" aria-label={memories ? "Private minner" : "Åpne private minner"}
      data-lit={!!memories} onClick={() => ref.current?.showModal()}>
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path fill="currentColor" d="M20 0L23 14L30 10L26 17L40 20L26 23L30 30L23 26L20 40L17 26L10 30L14 23L0 20L14 17L10 10L17 14Z"/>
        <circle cx="20" cy="20" r="3" fill="white"/>
      </svg>
    </button>
    <dialog ref={ref} className="access-code-card memory-dialog" aria-labelledby="memory-title"
      onClose={() => { setError(""); setPassword(""); setEmail(""); }}
      onClick={e => { if (e.target === e.currentTarget && !busy) ref.current?.close(); }}>
      <div>
        <button type="button" className="memory-close" aria-label="Lukk" onClick={() => ref.current?.close()}>×</button>
        <p className="access-code-eyebrow">✦ &nbsp; Minner &nbsp; ✦</p>
        <h1 id="memory-title">{memories ? "Vårt univers" : "Private minner"}</h1>
        {memories || retry ? <>
          <p className="access-code-intro">{retry ? "Kunne ikke hente minnene. Du kan prøve igjen eller fortsette som gjest." : "De private minnene er åpne på denne enheten."}</p>
          <div className="access-code-form">
            {retry && <button onClick={() => location.reload()}>Prøv igjen</button>}
            <button type="button" onClick={() => void signOut()}>Logg ut</button>
          </div>
        </> : client ? <>
          <p className="access-code-intro">Noen minner er bare våre.</p>
          <form className="access-code-form" onSubmit={submit}>
            <label htmlFor="email">E-post</label>
            <input id="email" type="email" autoComplete="username" required
              value={email} onChange={e => setEmail(e.target.value)} />
            <label htmlFor="password">Passord</label>
            <input id="password" type="password" autoComplete="current-password" required
              value={password} onChange={e => setPassword(e.target.value)} />
            <button disabled={busy}>{busy ? "Et øyeblikk …" : "Åpne minnene"}</button>
          </form>
          {error && <p className="access-code-error" role="alert">{error}</p>}
        </> : <p className="access-code-intro">Privat innlogging er ikke satt opp ennå. Du kan fortsatt utforske universet som gjest.</p>}
        {!retry && location.pathname === withBase("/univers") && (
          <button type="button" className="memory-link" onClick={() => location.assign(withBase("/") + "#intro")}>
            Se stjernehimmelen igjen
          </button>
        )}
        {!memories && !retry && <button type="button" className="memory-link" onClick={() => {
          location.hash = "names";
          location.reload();
        }}>Endre navn i gjestespillet</button>}
      </div>
    </dialog>
  </>;
}


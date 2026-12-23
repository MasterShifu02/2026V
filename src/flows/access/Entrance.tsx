import { useState } from "react";
import { namesKey, type Names } from "../../app/profile";
import { StarfieldCanvas } from "../../shared/starfield/StarfieldCanvas";
import { MemoryStar } from "./MemoryStar";

export function Entrance({ enter, retry }: { enter: (names: Names) => void; retry: boolean }) {
  const [values, setValues] = useState({ creator: "", recipient: "", pet: "" });
  const [error, setError] = useState(false);
  return (
    <main className="access-code-page" lang="nb">
      <StarfieldCanvas />
      <div className="access-code-glow" aria-hidden />
      <section className="access-code-card" aria-labelledby="guest-title">
        <p className="access-code-eyebrow">✦ &nbsp; Minner &nbsp; ✦</p>
        <h1 id="guest-title">Hvem er med på reisen?</h1>
        <form className="access-code-form" onSubmit={event => {
          event.preventDefault();
          const guest = { creator: values.creator.trim(), recipient: values.recipient.trim(), pet: values.pet.trim() };
          if (Object.values(guest).some(name => !name)) return setError(true);
          try { localStorage.setItem(namesKey, JSON.stringify(guest)); } catch { /* Temporary visit. */ }
          enter(guest);
        }}>
          {(["creator", "recipient", "pet"] as const).map((field, i) => <label key={field}>
            {["Ditt navn", "Den du lager reisen til", "Kattens navn"][i]}
            <input maxLength={18} autoComplete="off" placeholder={["Alex", "Robin", "Luna"][i]}
              value={values[field]} onChange={event => {
                setError(false);
                setValues({ ...values, [field]: event.target.value });
              }} />
          </label>)}
          {error && <span className="access-code-error" role="alert">Fyll inn alle tre navnene.</span>}
          <button type="submit">Åpne universet</button>
        </form>
        <p className="access-code-intro">Navnene lagres bare på denne enheten.</p>
      </section>
      <MemoryStar retry={retry} />
    </main>
  );
}

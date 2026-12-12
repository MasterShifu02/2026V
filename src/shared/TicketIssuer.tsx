import "./ticket-issuer.css";

export function TicketIssuer() {
  return (
    <div className="ticket-issuer">
      <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.7">
        <path d="M12 2 21 6v5c0 5-4 9-9 11-5-2-9-6-9-11V6Z" />
        <path d="m8 12 3 3 5-6" />
      </svg>
      <span>Granted by <strong>Guardian of the galaxy</strong></span>
    </div>
  );
}

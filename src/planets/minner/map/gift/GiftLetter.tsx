import { personalize, names } from "../../../../app/profile";
import { useEffect, useRef, useState } from "react";
import "./gift-letter.css";

export function GiftLetter({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const picture = useRef<HTMLCanvasElement>(null);
  const [folding, setFolding] = useState(false);

  useEffect(() => {
    const element = dialog.current!;
    const pen = picture.current?.getContext("2d");
    if (pen) postcard(pen);
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    if (!folding) return;
    const timer = window.setTimeout(close, 290);
    return () => window.clearTimeout(timer);
  }, [folding, close]);

  function fold() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) close();
    else setFolding(true);
  }

  return (
    <dialog
      className="gift-letter"
      aria-label={personalize("Brev fra Adi til Ani")}
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();
        fold();
      }}
    >
      <button
        className="note"
        data-folding={folding}
        type="button"
        onClick={fold}
        aria-label={personalize("Brett sammen brevet fra Adi")}
        aria-describedby="freias-ord"
      >
        <span id="freias-ord">
          <span className="salute">Min kjære {names.recipient},</span>
          <span>
            {names.pet} har holdt meg med selskap siden jeg ble det siste mennesket på Minner. Vi deler alt. Hun får
            senga. Jeg får gamingstolen.
          </span>
          <span>
            Da jeg fortalte henne om togturen vår langs fjordene ved Bergen, løp hun til perrongen. Nå elsker hun å
            ta tog. Helst på taket. Bedre utsikt, visstnok.
          </span>
          <span>Da jeg fortalte henne om deg, krøp hun rett opp i esken.</span>
          <span>Jeg skulle egentlig bare sende deg skjerfet, men det begynner å bli for kaldt her for {names.pet}.</span>
          <span className="name">Din {names.creator}</span>
          <span className="ps">PS. Gi henne tre klapp fra meg.</span>
        </span>
        <canvas className="fjord" ref={picture} width={900} height={140} aria-hidden="true"></canvas>
        <span className="seal" aria-hidden="true">
          <i></i>
        </span>
      </button>
    </dialog>
  );
}

function postcard(p: CanvasRenderingContext2D) {
  const tau = 2 * Math.PI;
  p.clearRect(0, 0, 900, 140);
  function ridge(points: number[][], ink: string) {
    p.beginPath();
    p.moveTo(0, 140);
    for (const [x, y] of points) p.lineTo(x, y);
    p.lineTo(900, 140);
    p.fillStyle = ink;
    p.fill();
  }
  p.fillStyle = "#dba66590";
  p.beginPath();
  p.arc(564, 83, 42, 0, tau);
  p.fill();
  ridge(
    [
      [0, 60],
      [92, 25],
      [101, 29],
      [145, 8],
      [190, 35],
      [233, 27],
      [348, 81],
      [440, 58],
      [510, 92],
      [580, 97],
      [655, 56],
      [683, 68],
      [764, 16],
      [781, 22],
      [809, 7],
      [900, 53]
    ],
    "#a8815f59"
  );
  ridge(
    [
      [0, 90],
      [92, 38],
      [186, 63],
      [254, 57],
      [338, 83],
      [430, 95],
      [610, 99],
      [704, 63],
      [750, 77],
      [844, 29],
      [900, 43]
    ],
    "#725f5457"
  );
  ridge(
    [
      [0, 21],
      [138, 82],
      [466, 106],
      [620, 109],
      [775, 78],
      [900, 17]
    ],
    "#69554883"
  );
  p.fillStyle = "#81685146";
  p.fillRect(0, 102, 900, 40);
  p.fillStyle = "#f9dfac";
  for (let i = 0; i < 24; i++) p.fillRect(255 + ((i * 47) % 361), 103 + (i % 6) * 5, 24 + (i % 5) * 5, 2);
  p.fillStyle = "#523e39";
  p.fillRect(0, 105, 342, 5);
  for (let j = 0; j < 6; j++) {
    const x = 50 * j;
    p.fillRect(x, 108, 5, 36);
    p.fillRect(x + 5, 109, 9, 5);
    p.fillRect(x + 37, 109, 9, 5);
  }
  for (let j = 0; j < 3; j++) {
    const x = 48 + 60 * j;
    p.fillRect(x, 78, 55, 24);
    p.fillRect(x - 3, 75, 60, 4);
    p.fillStyle = "#f9ce80";
    for (let i = 0; i < 5; i++) p.fillRect(x + 4 + i * 10, 82, 7, 10);
    p.fillStyle = "#523e39";
  }
  p.fillRect(223, 76, 26, 26);
  p.fillRect(219, 73, 33, 4);
  p.fillRect(247, 85, 41, 17);
  p.fillRect(273, 70, 10, 20);
  p.fillRect(270, 68, 16, 5);
  p.fillStyle = "#ffdb8b";
  p.fillRect(229, 80, 14, 13);
  for (let i = 0; i < 11; i++) {
    p.fillStyle = "rgba(94,67,51," + (0.32 - i * 0.026) + ")";
    p.beginPath();
    p.arc(277 - 11 * i, 60 - 3 * i + 3 * Math.cos(i), 6 + i, 0, tau);
    p.fill();
  }
  for (const x of [9, 27, 59, 709, 743, 790, 846, 887]) {
    const h = 34 + (x % 60);
    p.fillStyle = "#534239";
    p.fillRect(x - 3, 127 - h, 6, h + 18);
    for (let j = 0; j < 4; j++) {
      p.beginPath();
      p.moveTo(x, 122 - h + j * h * 0.19);
      p.lineTo(x + 9 + j * 5, 122 - h + j * h * 0.19 + h * 0.45);
      p.lineTo(x - 9 - j * 5, 122 - h + j * h * 0.19 + h * 0.45);
      p.fill();
    }
  }
}

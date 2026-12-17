// Both the tabletop and the close-up use the same 136 × 112 pixel drawing.
type Pen = CanvasRenderingContext2D;

function ring(c: Pen, x: number, y: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

function brass(c: Pen, x: number, y: number, r: number) {
  ring(c, x, y + 1, r + 2, "#2a1019");
  ring(c, x, y, r, "#994312");
  ring(c, x, y - 1, r - 1, "#f9a52d");
  ring(c, x - 1, y - 2, r - 2, "#ffd578");
  ring(c, x - 2, y - 3, 1.6, "#fff6c0");
}

function cabinet() {
  const base = document.createElement("canvas");
  base.width = 136;
  base.height = 112;
  const c = base.getContext("2d")!;
  for (const [i, color] of ["#210d15", "#612013", "#bc5320", "#ffb14b", "#652115"].entries()) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(i * 2, i * 2, 136 - i * 4, 112 - i * 4 - (i ? 5 : 0), 7 - i);
    c.fill();
  }
  const wood = c.createLinearGradient(0, 8, 0, 100);
  wood.addColorStop(0, "#7d3018");
  wood.addColorStop(.56, "#bf5924");
  wood.addColorStop(1, "#893413");
  c.fillStyle = wood;
  c.fillRect(10, 10, 116, 87);
  for (let i = 0; i < 32; i++) {
    c.fillStyle = i % 2 ? "#53191352" : "#ffd88526";
    c.fillRect(10 + i * 19 % 72, 11 + i * 13 % 85, 15 + i % 27, 1);
  }
  brass(c, 15, 24, 5);
  brass(c, 15, 47, 5);
  ring(c, 69, 55, 46, "#461420");
  ring(c, 69, 53, 46, "#220d16");
  ring(c, 69, 53, 45, "#a55a38");
  ring(c, 69, 53, 44, "#160d1c");
  c.fillStyle = "#461320";
  c.fillRect(112, 71, 12, 5);
  return base;
}

function record(c: Pen, color: string, angle: number) {
  c.save();
  c.translate(69, 53);
  c.rotate(angle);
  ring(c, 0, 0, 42, color);
  for (let r = 17; r < 43; r += 2.5) {
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.strokeStyle = "#1d052e57";
    c.lineWidth = 1;
    c.stroke();
  }
  const shine = c.createConicGradient(0, 0, 0);
  for (const offset of [0, .5]) {
    shine.addColorStop(offset, "#12042e68");
    shine.addColorStop(offset + .09, "#12042e36");
    shine.addColorStop(offset + .16, "#fff9da44");
    shine.addColorStop(offset + .21, "#ffffff04");
    shine.addColorStop(offset + .33, "#21052064");
  }
  c.fillStyle = shine;
  c.beginPath();
  c.arc(0, 0, 42, 0, Math.PI * 2);
  c.fill();
  ring(c, 0, 0, 15, "#0f091a");
  ring(c, 0, 0, 12, "#bf823f");
  ring(c, 0, 0, 11, "#130e22");
  c.fillStyle = "#fff1a6";
  c.fillRect(-1, -10, 2, 6);
  c.fillRect(-3, -8, 6, 2);
  c.fillRect(-3, 6, 6, 1);
  c.restore();
  ring(c, 69, 53, 3, "#ffa724");
  ring(c, 68, 52, 1.5, "#fff8b6");
}

function arm(c: Pen, angle: number) {
  c.save();
  c.translate(119, 17);
  c.rotate(angle);
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(0, -6);
  c.lineTo(0, 44);
  c.lineTo(-7, 56);
  for (const [width, color] of [[9, "#321222"], [6, "#80768a"], [4, "#e4dcea"], [2, "#fff9e5"]] as const) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  }
  c.translate(-7, 56);
  c.rotate(.48);
  c.fillStyle = "#21112a";
  c.fillRect(-6, -6, 12, 16);
  c.fillStyle = "#d88724";
  c.fillRect(-4, -5, 8, 10);
  c.fillStyle = "#ffe599";
  c.fillRect(-4, -5, 3, 9);
  c.restore();
  brass(c, 119, 17, 8);
}

export function paintDeck(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d")!;
  const base = cabinet();
  return (color: string, angle: number, position: number) => {
    c.clearRect(0, 0, 136, 112);
    c.drawImage(base, 0, 0);
    record(c, color, angle);
    ring(c, 15, 82, 6, "#3b1720");
    ring(c, 15, 82, 4.5, position ? "#ffb419" : "#703027");
    if (position) ring(c, 15, 82, 3, "#fffad0");
    arm(c, -.1 + position * .57);
  };
}

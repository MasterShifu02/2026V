import { giftSprites } from "./giftSprites";

const tau = 2 * Math.PI;

// Positions are relative to the bottom centre of the box. All gift pieces
// share the same pixel scale, even as the lid tilts and the box moves away.
export function boxArt(c: CanvasRenderingContext2D, sit: HTMLImageElement) {
  const art = giftSprites();

  function draw(piece: HTMLCanvasElement, x: number, y: number, scale = 2) {
    const smooth = c.imageSmoothingEnabled;
    c.imageSmoothingEnabled = false;
    c.drawImage(piece, x, y, piece.width * scale, piece.height * scale);
    c.imageSmoothingEnabled = smooth;
  }

  function ellipse(x: number, y: number, w: number, h: number, col: string | CanvasGradient) {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, tau);
    c.fill();
  }

  function star(x: number, y: number, r: number) {
    draw(art.sparkle, x - r, y - r, 2 * r / art.sparkle.width);
  }

  function redBox() {
    draw(art.box, -60, -90);
  }

  function lid(fold: number) {
    draw(art.lid, -64, -30);
    for (const sign of [-1, 1]) {
      c.save();
      c.translate(0, -17);
      c.scale(sign, 1);
      c.rotate(fold * .35);
      draw(art.tail, 0, -8);
      c.rotate(fold * .22);
      draw(art.loop, 0, -29);
      c.restore();
    }
    draw(art.knot, -11, -28);
  }

  function tag() {
    c.save();
    c.translate(-10, -49);
    c.rotate(-.15);
    draw(art.tag, -8, -10, 1.5);
    c.strokeStyle = "#a34f20";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(10, -18);
    c.stroke();
    c.strokeStyle = "#ffdf74";
    c.lineWidth = 1.5;
    c.stroke();
    c.restore();
  }

  function paw(x: number, y: number, up: boolean) {
    c.save();
    c.translate(x, y);
    if (up) {
      // Match the soft fur on the two paws that come over the rim next.
      const fur = c.createLinearGradient(-10, 0, 10, 0);
      fur.addColorStop(0, "#7e7192");
      fur.addColorStop(.5, "#eee2dc");
      fur.addColorStop(1, "#9886a1");
      ellipse(0, 13, 10, 16, "#3c2344");
      ellipse(0, 13, 8.5, 15, fur);
      ellipse(0, 0, 9, 9.7, "#361c39");
      ellipse(0, 0, 7.8, 8.5, "#e2c5c9");
      ellipse(-1, -2, 6.5, 6.6, "#fff5e5");
      ellipse(0, 1.3, 4.5, 3.8, "#eb7993");
      for (let i = -1; i <= 1; i++) ellipse(i * 4, i === 0 ? -5 : -4, 1.6, 2, "#df6480");
    } else {
      c.beginPath();
      c.ellipse(0, -1, 9, 9, 0, 0, tau);
      c.clip();
      c.drawImage(sit, 86, 207, 30, 29, -9, -10, 18, 18);
    }
    c.restore();
  }

  function mail() {
    c.save();
    c.rotate(-.18);
    ellipse(0, 0, 29, 7, "#412e5740");
    draw(art.letter, -24, -28);
    c.restore();
  }

  return { redBox, lid, tag, paw, mail, ellipse, star };
}

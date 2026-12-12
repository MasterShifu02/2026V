type Paint = string | CanvasGradient;
const tau = 2 * Math.PI;

// All pieces are drawn relative to the center of the bottom edge of the box.
export function boxArt(c: CanvasRenderingContext2D, sit: HTMLImageElement) {
  function rect(x: number, y: number, w: number, h: number, col: Paint) {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  }
  function poly(pts: number[], col: Paint, line = "#401731", lw = 2) {
    c.beginPath();
    for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath();
    c.fillStyle = col;
    c.fill();
    if (lw) {
      c.strokeStyle = line;
      c.lineWidth = lw;
      c.stroke();
    }
  }
  function ellipse(x: number, y: number, w: number, h: number, col: Paint) {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, tau);
    c.fill();
  }
  function grad(x: number, y: number, dx: number, dy: number, colors: string[]) {
    const g = c.createLinearGradient(x, y, dx, dy);
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
    return g;
  }
  function star(x: number, y: number, r: number, col: string) {
    poly(
      [
        x,
        y - r,
        x + r * 0.22,
        y - r * 0.23,
        x + r * 0.8,
        y,
        x + r * 0.22,
        y + r * 0.21,
        x,
        y + r,
        x - r * 0.21,
        y + r * 0.21,
        x - r * 0.8,
        y,
        x - r * 0.21,
        y - r * 0.23
      ],
      col,
      col,
      0
    );
  }
  function ribbon(x: number, y: number, w: number, h: number) {
    rect(x, y, w, h, "#80211d");
    rect(x + 1, y, w - 2, h, grad(x, y, x + w, y, ["#ffc248", "#fff1a7", "#e79924", "#ffdc6c"]));
    rect(x + 3, y, 1, h, "#ffefb5");
    rect(x + w - 4, y, 1, h, "#c67226");
  }
  function redBox() {
    const gold = "#ffcf63";
    poly(
      [-57, -68, 57, -68, 57, -3, 53, 0, -53, 0, -57, -3],
      grad(-56, -68, 57, -5, ["#fb5353", "#c7203e", "#9d142e", "#681229"]),
      "#401227",
      3
    );
    rect(-54, -65, 4, 59, "#ff6650");
    rect(49, -65, 5, 61, "#78112a");
    rect(-51, -62, 101, 1.4, gold);
    rect(-51, -7, 101, 1.5, gold);
    rect(-50, -61, 1, 55, gold);
    rect(49, -61, 1, 55, gold);
    for (const sign of [-1, 1]) {
      const x = sign * 30;
      star(x, -35, 10, gold);
      star(x + 10, -47, 3, "#ffeead");
      star(x - 10, -23, 3, "#fff3c1");
      star(x - 10, -47, 3, gold);
      star(x + 10, -23, 3, gold);
    }
    ribbon(-10, -68, 20, 68);
    poly(
      [-59, -70, -51, -87, 51, -87, 59, -70],
      grad(0, -87, 0, -70, ["#77172e", "#421325", "#992633"]),
      "#ffc766",
      2
    );
    rect(-57, -71, 114, 3, "#ffb443");
  }
  function lid(fold: number) {
    c.save();
    poly([-62, -10, -54, -28, 54, -28, 62, -10], grad(0, -29, 0, -9, ["#e52336", "#ff6a4d"]), "#52132c", 2.5);
    rect(-58, -19, 116, 5, "#ffdc77");
    rect(-9, -28, 18, 19, "#ffd063");
    poly(
      [-62, -10, 62, -10, 62, 8, 59, 11, -59, 11, -62, 8],
      grad(0, -10, 0, 11, ["#ff7152", "#d72231", "#98152e"]),
      "#401127",
      2.6
    );
    rect(-59, -8, 117, 2, "#ffb56d");
    rect(-59, 6, 118, 2, "#f6b447");
    ribbon(-11, -11, 22, 21);
    for (const sign of [-1, 1]) {
      c.save();
      c.translate(0, -17);
      c.scale(sign, 1);
      c.rotate(fold * 0.35);
      poly([1, -3, 17, -8, 31, -1, 45, 10, 34, 9, 35, 17, 17, 3, 3, 4], "#ffd664", "#823619");
      c.rotate(fold * 0.22);
      poly(
        [0, -3, 11, -21, 22, -27, 33, -24, 38, -16, 35, -7, 25, -2, 8, 1],
        grad(0, -26, 6, -2, ["#fff2a6", "#ffcf54", "#bf5815"]),
        "#83301e",
        2.5
      );
      poly([7, -4, 22, -17, 31, -17, 32, -11, 25, -8, 11, -2], "#a24614", "#ffda52", 1.4);
      c.restore();
    }
    ellipse(0, -17, 10, 9, "#9c4817");
    ellipse(0, -19, 9, 8, "#ffba39");
    ellipse(-2, -21, 5, 4, "#fff7a9");
    c.restore();
  }
  function tag() {
    c.save();
    c.translate(5, -72);
    c.rotate(-0.19);
    c.beginPath();
    c.moveTo(-6, 2);
    c.lineTo(9, 16);
    c.strokeStyle = "#f9c858";
    c.lineWidth = 1.8;
    c.stroke();
    c.translate(-19, 9);
    poly([0, 5, 8, 0, 59, 0, 59, 23, 8, 23, 0, 17], "#fff0b8", "#97502a", 1.4);
    ellipse(7, 11, 2, 2, "#8f391f");
    c.fillStyle = "#792124";
    c.textAlign = "center";
    c.font = "italic 500 14px Georgia,serif";
    c.fillText("Til Ani", 34, 16);
    c.restore();
  }
  function paw(x: number, y: number, up: boolean) {
    c.save();
    c.translate(x, y);
    if (up) {
      poly(
        [-8, 0, -9, 7, -11, 11, -9, 10, -8, 17, -6, 16, -4, 21, 9, 21, 7, 15, 10, 16, 8, 4],
        grad(-10, 0, 10, 1, ["#7e7192", "#eee2dc", "#9886a1"]),
        "#3c2344",
        1.4
      );
      ellipse(0, 0, 9, 9.7, "#361c39");
      ellipse(0, 0, 7.8, 8.5, "#e2c5c9");
      ellipse(-1, -2, 6.5, 6.6, "#fff5e5");
      ellipse(0, 1.3, 4.5, 3.8, "#eb7993");
      for (let i = -1; i <= 1; i++) ellipse(i * 4, -4 + (i === 0 ? -1 : 0), 1.6, 2, "#df6480");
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
    c.rotate(-0.18);
    ellipse(0, 0, 29, 7, "#412e5740");
    rect(-24, -27, 48, 29, "#7f3c25");
    rect(-22, -25, 44, 25, "#ffe1a0");
    poly([-23, -26, 0, -9, 23, -26], "#fff0c5", "#a66338", 1.3);
    ellipse(0, -11, 6, 6, "#a7222e");
    star(0, -11, 4, "#ffcb61");
    c.restore();
  }

  return { redBox, lid, tag, paw, mail, ellipse, star };
}

// One character per pixel. A dot leaves the layer below untouched.
export function spritePainter(colors: Record<string, string>) {
  return (c: CanvasRenderingContext2D, rows: string[], x: number, y: number) => {
    rows.forEach((row, i) => {
      for (let j = 0; j < row.length; j++) {
        if (row[j] === ".") continue;
        c.fillStyle = colors[row[j]];
        c.fillRect(x + j, y + i, 1, 1);
      }
    });
  };
}

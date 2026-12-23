import type { GiftScene } from "./gift/useGift";
import { bed, envelope, start, world } from "./world";

function targetView(gift: GiftScene, halfWidth: number, followX: number, time: number, closeUp: boolean) {
  const { phase, since, taps } = gift;
  const sleeping = phase === "sleeping" || phase === "settling" || (phase === "waking" && time - since < .53);
  const opening = phase === "opening" || (phase === "wrapped" && taps > 0);
  // Keep the envelope and the jump in view even in portrait orientation.
  const zoom = Math.max(1, Math.min(halfWidth / 124, sleeping ? 2.65 : opening ? 2.95 : closeUp ? 1.42 : 1));
  // Frame the lantern to the left of the envelope on small phones.
  const shift = Math.min(85, Math.max(0, start.x - envelope.x + 110 - halfWidth));
  const walkingFocus = followX - shift * Math.max(0, 1 - Math.abs(followX - start.x) / 125);
  const focus = sleeping ? bed.x : opening ? start.x : walkingFocus;
  const edge = halfWidth / zoom;
  return { x: Math.max(edge, Math.min(world.width - edge, focus)), zoom };
}

export class Camera {
  x = world.width / 2;
  zoom = 1;
  private targetZoom = 1;
  private from = { x: this.x, zoom: 1, time: -1 };

  // Tapping again during a zoom should not restart it. Ordinary walks follow
  // the cat continuously instead of starting a new transition on each step.
  update(gift: GiftScene, halfWidth: number, followX: number, time: number, dt: number, instant: boolean, closeUp: boolean) {
    const target = targetView(gift, halfWidth, followX, time, closeUp);
    if (target.zoom !== this.targetZoom) {
      this.from = { x: this.x, zoom: this.zoom, time };
      this.targetZoom = target.zoom;
    }
    if (!instant && target.x === this.x && target.zoom === this.zoom) return false;
    if (instant) {
      this.x = target.x;
      this.zoom = target.zoom;
    } else if (this.zoom !== target.zoom) {
      const p = Math.min(1, (time - this.from.time) / .74);
      const mix = p * p * (3 - 2 * p);
      this.x = this.from.x + (target.x - this.from.x) * mix;
      this.zoom = p === 1 ? target.zoom : this.from.zoom + (target.zoom - this.from.zoom) * mix;
    } else {
      this.x += (target.x - this.x) * (1 - Math.exp(-8 * dt));
      if (Math.abs(this.x - target.x) < .1) this.x = target.x;
    }
    return true;
  }
}

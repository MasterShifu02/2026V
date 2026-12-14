import { smooth } from "../../../universe/travel/light";

// Positive wind blows east. Snow keeps its displacement after the air goes still.
export class WinterWind {
  strength = 0;
  travel = 0;
  private age: number;
  private duration = 0;
  private peak = 0;

  constructor(private readonly random = Math.random) {
    this.age = -(8 + random() * 4);
  }

  advance(dt: number, gust = 0) {
    // The lake gust can carry flakes even between ambient wind cycles.
    this.travel += 72 * gust * dt;
    this.age += dt;
    if (this.age < 0) return;
    if (!this.duration) {
      this.duration = 5 + this.random() * 2;
      this.peak = (this.random() < .5 ? -1 : 1) * (.8 + .2 * this.random());
    }
    const t = this.age / this.duration;
    if (t >= 1) {
      this.strength = 0;
      this.duration = 0;
      this.age = -(24 + this.random() * 18);
      return;
    }
    // A soft onset, a brief lull and one last ripple through the scarf.
    const envelope = smooth(0, .29, t) * smooth(1, .62, t);
    const lull = smooth(.33, .5, t) * smooth(.7, .5, t);
    this.strength = this.peak * envelope * (1 - .28 * lull);
    this.travel += 49 * this.strength * (1 - gust) * dt;
  }
}

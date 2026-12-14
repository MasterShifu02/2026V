export const question = "wanna go for a hike?";
export const revealDuration = 10;

// Count only time spent looking at the lake during this visit.
export class IceStory {
  reading = false;
  private elapsed = 0;

  advance(dt: number) {
    if (!this.reading) this.elapsed += dt;
  }

  get age() { return this.elapsed - 8; }

  get message() {
    return this.age >= 0 && this.age < revealDuration ? question : "";
  }
}

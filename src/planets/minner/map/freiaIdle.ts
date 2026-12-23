const shortActions = ["flake", "wash", "sneeze"] as const;
type ShortAction = typeof shortActions[number];
const duration = { flake: 4, wash: 3.8, sneeze: 2.6, nap: 11 };

export type IdleAction = { kind: keyof typeof duration; age: number };

// Count only uninterrupted time on the path. A nap is a pose, so Freia
// stays at her current position and can always respond to the next input.
export class FreiaIdle {
  action?: IdleAction;
  private wait?: number;
  private completed = 0;
  private remaining: ShortAction[] = [...shortActions];
  private last?: ShortAction;

  constructor(private readonly random = Math.random) {}

  private choose() {
    if (!this.remaining.length) this.remaining = [...shortActions];
    const choices = this.remaining.filter(kind => kind !== this.last);
    const kind = this.last ? choices[Math.floor(this.random() * choices.length)] : "flake";
    this.remaining.splice(this.remaining.indexOf(kind), 1);
    this.last = kind;
    return kind;
  }

  advance(dt: number, available: boolean) {
    if (!available) {
      this.action = undefined;
      this.wait = undefined;
      this.completed = 0;
      return;
    }
    if (this.action) {
      this.action.age += dt;
      if (this.action.age >= duration[this.action.kind]) {
        this.completed = this.action.kind === "nap" ? 0 : this.completed + 1;
        this.action = undefined;
        this.wait = 14 + this.random() * 6;
      }
      return;
    }
    this.wait ??= 20 + this.random() * 10;
    this.wait -= dt;
    if (this.wait <= 0) {
      this.action = { kind: this.completed === shortActions.length ? "nap" : this.choose(), age: 0 };
    }
  }
}

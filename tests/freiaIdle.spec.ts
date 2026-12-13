import { expect, test } from "@playwright/test";
import { FreiaIdle, type IdleAction } from "../src/planets/minner/map/freiaIdle";

function nextAction(freia: FreiaIdle, fps: number) {
  const current = freia.action;
  for (let frame = 1; frame <= fps * 32; frame++) {
    freia.advance(1 / fps, true);
    if (freia.action && current !== freia.action) return { kind: freia.action.kind, seconds: frame / fps };
  }
  throw new Error("Freia ble sittende for lenge");
}

test("Freia oppdager snøfnugget først og gjør alle tre småtingene før en lur", () => {
  for (const fps of [20, 30, 60]) {
    for (const random of [0, .4, .999]) {
      const freia = new FreiaIdle(() => random);
      const first = nextAction(freia, fps);
      expect(first.kind).toBe("flake");
      const delay = 20 + random * 10;
      expect(first.seconds).toBeGreaterThanOrEqual(delay);
      expect(first.seconds).toBeLessThanOrEqual(delay + 1 / fps);
      const second = nextAction(freia, fps);
      const third = nextAction(freia, fps);
      expect([second.kind, third.kind].sort()).toEqual(["sneeze", "wash"]);
      const nap = nextAction(freia, fps);
      expect(nap.kind).toBe("nap");
      const afterNap = nextAction(freia, fps);
      const pause = 14 + random * 6;
      const durations = { flake: 4, wash: 3.8, sneeze: 2.6, nap: 11 };
      const actions = [first, second, third, nap, afterNap];
      for (let i = 1; i < actions.length; i++) {
        const gap = actions[i].seconds - durations[actions[i - 1].kind];
        expect(gap).toBeGreaterThanOrEqual(pause - 1e-6);
        expect(gap).toBeLessThanOrEqual(pause + 2 / fps);
      }
    }
  }
});

test("alle fire vanene kan avbrytes og starter ikke igjen mens Freia er opptatt", () => {
  for (const target of ["flake", "wash", "sneeze", "nap"] as IdleAction["kind"][]) {
    const freia = new FreiaIdle(() => 0);
    for (let i = 0; i < 4; i++) if (nextAction(freia, 30).kind === target) break;
    expect(freia.action?.kind).toBe(target);
    freia.advance(.05, false);
    expect(freia.action).toBeUndefined();
    for (let i = 0; i < 600; i++) freia.advance(.05, false);
    for (let i = 0; i < 390; i++) freia.advance(.05, true);
    expect(freia.action).toBeUndefined();
    const next = nextAction(freia, 30);
    expect(next.seconds).toBeCloseTo(.5, 1);
    expect(next.kind).not.toBe(target);
    expect(next.kind).not.toBe("nap");
  }
});

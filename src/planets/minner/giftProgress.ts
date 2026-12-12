const key = "ani_minner_freia_gift";
let openedInMemory = false;

export function hasOpenedGift() {
  try {
    return localStorage.getItem(key) === "opened" || openedInMemory;
  } catch {
    return openedInMemory;
  }
}

export function rememberGift() {
  try {
    localStorage.setItem(key, "opened");
  } catch {
    // Keep the surprise a one-time event even when storage is unavailable.
    openedInMemory = true;
  }
}

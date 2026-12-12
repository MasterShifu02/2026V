function milestone(key: string, value: string) {
  let remembered = false;
  function reached() {
    try {
      return remembered || localStorage.getItem(key) === value;
    } catch {
      return remembered;
    }
  }

  function save() {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Keep the milestone on return visits in this tab if storage is disabled.
      remembered = true;
    }
  }
  return { reached, save };
}

export const giftProgress = milestone("ani_minner_freia_gift", "opened");
export const powerProgress = milestone("ani_minner_power", "restored");

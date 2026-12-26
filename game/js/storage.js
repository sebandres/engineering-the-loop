// Settings and the best score, kept in this browser only. There is no account and no server.
const KEY = 'block-stacker';
const DEFAULTS = { best: 0, music: true, sound: true };

export function load() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return { ...DEFAULTS };
  }
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Private windows can refuse storage. The game still plays; it just forgets the best score.
  }
}

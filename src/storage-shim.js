// Aizstāj Claude mākslas darbu iekšējo window.storage ar parasto pārlūka
// localStorage, lai lietotne var darboties patstāvīgi (piem., Netlify).
// Dati tiek saglabāti TIKAI šajā pārlūkā/ierīcē, ne mākonī.

const PREFIX = "cryptovault:";

function fullKey(key, shared) {
  return `${PREFIX}${shared ? "shared:" : "personal:"}${key}`;
}

window.storage = {
  async get(key, shared = false) {
    const raw = window.localStorage.getItem(fullKey(key, shared));
    if (raw === null) return null;
    return { key, value: raw, shared: !!shared };
  },

  async set(key, value, shared = false) {
    window.localStorage.setItem(fullKey(key, shared), value);
    return { key, value, shared: !!shared };
  },

  async delete(key, shared = false) {
    window.localStorage.removeItem(fullKey(key, shared));
    return { key, deleted: true, shared: !!shared };
  },

  async list(prefix = "", shared = false) {
    const base = fullKey("", shared);
    const keys = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(base)) {
        const short = k.slice(base.length);
        if (short.startsWith(prefix)) keys.push(short);
      }
    }
    return { keys, prefix, shared: !!shared };
  },
};

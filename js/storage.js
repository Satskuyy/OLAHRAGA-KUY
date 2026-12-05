const Store = {
  key: "olahragaKuyRiwayat",
  get() {
    try {
      return JSON.parse(localStorage.getItem(this.key)) || [];
    } catch (e) {
      return [];
    }
  },
  add(type, label, detail, val) {
    const h = this.get();
    h.unshift({ type, label, detail, val, time: new Date().toISOString() });
    try {
      localStorage.setItem(this.key, JSON.stringify(h.slice(0, 50)));
    } catch (e) {}
  },
  clear() {
    try {
      localStorage.removeItem(this.key);
    } catch (e) {}
  },
};

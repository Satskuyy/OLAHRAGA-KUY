(() => {
  const q = (s) => document.querySelector(s),
    root = document.documentElement;
  let tm;
  window.toast = (m, bad) => {
    const t = q("#toast");
    t.textContent = m;
    t.className = "show" + (bad ? " bad" : "");
    clearTimeout(tm);
    tm = setTimeout(() => (t.className = ""), 3000);
  };
  const setTheme = (t) => {
    root.dataset.theme = t;
    q("#theme i").className =
      "fa-solid " + (t === "dark" ? "fa-moon" : "fa-sun");
    try {
      localStorage.setItem("okTheme", t);
    } catch (e) {}
    window.dispatchEvent(new Event("themechange"));
  };
  let saved = "dark";
  try {
    saved = localStorage.getItem("okTheme") || "dark";
  } catch (e) {}
  setTheme(saved);
  q("#theme").onclick = () =>
    setTheme(root.dataset.theme === "dark" ? "light" : "dark");
  q("#burger").onclick = () => q("#nav").classList.toggle("open");
  const cur = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("#nav a").forEach((a) => {
    if (a.getAttribute("href") === cur) a.classList.add("on");
    a.onclick = () => q("#nav").classList.remove("open");
  });
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.12 },
  );
  document.querySelectorAll(".reveal").forEach((e) => io.observe(e));
  const cf = q("#contactForm");
  if (cf)
    cf.onsubmit = (e) => {
      e.preventDefault();
      const n = q("#cn").value.trim(),
        m = q("#ce").value.trim(),
        p = q("#cm").value.trim(),
        er = q("#cerr");
      let msg = "";
      if (n.length < 2) msg = "Nama minimal 2 karakter.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m))
        msg = "Masukkan alamat email yang valid, contoh nama@email.com.";
      else if (p.length < 10) msg = "Pesan minimal 10 karakter.";
      er.textContent = msg;
      if (msg) {
        toast(msg, true);
        return;
      }
      try {
        const a = JSON.parse(localStorage.getItem("okPesan") || "[]");
        a.push({ n, m, p, t: new Date().toISOString() });
        localStorage.setItem("okPesan", JSON.stringify(a));
      } catch (x) {}
      cf.reset();
      toast("Pesan terkirim. Terima kasih, " + n + "!");
    };
})();

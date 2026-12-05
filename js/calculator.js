(() => {
  const q = (s) => document.querySelector(s);
  const mmss = (m) => {
    const t = Math.round(m * 60);
    return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
  };
  const hm = (m) => {
    const t = Math.round(m),
      h = Math.floor(t / 60);
    return (h ? h + " jam " : "") + (t % 60) + " menit";
  };
  const r1 = (x) => (Math.round(x * 10) / 10).toLocaleString("id-ID");
  const box = (v, l) => `<div class="box"><b>${v}</b><span>${l}</span></div>`;
  const num = (f, id, name, max) => {
    const s = f.elements[id].value.trim().replace(",", ".");
    if (!s || isNaN(s)) throw name + " wajib diisi dengan angka.";
    const x = +s;
    if (x <= 0 || x > max)
      throw name + " harus lebih dari 0 dan maksimal " + max + ".";
    return x;
  };
  const calc = {
    run(f) {
      const d = num(f, "d", "Jarak", 500),
        t = num(f, "t", "Waktu", 6000),
        sp = d / (t / 60),
        pc = t / d;
      let h = box(r1(sp), "km/jam") + box(mmss(pc), "menit/km"),
        x = "";
      const tv = f.elements.tg.value.trim();
      if (tv) {
        const tg = num(f, "tg", "Target jarak", 500);
        h += box(hm(tg * pc), "estimasi waktu " + r1(tg) + " km");
        x = " | target " + r1(tg) + " km";
      }
      return {
        h,
        type: "run",
        label: "Kecepatan lari",
        detail:
          r1(d) +
          " km dalam " +
          r1(t) +
          " menit: " +
          r1(sp) +
          " km/jam, pace " +
          mmss(pc) +
          x,
        val: pc,
      };
    },
    cal(f) {
      const bb = num(f, "bb", "Berat badan", 300),
        du = num(f, "dur", "Durasi", 1440),
        s = f.elements.act,
        met = +s.value,
        k = ((met * 3.5 * bb) / 200) * du;
      return {
        h: box(r1(k), "kkal terbakar") + box(met, "nilai MET"),
        type: "cal",
        label: "Kalori terbakar",
        detail:
          s.options[s.selectedIndex].text +
          ", " +
          r1(bb) +
          " kg, " +
          r1(du) +
          " menit = " +
          r1(k) +
          " kkal",
        val: k,
      };
    },
    bmi(f) {
      const bb = num(f, "bb", "Berat badan", 500),
        tb = num(f, "tb", "Tinggi badan", 272),
        m = tb / 100,
        b = bb / (m * m);
      const c =
        b < 18.5
          ? "Kurus"
          : b < 25
            ? "Normal"
            : b < 30
              ? "Kelebihan berat badan"
              : "Obesitas";
      return {
        h: box(r1(b), "BMI") + box(c, "kategori"),
        n: "BMI hanya perkiraan awal dan tidak menggantikan saran tenaga kesehatan.",
        type: "bmi",
        label: "BMI",
        detail:
          r1(bb) + " kg, " + r1(tb) + " cm: BMI " + r1(b) + " (" + c + ")",
        val: b,
      };
    },
    goal(f) {
      const d = num(f, "d", "Jarak target", 500),
        t = num(f, "t", "Waktu target", 6000),
        fr = num(f, "fr", "Frekuensi", 14);
      if (!Number.isInteger(fr)) throw "Frekuensi harus bilangan bulat (1-14).";
      const pc = t / d;
      return {
        h:
          box(mmss(pc), "pace target (menit/km)") +
          box(r1(d / (t / 60)), "km/jam") +
          box(r1(d * fr), "km per minggu") +
          box(hm(t * fr), "waktu latihan per minggu"),
        n: `Ringkasan: tempuh ${r1(d)} km dalam ${hm(t)} dengan pace ${mmss(pc)} menit/km, ${fr}x seminggu (sekitar ${r1(d * fr * 4)} km per bulan).`,
        type: "goal",
        label: "Target latihan",
        detail:
          r1(d) +
          " km dalam " +
          r1(t) +
          " menit, " +
          fr +
          "x/minggu: pace " +
          mmss(pc),
        val: pc,
      };
    },
  };
  const icons = {
    run: "fa-gauge-high",
    cal: "fa-fire",
    bmi: "fa-weight-scale",
    goal: "fa-bullseye",
  };
  function draw() {
    const c = q("#chart");
    if (!c) return;
    const k = Store.get()
        .filter((i) => i.type === "cal")
        .slice(0, 7)
        .reverse(),
      W = c.clientWidth,
      H = 220,
      r = devicePixelRatio || 1;
    c.width = W * r;
    c.height = H * r;
    const x = c.getContext("2d");
    x.scale(r, r);
    const cs = getComputedStyle(document.documentElement),
      n = cs.getPropertyValue("--n").trim(),
      mu = cs.getPropertyValue("--mut").trim();
    x.font = "12px Inter,sans-serif";
    x.fillStyle = mu;
    if (!k.length) {
      x.fillText(
        "Belum ada data. Hitung kalori terbakar untuk melihat grafik.",
        8,
        110,
      );
      return;
    }
    const mx = Math.max(...k.map((i) => i.val)),
      slot = W / k.length,
      bw = Math.min(64, slot - 16);
    x.textAlign = "center";
    k.forEach((i, j) => {
      const h = Math.max(4, (i.val / mx) * 150),
        cx = slot * j + slot / 2;
      x.fillStyle = n;
      x.fillRect(cx - bw / 2, 180 - h, bw, h);
      x.fillStyle = mu;
      x.fillText(Math.round(i.val) + " kkal", cx, 172 - h);
      x.fillText("#" + (j + 1), cx, 200);
    });
  }
  function refresh() {
    const h = Store.get(),
      cal = h.filter((i) => i.type === "cal"),
      run = h.filter((i) => i.type === "run"),
      bmi = h.find((i) => i.type === "bmi");
    q("#s-n").textContent = h.length;
    q("#s-k").textContent = r1(cal.reduce((a, i) => a + i.val, 0));
    q("#s-p").textContent = run.length
      ? mmss(Math.min(...run.map((i) => i.val)))
      : "–";
    q("#s-b").textContent = bmi ? r1(bmi.val) : "–";
    q("#hist").innerHTML = h.length
      ? h
          .map(
            (i) =>
              `<li><i class="fa-solid ${icons[i.type]}"></i><div><b>${i.label}</b><small>${i.detail}</small><small>${new Date(i.time).toLocaleString("id-ID")}</small></div></li>`,
          )
          .join("")
      : '<li class="empty">Belum ada riwayat. Coba salah satu kalkulator di atas.</li>';
    draw();
  }
  document.querySelectorAll("form.calc").forEach((f) => {
    const k = f.id.slice(2),
      res = f.querySelector(".res");
    f.onsubmit = (e) => {
      e.preventDefault();
      try {
        const o = calc[k](f);
        res.innerHTML =
          '<div class="out">' +
          o.h +
          "</div>" +
          (o.n ? `<p class="note">${o.n}</p>` : "");
        Store.add(o.type, o.label, o.detail, o.val);
        refresh();
        toast("Perhitungan berhasil disimpan ke riwayat.");
      } catch (m) {
        if (typeof m !== "string") throw m;
        res.innerHTML = '<p class="err">' + m + "</p>";
        toast(m, true);
      }
    };
    f.querySelector("[data-reset]").onclick = () => {
      f.reset();
      res.innerHTML = "";
    };
  });
  q("#clear").onclick = () => {
    if (!Store.get().length) {
      toast("Riwayat sudah kosong.", true);
      return;
    }
    if (confirm("Hapus semua riwayat perhitungan?")) {
      Store.clear();
      refresh();
      toast("Riwayat berhasil dihapus.");
    }
  };
  addEventListener("themechange", draw);
  addEventListener("resize", draw);
  refresh();
})();

"use strict";
// Ofis dışındaki telefon sayfası (GitHub Pages; csharp/Yayin.cs gönderir): şifreli özeti indirir, şifreyi sorar, bu telefonda çözer. Sayfada ve depoda açık sayı ya da şifre bulunmaz.
window.DIS = (() => {
  const bayt = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), yazi = s => new TextEncoder().encode(s);
  let anahtar = null;
  // Hatırlanan anahtar telefonun kendi deposundadır ve sayfa onu dışarı veremez (extractable: false)
  const depo = (kip, f) => new Promise((tamam, olmadi) => { const a = indexedDB.open("ofis-takip-" + location.pathname, 1); a.onupgradeneeded = () => a.result.createObjectStore("a"); a.onerror = () => olmadi(a.error); a.onsuccess = () => { const t = a.result.transaction("a", kip), r = f(t.objectStore("a")); t.oncomplete = () => { a.result.close(); tamam(r.result); }; t.onerror = t.onabort = () => { a.result.close(); olmadi(t.error); }; }; });
  async function uret(sifre, p) {
    const h = await crypto.subtle.importKey("raw", yazi(sifre), "PBKDF2", false, ["deriveBits"]), b = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: bayt(p.tuz), iterations: p.tur }, h, 256);
    const k = await crypto.subtle.importKey("raw", b, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]), al = a => crypto.subtle.sign("HMAC", k, yazi(a));
    return { tuz: p.tuz, enc: await crypto.subtle.importKey("raw", await al("enc"), "AES-CBC", false, ["decrypt"]), mac: await crypto.subtle.importKey("raw", await al("mac"), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]) };
  }
  async function coz(a, p) {
    if (a.tuz !== p.tuz || !await crypto.subtle.verify("HMAC", a.mac, bayt(p.mac), yazi(`1|${p.tur}|${p.tuz}|${p.iv}|${p.veri}`))) return null;
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-CBC", iv: bayt(p.iv) }, a.enc, bayt(p.veri))));
  }
  const sor = (p, not) => new Promise(tamam => {
    document.getElementById("nv").hidden = document.getElementById("ben").hidden = true; document.getElementById("z").textContent = "Şifreyle açılır";
    document.getElementById("m").innerHTML = `<section><h2>Şifrenizi girin</h2>${not ? `<p class="s" style="margin-top:6px">${not}</p>` : ""}<form id="kf"><input id="ks" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false" aria-label="Şifre" style="width:100%;min-height:48px;margin-top:12px;padding:0 12px;border:1px solid var(--c);border-radius:8px;background:var(--k);color:var(--y);font:16px var(--f)"><label style="display:flex;align-items:center;gap:10px;min-height:48px"><input type="checkbox" id="kh" style="width:20px;height:20px"> Bu telefonda hatırla</label><p class="kotu" id="kx" role="alert"></p><button class="gen dolu" id="kd">Aç</button></form></section>`;
    const f = document.getElementById("kf"), x = document.getElementById("kx"), d = document.getElementById("kd");
    f.onsubmit = async e => {
      e.preventDefault(); const s = document.getElementById("ks").value.toLowerCase().replace(/[^a-z0-9]/g, ""); if (!s) { x.textContent = "Şifreyi yazın."; return; }
      d.disabled = true; d.textContent = "Açılıyor…"; x.textContent = "";
      try {
        const a = await uret(s, p), v = await coz(a, p);
        if (v) { anahtar = a; if (document.getElementById("kh").checked) await depo("readwrite", o => o.put(a, "a")).catch(() => {}); document.getElementById("nv").hidden = document.getElementById("ben").hidden = false; return tamam(v); }
        x.textContent = "Şifre yanlış. Ofisten aldığınız şifreyi yeniden yazın.";
      } catch { x.textContent = "Açılamadı. Telefonun tarayıcısını güncelleyip yeniden deneyin."; }
      d.disabled = false; d.textContent = "Aç";
    };
  });
  return {
    async al() {
      let p; try { const r = await fetch("ozet.json?t=" + Date.now(), { cache: "no-store" }); if (!r.ok) throw 0; p = await r.json(); } catch { throw new Error("Sayılar indirilemedi. İnternet bağlantınıza bakıp yeniden deneyin."); }
      if (p.durdu) { await depo("readwrite", o => o.delete("a")).catch(() => {}); throw new Error("Bu sayfa ofisten kapatıldı."); }
      const eski = anahtar || await depo("readonly", o => o.get("a")).catch(() => null), v = eski && await coz(eski, p);
      if (v) { anahtar = eski; return v; }
      return sor(p, eski ? "Şifre ofiste değiştirildi. Yenisini girin." : "");
    },
    async kilitle() { anahtar = null; await depo("readwrite", o => o.delete("a")).catch(() => {}); location.reload(); },
  };
})();

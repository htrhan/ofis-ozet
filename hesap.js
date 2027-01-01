"use strict";
// Gün gün özetten (csharp/YayinOzet.cs) seçilen aralığın sayıları: programdaki telefon ekranıyla (csharp/Telefon.cs) aynı sonuç. Günler o.bas'tan sayılır.
// Kişi sayısı (aranan, ulaşılan, söz) günlerin toplamı değildir: her kayıt [gün, aynı kişinin SONRAKİ günü, adet]; aralıktaki son kaydı sayılır, kimlik gönderilmez.
window.ozetHesap = (o, kurum, bas, bit) => {
  const gun = t => Math.round((Date.parse(t) - Date.parse(o.bas)) / 864e5), a = gun(bas), b = gun(bit), eski = gun(o.bugun) - 10, ic = g => g >= a && g <= b;
  const ks = o.kurumlar.filter(k => !kurum || k.ad === kurum), T = () => ({ adet: 0, tutar: 0 }), kat = (x, n, t) => { x.adet += n; x.tutar += t; };
  const m = { toplam: T(), giden: T(), bekleyen: T(), geciken: T(), geciken_kurum: [] }, sebepler = o.sebepler.map(s => ({ ...s, adet: 0 })), ar = { toplam: 0, aranan: 0 };
  const yeni = ad => ({ ad, arama: 0, aranan: 0, ulasilan: 0, soz: 0, soz_tl: 0, kapanan: 0, dosya: 0, yatan: 0, hedef: 0, vekalet: 0 }), top = { ...yeni("Toplam"), aramadan: 0, oranlar: [] }, kisi = {}, al = i => kisi[i] ||= yeni(o.kisiler[i]);
  const son = l => l.reduce((s, [g, n, c, tl]) => ic(g) && (n < 0 || n > b) ? [s[0] + c, s[1] + (tl || 0)] : s, [0, 0]);
  for (const k of ks) {
    const gec = T();
    for (const [g, n, t, gn, gt] of k.masraf) if (ic(g)) { kat(m.toplam, n, t); kat(m.giden, gn, gt); kat(m.bekleyen, n - gn, t - gt); if (g <= eski) kat(gec, n - gn, t - gt); }
    if (gec.adet) { kat(m.geciken, gec.adet, gec.tutar); m.geciken_kurum.push({ kurum: k.ad, ...gec }); }
    for (const [g, s, n] of k.dosya) { ar.toplam += n; if (ic(g)) ar.aranan += n; else sebepler[s].adet += n; }
    for (const [i, x] of [[-1, k.hepsi], ...Object.entries(k.kisi)]) {
      const n = x.arama.reduce((s, [g, c]) => ic(g) ? s + c : s, 0); if (!n) continue;
      const y = i < 0 ? top : al(i), [soz, tl] = son(x.soz); y.arama += n; y.aranan += son(x.aranan)[0]; y.ulasilan += son(x.ulasilan)[0]; y.soz += soz; y.soz_tl += tl;
    }
    for (const [g, i, tl] of k.hafta) if (a <= g + 6 && g <= b) { const p = tl * [0, 1, 2, 3, 4].filter(x => ic(g + x)).length / 5; al(i).hedef += p; top.hedef += p; }
    for (const [g, i, n, yatan, vek, kap] of k.gelen) if (ic(g)) { top.dosya += n; top.kapanan += kap; top.yatan += yatan; if (i >= 0) { top.aramadan += n; const y = al(i); y.dosya += n; y.kapanan += kap; y.yatan += yatan; y.vekalet += vek; } }
    for (const [g, h, vek] of k.kapanan) if (ic(g) && h.some(x => a <= x + 6 && x <= b)) top.vekalet += vek;
    if (k.oran && !top.oranlar.includes(k.oran)) top.oranlar.push(k.oran);
  }
  const yok = o.kisiler.indexOf("Kişi yazmıyor"), kisiler = Object.entries(kisi).sort(([i, x], [j, y]) => (+i === yok) - (+j === yok) || y.hedef - x.hedef || (x.ad < y.ad ? -1 : 1)).map(x => x[1]);
  return { masraf: m, ekip: { toplam: top, kisiler }, arama: { ...ar, sebepler: sebepler.filter(s => s.secenek || s.adet) } };
};

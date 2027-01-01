"use strict";
// Telefon ekranı. Sayılar programdan okunur (/api/telefon…, csharp/Telefon.cs); hiçbir şey telefonda saklanmaz, dışarı gönderilmez.
// Ofis dışındaki sayfada (DIS, dis.js) aynı ekranlar şifreli özetten çizilir: dosya numarası ve liste yoktur; aralığın sayılarını hesap.js toplar.
const DIS = window.DIS; let OZET = null;
let KURUM = [], BUGUN = "", BEN = { yerel: true }, V = {};
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, geri = n => { const d = new Date(BUGUN + "T12:00"); d.setDate(d.getDate() - n); return iso(d); };
const RENK = { "Numarası yok": ["k", "#ba1a1a"], "İtiraz": ["w", "#9a5b00"] }, renk = ad => RENK[ad] || ["", "var(--a)"];

const es = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";"), n = x => Number(x || 0).toLocaleString("tr-TR"), tl = x => (x || 0).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL", kr = x => tl((x || 0) / 100), tlk = x => n(Math.round(x)) + " TL";
const g = t => t.split("-").reverse().join("."), $ = i => document.getElementById(i), yz = (a, b) => b ? `%${Math.round(100 * a / b)}` : "–", gecen = t => Math.round((new Date(BUGUN) - new Date(t)) / 864e5);
const SEKME = { ozet: ["Ana Sayfa", "Kurumsal Yönetim", "Ana Sayfa", "M4 4h7v9H4zM13 4h7v5h-7zM13 12h7v8h-7zM4 16h7v4H4z"], masraf: ["Masraf Takip", "Kurumsal Yönetim", "Masraf", "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"], ekip: ["Agent Performans", "Kurumsal Yönetim", "Agent", "M4 13v-1a8 8 0 0 1 16 0v1M4 13h3v6H5a1 1 0 0 1-1-1zM20 13h-3v6h2a1 1 0 0 0 1-1z"],
  arama: ["Arama Planı", "Dosya İletişim Durumu", "Arama Planı", "M3 6h6l2 2h10v11H3zM3 11h18"], teslim: ["Kurum İşleyişi", "Teslim Günleri & Süreçler", "İşleyiş", "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4M9 14h6"] };
const YETKI = { masraf: "masraf", ekip: "agent", arama: "arama", teslim: "bilgi" }, olur = s => s === "ozet" || BEN.yerel || BEN.bolumler.includes(YETKI[s]);
let HAZIR = [], SON = "", sekme = "ozet", kurum = "", bas = "", bit = "", panel = false, ayrinti = false, ekle = false, hesap = false, sebep = "", kac = 3, suz = false, sira = 0, sonOkuma = 0;
const svg = y => `<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="${y}"/></svg>`, OK = "M7 10l5 5 5-5", TAKVIM = "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4", UNLEM = "M12 4L2.8 20h18.4zM12 10v5M12 17.6v.1";
const say = (ad, deger, sinif = "", alt = "") => `<div><span class="s">${ad}</span><b class="${sinif}">${deger}</b>${alt ? `<small class="${sinif}">${alt}</small>` : ""}</div>`, iz = (o, r) => `<div class="iz kalin"><i style="width:${Math.min(100, Math.round(o * 100))}%;background:${r || "var(--a)"}"></i></div>`;
const oranRenk = o => o >= 0.8 ? ["i", "#146c43"] : o >= 0.7 ? ["", "var(--a)"] : ["w", "#9a5b00"];
const kalan = x => x == null ? "" : x < 0 ? `${-x} gün geçti` : x === 0 ? "bugün" : `${x} gün kaldı`;
const kalem = x => `<section class="kalem"><div><h2>${es(x.no)} <b class="r ${x.gitti ? "i" : "k"}">${x.gitti ? "Gönderildi" : "Gönderilmedi"}</b></h2><p class="s">${es(x.kurum)} · ${es(x.daire)} · ${g(x.tarih)}<br>${es(x.tur)}</p></div><b>${kr(x.tutar)}</b></section>`;
const derdest = () => { const d = V.arama, yok = d.toplam - d.aranan; return { d, yok, kart: `<div class="kutular"><div>Aranan<b>${n(d.aranan)} (${yz(d.aranan, d.toplam)})</b></div><div>Aranmayan<b>${n(yok)} (${yz(yok, d.toplam)})</b></div></div>` }; };
const bos = m => `<section><p class="s">${m}</p></section>`;
const EKRAN = {
  ozet() {
    const m = V.masraf, A = V.ekip?.toplam, d = V.arama && derdest(), t = V.teslim?.teslim.find(x => x.tarih);
    return (m ? `<section class="koyu"><div class="u"><span>UYAP'ta Yapılan Masraf</span><b class="r">${es(kurum || "Tüm Kurumlar")}</b></div><p class="b">${kr(m.toplam.tutar)}</p><div class="iki">${say("Kuruma Gönderilen", kr(m.giden.tutar))}${say("Kuruma Gönderilmeyen", kr(m.bekleyen.tutar))}</div>
      <div class="u altc"><button data-e="ayrinti" aria-expanded="${ayrinti}"><u>Gönderilmeyen masrafların detayı</u>${svg(ayrinti ? "M7 14l5-5 5 5" : OK)}</button><button data-git="masraf">Tümü →</button></div></section>
    ${ayrinti ? `<section><div class="u"><h2>Gönderilmeyen Masraf Detayı</h2><span>${n(m.geciken.adet)} adet 10+ gün</span></div><div class="iki" style="margin-top:12px">${say("10+ gün geciken", kr(m.geciken.tutar), "kotu")}${say("0–9 gün bekleyen", kr(m.bekleyen.tutar - m.geciken.tutar))}</div>
      ${(m.bekleyenler || []).slice(0, 3).map(x => `<div class="kalem cizgi"><div><h2 style="font-size:14px">${es(x.no)} · ${es(x.kurum)}</h2><p class="s">${es(x.daire)} · ${gecen(x.tarih)} gündür bekliyor</p></div><b>${kr(x.tutar)}</b></div>`).join("")}${DIS ? "" : `<button class="gen" data-git="masraf" data-suz="1">Gönderilmeyenlerin Listesini Aç</button>`}</section>` : ""}
    ${m.geciken.adet ? `<section class="uyari tik" role="button" tabindex="0" data-git="masraf" data-suz="1">${svg(UNLEM)}<div><h2>10+ gün geciken masraflar</h2><p>${m.geciken_kurum.map(x => `${es(x.kurum)} kurumunda ${n(x.adet)} masraf (${kr(x.tutar)}) 10 gündür ya da daha uzun süredir gönderilmedi.`).join("<br>")}</p></div></section>` : ""}` : "") +
    (A || d || t ? `<p class="bas">Operasyon Özeti</p>` : "") +
    (A ? `<section class="tik" role="button" tabindex="0" data-git="ekip"><div class="u"><h2>${svg(SEKME.ekip[3])}Agent Performansı</h2>${A.hedef ? `<b class="hed">${yz(A.vekalet, A.hedef)} hedef</b>` : ""}</div>${A.hedef ? iz(A.vekalet / A.hedef) : ""}<div class="uc">${say("Arama", n(A.arama))}${say("Ödeme Sözü", n(A.soz))}<div><span class="s">Tahsilat</span><b>${n(A.dosya)} dosya</b><small class="iyi">${tlk(A.yatan)}</small></div></div></section>` : "") +
    (d ? `<section class="tik" role="button" tabindex="0" data-git="arama"><div class="u"><h2>${svg(SEKME.arama[3])}Derdest Dosyalar</h2><span>${n(d.d.toplam)} dosya</span></div>${d.kart}</section>` : "") +
    (t ? `<section class="tik" role="button" tabindex="0" data-git="teslim"><div class="u"><h2>Yaklaşan Teslim</h2><b class="hed ${t.kalan < 0 ? "kotu" : ""}">${g(t.tarih)} (${kalan(t.kalan)})</b></div><p class="s" style="margin-top:6px">${es(t.kurum)} — ${es(t.is)}.</p></section>` : "");
  },
  masraf() {
    const m = V.masraf, l = (suz ? m.bekleyenler : m.liste) || [], adet = suz ? m.bekleyen.adet : m.toplam.adet;
    return `<div class="iki kartli"><section><span class="s">UYAP'ta yapılan</span><b>${kr(m.toplam.tutar)}</b><small>${n(m.toplam.adet)} masraf</small></section><section><span class="s">Kuruma gönderilen</span><b class="iyi">${kr(m.giden.tutar)}</b><small>${n(m.giden.adet)} masraf</small></section></div>
    <section><div class="u"><h2>Gönderim Oranı</h2><b class="hed">${yz(m.giden.tutar, m.toplam.tutar)} gönderildi</b></div>${iz(m.toplam.tutar ? m.giden.tutar / m.toplam.tutar : 0, "#146c43")}<div class="u"><span class="kotu" style="text-align:left">Gönderilmeyen: ${kr(m.bekleyen.tutar)}</span><span>${n(m.geciken.adet)} adet 10+ gün</span></div></section>
    ${DIS ? `<p class="s orn">Masraf listesi ofisteki programdadır.</p>` : `<div class="cipler" style="margin-top:22px"><button data-e="hepsi" aria-pressed="${!suz}">Bütün masraflar</button><button data-e="gitmeyen" aria-pressed="${suz}">Gönderilmeyenler</button></div>
    ${l.slice(0, kac).map(kalem).join("") || bos(suz ? "Bu aralıkta gönderilmeyen masraf yok." : "Bu aralıkta masraf yok.")}
    ${l.length > kac ? `<button class="gen" data-e="daha">Daha fazla göster (${n(adet - kac)})</button>` : adet > l.length ? `<p class="s orn">İlk ${n(l.length)} masraf gösterildi. Hepsi için tarih aralığını daraltın.</p>` : ""}`}`;
  },
  ekip() {
    const A = V.ekip.toplam, l = V.ekip.kisiler;
    return `<section><div class="u"><span style="text-align:left">Vekalet Hedefi${A.oranlar.length === 1 ? ` · ayarda %${A.oranlar[0]}` : ""}</span><b class="hed">${A.hedef ? `${yz(A.vekalet, A.hedef)} (${n(Math.round(A.vekalet))} / ${tlk(A.hedef)})` : "Hazırlanmış liste yok"}</b></div>${A.hedef ? iz(A.vekalet / A.hedef) : ""}<div class="uc cizgi">${say("Aranan kişi", n(A.aranan))}${say("Ulaşılan", `${n(A.ulasilan)} (${yz(A.ulasilan, A.aranan)})`)}${say("Ödeme sözü", n(A.soz), "iyi")}</div></section>
    <div class="iki kartli"><section><span class="s">Ödeme sözü tutarı</span><b>${tlk(A.soz_tl)}</b></section><section><span class="s">Tahsilat gelen dosya</span><b class="iyi">${n(A.dosya)} dosya</b><small>${n(A.aramadan)} tanesi aramadan · ${tlk(A.yatan)} yatan</small></section></div>
    <p class="bas">Temsilci Bazlı Performans</p>${l.map(a => { const o = a.hedef ? a.vekalet / a.hedef : 0, [r, c] = oranRenk(o); return `<section><div class="u"><div><h2>${es(a.ad)}</h2><p class="s">${n(a.arama)} arama · ${n(a.ulasilan)} ulaşma</p></div>${a.hedef ? `<b class="r ${r}">${yz(a.vekalet, a.hedef)} hedef</b>` : ""}</div>${a.hedef ? iz(o, c) : ""}<div class="iki ufak">${say("Vekalet hedefi", a.hedef ? tlk(a.hedef) : "–")}${say("Kazandırdığı vekalet", tlk(a.vekalet), "iyi")}</div><div class="iki cizgi ufak">${say("Kapanan dosya", `${n(a.kapanan)} dosya`, "iyi")}${say("Ödeme sözü", `${n(a.soz)} · ${tlk(a.soz_tl)}`)}</div></section>`; }).join("") || bos("Bu aralıkta arama yok.")}`;
  },
  arama() {
    const { d, yok, kart } = derdest(), sec = d.sebepler.find(x => x.ad === sebep), ornek = DIS ? [] : sec ? sec.dosya.map(x => [x, sec]) : d.sebepler.filter(x => x.dosya.length).map(x => [x.dosya[0], x]);
    return `<section><div class="u"><h2>Toplam Derdest Dosya</h2><b class="hed" style="font-size:17px">${n(d.toplam)}</b></div>${d.toplam ? `<div class="cubuk" role="img" aria-label="${n(d.aranan)} dosya arandı"><i class="bi" style="flex:${d.aranan}"></i><i class="bu" style="flex:${yok}"></i></div>` : ""}${kart}</section>
    <section><div class="u"><h2>Aranmayan Dosya Sebepleri</h2><span>${n(yok)} dosya</span></div>${d.sebepler.map(x => `<button class="tur sec" ${DIS ? "disabled" : `data-s="${es(x.ad)}" aria-expanded="${x.ad === sebep}"`}><p><span>${es(x.ad)}</span><b>${n(x.adet)} (${yz(x.adet, yok)})</b></p>${iz(yok ? x.adet / yok : 0, x.secenek ? renk(x.ad)[1] : "#73777f")}</button>`).join("")}
      ${!(BEN.yerel || BEN.yaz) ? "" : ekle ? `<div class="ekle"><input id="yeni" maxlength="40" placeholder="Yeni sebep, ör. Vefat" aria-label="Yeni sebep"><button class="gen dolu" data-e="kaydet">Ekle</button></div><p class="kotu" id="ehata" role="alert" style="font-size:13px"></p>` : `<button class="gen" data-e="ekle">+ Seçenek ekle</button>`}</section>
    ${DIS ? "" : `<p class="bas">${sec ? es(sec.ad) : "Örnek Aranmayan Dosyalar"}</p>${ornek.map(([x, s]) => `<section class="kalem"><div><h2>${es(x.no)}</h2><p class="s">${es(x.kurum)} · ${es(x.daire)}</p></div>${sec ? "" : `<span class="r ${s.secenek ? renk(s.ad)[0] : ""}">${es(s.ad.split(" (")[0])}</span>`}</section>`).join("") || bos("Dosya yok.")}`}
    ${sec && sec.adet > sec.dosya.length ? `<p class="s orn">${n(sec.adet)} dosyanın ilk ${n(sec.dosya.length)} tanesi.</p>` : ""}`;
  },
  teslim() {
    const yazi = m => { let o = "", li = "", tip = ""; const kapat = () => { if (li) o += `<${tip}>${li}</${tip}>`; li = ""; };
      for (const s of m.split("\n").map(x => x.trim()).filter(Boolean)) { const x = s.match(/^(?:(-)|\d+\.)\s+(.*)$/); if (x) { const t = x[1] ? "ul" : "ol"; if (t !== tip) kapat(); tip = t; li += `<li>${es(x[2])}</li>`; } else { kapat(); o += s.startsWith("Not:") ? `<p class="not">${es(s)}</p>` : `<p style="margin-top:8px">${es(s)}</p>`; } }
      kapat(); return o; };
    return V.teslim.teslim.map(x => `<section><div class="u"><h2>Teslim Günleri</h2><b class="r ${x.durum === "gecti" ? "k" : x.durum === "yakin" ? "w" : ""}">${x.durum === "gecti" ? "Günü geçti" : x.durum === "yakin" ? "Yaklaştı" : "Sırada"}</b></div><div class="u" style="margin:6px 0"><b class="hed" style="font-size:18px">${x.tarih ? g(x.tarih) : "Günü belli değil"}</b><span>${kalan(x.kalan)}</span></div><p>${es(x.kurum)} — ${es(x.is)}</p></section>`).join("") +
      V.teslim.yazilar.map(x => `<section><div class="u"><h2><b class="r">${es(x.kurum)}</b> ${es(x.baslik)}</h2><span>${g(x.tarih)}</span></div>${yazi(x.metin)}</section>`).join("") || bos("Bu kurum için yazılı konu yok.");
  },
};
function suzgec() {
  const k = `<select id="fk" aria-label="Kurum"><option value="">Tüm Kurumlar</option>${KURUM.map(x => `<option ${x === kurum ? "selected" : ""}>${es(x)}</option>`).join("")}</select>`;
  return `<div class="suz">${k}<button id="tarih" data-e="panel" aria-expanded="${panel}">${svg(TAKVIM)}<span>${bas.slice(0, 4) === bit.slice(0, 4) ? `${g(bas).slice(0, 5)} – ${g(bit)}` : `${g(bas.slice(2))} – ${g(bit.slice(2))}`}</span>${svg(OK)}</button></div>
    ${panel ? `<section class="tarihler"><div class="cipler">${HAZIR.map(([ad, a, b]) => `<button data-a="${a}|${b}" aria-pressed="${a === bas && b === bit}">${ad}</button>`).join("")}</div><div class="iki"><label>Başlangıç<input type="date" id="t1" value="${bas}" ${OZET ? `min="${OZET.bas}"` : ""} max="${SON}"></label><label>Bitiş<input type="date" id="t2" value="${bit}" ${OZET ? `min="${OZET.bas}"` : ""} max="${SON}"></label></div><p class="kotu" id="thata" role="alert"></p><button class="gen dolu" data-e="uygula">Aralığı Uygula</button></section>` : ""}`;
}
const hesapKart = () => DIS ? `<section><h2>Bu telefon</h2><p class="s">Kilitlerseniz sayfa yeniden şifre sorar.</p><button class="gen" data-e="kilit">Telefonu kilitle</button></section>` : `<section><h2>${BEN.yerel ? "Bu bilgisayar" : es(BEN.ad)}</h2><button class="gen" data-e="tam">Bilgisayar ekranını aç</button>${BEN.yerel ? "" : `<button class="gen" data-e="sifre">Şifremi değiştir</button><button class="gen" data-e="cik">Çıkış yap</button>`}</section>`;
function ciz() {
  const [ad, alt] = SEKME[sekme], hazir = V.anahtar && (sekme === "ozet" || V[sekme]); $("ad").textContent = ad; $("z").textContent = OZET ? `Son güncelleme: ${g(OZET.zaman.slice(0, 10))} ${OZET.zaman.slice(11)}` : `Ofis Takip · ${alt}`; $("ben").setAttribute("aria-expanded", hesap);
  $("m").innerHTML = (hesap ? hesapKart() : "") + (V.hata ? `<section class="uyari" role="alert">${svg(UNLEM)}<div><h2>${es(V.hata)}</h2><button class="gen" data-e="yenile">Yeniden dene</button></div></section>` : "") + (OZET?.ornek ? `<section class="uyari" role="note">${svg(UNLEM)}<div><h2>Örnek sayılar</h2><p>Bu sayılar gerçek değildir.</p></div></section>` : "") + (BUGUN ? suzgec() : "") + (hazir ? EKRAN[sekme]() || bos("Görebileceğiniz bir bölüm yok. Yetkiyi yönetici verir.") : V.hata ? "" : `<p class="s orn">Kayıtlar okunuyor…</p>`);
  $("nv").firstElementChild.innerHTML = Object.entries(SEKME).filter(([k]) => olur(k)).map(([k, [, , kisa, yol]]) => `<button data-t="${k}" ${k === sekme ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${yol}"/></svg>${kisa}</button>`).join("");
}
async function istek(yol, veri) {
  let r; try { r = await fetch(yol, veri && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(veri) }); } catch { throw new Error("Ana bilgisayara ulaşılamıyor. Ofis Wi-Fi'ına bağlı olduğunuza ve programın açık olduğuna bakın."); }
  if (r.status === 401) { location.replace("/giris"); return new Promise(() => {}); }
  const v = await r.json().catch(() => ({})); if (!r.ok) throw new Error(v.hata || "Kayıtlar okunamadı."); return v;
}
// Seçilen kurum ve aralığın bütün bölümlerini birlikte okur; sonradan başlayan okuma öncekinin yerine geçer.
async function oku() {
  if (DIS) {
    const bugun = new Date(iso(new Date()));
    const teslim = OZET.teslim.filter(x => !kurum || x.kurum === kurum).map(x => { const s = x.tarih ? Math.round((new Date(x.tarih) - bugun) / 864e5) : null; return { ...x, kalan: s, durum: s == null ? "" : s < 0 ? "gecti" : s <= 3 ? "yakin" : "" }; });
    V = { ...ozetHesap(OZET, kurum, bas, bit), teslim: { teslim, yazilar: [] }, anahtar: "ozet" }; sonOkuma = Date.now(); return ciz();
  }
  const no = ++sira, q = `?bas=${bas}&bit=${bit}&kurum=${encodeURIComponent(kurum)}`; $("m").classList.add("bekle");
  try {
    const p = Object.entries({ masraf: "masraf", ekip: "ekip", arama: "arama", teslim: "isleyis" }).filter(([k]) => olur(k)).map(async ([k, y]) => [k, await istek(`/api/telefon/${y}${q}`)]), v = Object.fromEntries(await Promise.all(p));
    if (no !== sira) return; V = { ...v, anahtar: q }; sonOkuma = Date.now();
  } catch (e) { if (no !== sira) return; V = { hata: e.message }; } // eski sayılar yeni seçimin sayısı sanılmasın
  $("m").classList.remove("bekle"); if (ekle && $("yeni")?.value) return; ciz();
}
function araliklar() {
  const ay1 = BUGUN.slice(0, 8) + "01", son = iso(new Date(+BUGUN.slice(0, 4), +BUGUN.slice(5, 7) - 1, 0));
  const pzt = (new Date(BUGUN + "T12:00").getDay() + 6) % 7; SON = geri(pzt - 6); // hafta pazara kadar: hedef haftanın tamamınındır
  HAZIR = [["Bu Hafta", geri(pzt), SON], ["Geçen Hafta", geri(pzt + 7), geri(pzt + 1)], ["Bu Ay", ay1, BUGUN], ["Geçen Ay", son.slice(0, 8) + "01", son], ["Son 7 Gün", geri(6), BUGUN]]; if (!bas) [, bas, bit] = HAZIR[0];
}
async function basla() {
  if (DIS) {
    try { OZET = await DIS.al(); } catch (e) { V = { hata: e.message }; return ciz(); }
    BEN = { yerel: false, yaz: false, bolumler: ["masraf", "agent", "arama", "bilgi"] }; KURUM = OZET.kurumlar.map(k => k.ad); if (!KURUM.includes(kurum)) kurum = "";
    if (BUGUN !== OZET.bugun) { BUGUN = OZET.bugun; bas = ""; } araliklar(); return oku();
  }
  try { let b; [BEN, b] = await Promise.all([istek("/api/ben"), istek("/api/telefon")]); KURUM = b.kurumlar; if (BUGUN !== b.bugun) { BUGUN = b.bugun; bas = ""; } }
  catch (e) { V = { hata: e.message }; return ciz(); }
  araliklar();
  ciz(); await oku();
}
document.onclick = async e => {
  const t = e.target.closest("[data-t],[data-git],[data-a],[data-e],[data-s]"); if (!t) return; const d = t.dataset;
  if (d.t || d.git) { sekme = d.t || d.git; panel = hesap = ekle = false; suz = !!d.suz; kac = 3; sebep = ""; scrollTo(0, 0); }
  else if (d.s) sebep = sebep === d.s ? "" : d.s;
  else if (d.a) { [bas, bit] = d.a.split("|"); panel = false; ciz(); return oku(); }
  else if (d.e === "panel") panel = !panel;
  else if (d.e === "ben") { hesap = !hesap; scrollTo(0, 0); }
  else if (d.e === "yenile") return BUGUN ? oku() : basla();
  else if (d.e === "kilit") return DIS.kilitle();
  else if (d.e === "tam") return location.assign("/?tam=1");
  else if (d.e === "sifre") return location.assign("/giris#sifre");
  else if (d.e === "cik") { try { await istek("/api/cikis", {}); location.replace("/giris"); } catch (x) { V = { hata: x.message }; ciz(); } return; }
  else if (d.e === "hepsi" || d.e === "gitmeyen") { suz = d.e === "gitmeyen"; kac = 3; }
  else if (d.e === "daha") kac += 20;
  else if (d.e === "ekle") { ekle = true; ciz(); $("yeni").focus(); return; }
  else if (d.e === "kaydet") {
    const ad = $("yeni").value.trim(); if (!ad) { $("ehata").textContent = "Seçeneğin adını yazın."; return; }
    t.disabled = true; try { await istek("/api/neden/ekle", { ad }); } catch (x) { t.disabled = false; $("ehata").textContent = x.message; return; }
    ekle = false; return oku();
  }
  else if (d.e === "ayrinti") ayrinti = !ayrinti;
  else if (d.e === "uygula") { const a = $("t1").value, b = $("t2").value; if (!a || !b || a > b) { $("thata").textContent = "Başlangıç günü bitişten sonra olamaz."; return; } if (OZET && (a < OZET.bas || b > SON)) { $("thata").textContent = `${g(OZET.bas)} ile ${g(SON)} arasında seçin.`; return; } bas = a; bit = b; panel = false; ciz(); return oku(); }
  ciz();
};
document.onkeydown = e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches("section[role=button]")) { e.preventDefault(); e.target.click(); } };
document.onchange = e => { if (e.target.id === "fk") { kurum = e.target.value; kac = 3; oku(); } };
document.addEventListener("visibilitychange", () => { if (!document.hidden && BUGUN && Date.now() - sonOkuma > 6e4) basla(); }); // telefon yeniden açılınca sayılar tazelenir
basla();

import { repolariAl, ornek, istatistik } from "./data.js";
import { sahneKur } from "./city.js";

const $ = id => document.getElementById(id);
let gece = true, sehirler = [], oynatma = null;
const sahne = sahneKur($("sahne"), detayGoster);

function goster(yeni) {
  sehirler = yeni;
  durdur();
  $("surgu").value = 1000;
  zamanAyarla();
  sahne.kur(sehirler);
}

function zamanAyarla() {
  const simdi = Date.now();
  const ilk = Math.min(simdi, ...sehirler.flatMap(s => s.binalar.map(b => b.olusum)));
  const t = ilk + (simdi - ilk) * ($("surgu").value / 1000);
  sahne.zaman(t);
  $("tarih").textContent = new Date(t).toLocaleDateString("tr-TR", { month: "long", year: "numeric" });
}

function durdur() {
  clearInterval(oynatma);
  oynatma = null;
  $("oynat").textContent = "▶ Büyümeyi izle";
}

$("oynat").onclick = () => {
  if (oynatma) return durdur();
  if (+$("surgu").value >= 1000) $("surgu").value = 0;
  $("oynat").textContent = "⏸ Duraklat";
  oynatma = setInterval(() => {
    $("surgu").value = +$("surgu").value + 4;
    zamanAyarla();
    if (+$("surgu").value >= 1000) durdur();
  }, 50);
};
$("surgu").oninput = () => { durdur(); zamanAyarla(); };

function detayGoster(b) {
  const baslik = document.createElement(b.url ? "a" : "strong");
  baslik.textContent = b.ad;
  if (b.url) { baslik.href = b.url; baslik.target = "_blank"; }
  const dil = b.dil === "diger" ? "Dil belirsiz" : b.dil;
  const commit = b.commitler ? ` | son ${b.commitler.length} commit` : "";
  $("detay").replaceChildren(baslik, ` | ${dil} | ★ ${b.yildiz}${commit}`);
}

async function kurSehir(adlar) {
  $("durum").textContent = "Şehir inşa ediliyor…";
  try {
    goster(await Promise.all(adlar.map(async ad => ({ ad, binalar: await repolariAl(ad) }))));
    const [a, b] = sehirler.map(s => ({ ad: s.ad, ...istatistik(s.binalar) }));
    const ozet = x => `${x.ad}: ${x.unvan}, ${x.puan} puan`;
    $("durum").textContent = !b ? ozet(a)
      : `${ozet(a)} / ${ozet(b)}. ${a.puan === b.puan ? "Berabere!" : "Kazanan: " + (a.puan > b.puan ? a.ad : b.ad)}`;
    history.replaceState(null, "", "?" + new URLSearchParams(adlar.map(x => ["u", x])));
  } catch (e) {
    $("durum").textContent = e.message;
  }
}

$("form").onsubmit = e => {
  e.preventDefault();
  kurSehir([$("ad1").value.trim(), $("ad2").value.trim()].filter(Boolean));
};
$("gece").onclick = () => {
  gece = !gece;
  document.body.classList.toggle("gunduz", !gece);
  $("gece").textContent = gece ? "Gündüze geç" : "Geceye geç";
  sahne.tema(gece);
};
$("indir").onclick = () => {
  const a = document.createElement("a");
  a.href = sahne.resim();
  a.download = "kod-sehri.png";
  a.click();
};
$("paylas").onclick = async () => {
  try { await navigator.clipboard.writeText(location.href); $("durum").textContent = "Bağlantı kopyalandı."; }
  catch { $("durum").textContent = "Bağlantıyı adres çubuğundan kopyalayabilirsin."; }
};

goster([{ ad: "Örnek Şehir", binalar: ornek() }]);
const adlar = new URLSearchParams(location.search).getAll("u").slice(0, 2);
if (adlar.length) kurSehir(adlar);
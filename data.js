export const RENKLER = { JavaScript: "#f4c430", TypeScript: "#3b82c4", Python: "#4caf7d", HTML: "#e8673c", CSS: "#8a63d2", Java: "#b5523b", "C#": "#2f9e6e", "C++": "#d6598c", Go: "#35b7c9", diger: "#9aa3b5" };

export function binaYap(repo, simdi = Date.now()) {
  const gun = (simdi - new Date(repo.pushed_at)) / 864e5;
  return {
    ad: repo.name,
    dil: repo.language || "diger",
    yildiz: repo.stargazers_count || 0,
    url: repo.html_url,
    tamAd: repo.full_name,
    olusum: +new Date(repo.created_at || repo.pushed_at),
    son: +new Date(repo.pushed_at),
    commitler: null,
    // Büyük repo yüksek bina olur; logaritma dev repoların ekranı taşırmasını önler.
    boy: Math.round(24 + Math.log2((repo.size || 0) + 1) * 11),
    isik: gun < 30 ? 0.9 : gun < 180 ? 0.5 : 0.1,
  };
}

export function istatistik(binalar) {
  const say = {};
  for (const b of binalar) say[b.dil] = (say[b.dil] || 0) + 1;
  const dil = Object.keys(say).sort((a, b) => say[b] - say[a])[0] || "diger";
  const yildiz = binalar.reduce((t, b) => t + b.yildiz, 0);
  const puan = binalar.reduce((t, b) => t + b.boy + b.isik * 50 + b.yildiz * 10, 0);
  const unvan = puan > 5000 ? "Metropol" : puan > 2000 ? "Büyükşehir" : puan > 600 ? "Kasaba" : "Köy";
  return { sayi: binalar.length, yildiz, dil, puan: Math.round(puan), unvan };
}

export async function repolariAl(ad) {
  const y = await fetch(`https://api.github.com/users/${encodeURIComponent(ad)}/repos?per_page=100&sort=pushed`);
  if (y.status === 404) throw new Error(`"${ad}" bulunamadı. Yazımı kontrol et.`);
  if (!y.ok) throw new Error("GitHub yanıt vermedi ya da istek sınırı doldu. Biraz sonra dene.");
  const binalar = (await y.json()).filter(r => !r.fork).map(r => binaYap(r));
  // İstek sınırı için yalnızca en güncel 15 reponun commit geçmişi alınır.
  await Promise.all(binalar.slice(0, 15).map(async b => {
    try {
      const c = await fetch(`https://api.github.com/repos/${b.tamAd}/commits?per_page=100`);
      if (c.ok) b.commitler = (await c.json()).map(x => +new Date(x.commit.author.date));
    } catch { /* geçmiş alınamazsa tarih aralığı kullanılır */ }
  }));
  return binalar;
}

export const ornek = () => Array.from({ length: 24 }, (_, i) => binaYap({
  name: `ornek-proje-${i + 1}`,
  language: Object.keys(RENKLER)[i % 9],
  size: (i * 7919) % 9000,
  stargazers_count: (i * 13) % 7,
  created_at: new Date(Date.now() - (((i * 47) % 400) + 100 + i * 30) * 864e5),
  pushed_at: new Date(Date.now() - ((i * 47) % 400) * 864e5),
}));

// t anındaki yükseklik: repo henüz yoksa 0, sonra commit sayısıyla birlikte büyür.
export function boyAt(b, t) {
  if (t < b.olusum) return 0;
  const oran = b.commitler?.length
    ? b.commitler.filter(c => c <= t).length / b.commitler.length
    : Math.min(1, (t - b.olusum) / Math.max(1, b.son - b.olusum));
  return b.boy * (0.15 + 0.85 * oran);
}
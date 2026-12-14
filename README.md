# 🏙️ Kod Şehri

GitHub profilin bir şehir olsaydı nasıl görünürdü?

**Canlı demo:** https://KULLANICI_ADIN.github.io/kod-sehri/

| Şehirde | GitHub'da |
|---|---|
| Bina yüksekliği | Repo boyutu, zaman içinde commit sayısı |
| Bina rengi | Programlama dili |
| Yanan pencereler | Son güncelleme zamanı |
| Altın çatı | Yıldız almış repo |

## Özellikler
- İki kullanıcıyı karşılaştırma
- Gece ve gündüz görünümü
- PNG görüntü indirme
- Three.js ile 3D gezinme (sürükle, yaklaş, W A S D)
- Commit geçmişine göre büyüme animasyonu
- Paylaşılabilir bağlantı: `?u=ad1&u=ad2`

## Yerelde çalıştırma
`npm start` (ES modülleri kullandığı için dosyaya çift tıklamak yetmez). Testler: `npm test`

## Sınırlar
En son güncellenen 100 repo alınır, fork'lar sayılmaz. Commit geçmişi en güncel 15 repo için (repo başına son 100 commit) okunur; diğerleri tarih aralığına göre büyür. Girişsiz GitHub API saatte 60 isteğe izin verir.

## Lisans
MIT
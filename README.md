# 🌤️ Hava Durumu

Şehir adını yaz, anlık hava durumuna ve önümüzdeki 12 saatlik tahmine bak, **dışarı çıkmak için en iyi saat aralığını** gör. Yağmur ya da güneş fark etmez, uygulama güne göre açık hava ve kapalı mekân önerileri sunar.

🔗 **Canlı demo:** https://tasdemirfunda.github.io/weather-app/
git clone https://github.com/tasdemirfunda/weather-app.git
cd weather-app

![Masaüstü görünümü](screenshots/desktop.png)

<p>
  <img src="screenshots/mobile.png" alt="Mobil görünüm" width="260" />
</p>

## Özellikler

- 🔍 **Şehir arama:** Dünyadaki şehirler aranabilir, Türkçe şehir adları desteklenir
- 🌡️ **Anlık durum:** Sıcaklık, hissedilen sıcaklık, rüzgâr, nem, basınç, günün en düşük ve en yüksek değeri
- ⏱️ **Saatlik tahmin:** Önümüzdeki 12 saat için sıcaklık, hava durumu ikonu ve yağış ihtimali
- ✅ **En iyi saat hesabı:** Dışarı çıkmaya uygun en uzun saat aralığı bulunur ve tahmin kartlarında işaretlenir
- 🏛️ **Günün önerileri:** Hava durumuna göre açık hava ve kapalı mekân planları, yakındaki yerlerle birlikte
- 🕘 **Son aranan şehirler:** Tarayıcıda (`localStorage`) saklanır, sayfa yenilense de kalır
- 📱 **Responsive tasarım:** Masaüstü ve mobilde çalışır

## Kullanılan teknolojiler

| Alan | Teknoloji |
| --- | --- |
| Arayüz | HTML5, CSS3 (Grid, Flexbox) |
| Mantık | Vanilla JavaScript (`async/await`, `fetch`) |
| Hava verisi | [Open-Meteo Forecast API](https://open-meteo.com/) |
| Şehir araması | [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) |
| Fotoğraf ve yakın yerler | [Wikipedia API](https://www.mediawiki.org/wiki/API:Main_page) |

Hiçbir kütüphane, framework ya da API anahtarı gerekmez.

## Nasıl çalışıyor?

### "En iyi saat" nasıl bulunuyor?

Bir saat aşağıdaki koşulların **hepsini** sağlıyorsa "dışarıya uygun" sayılır:

- Sıcaklık 12 ile 28 °C arasında
- Yağış ihtimali en fazla %30
- Hava açık, az bulutlu, parçalı bulutlu ya da kapalı (hava kodu 0–3)

Sonra 12 saatlik liste taranır ve **art arda gelen uygun saatlerin en uzun bloğu** seçilir. Sonuç hem üstteki karta hem tahmin listesine yansır. Mantık `app.js` içindeki `isSuitable` ve `findBestRange` fonksiyonlarında.

### Veri akışı

1. Kullanıcının yazdığı şehir geocoding API ile koordinata çevrilir.
2. Koordinatlarla Open-Meteo'dan anlık ve saatlik veri çekilir.
3. Veri ekrana yazılır, uygun saatler hesaplanır.
4. Wikipedia'dan şehir fotoğrafı ve yakındaki yerler yüklenir.

## Bilgisayarında çalıştırma

```bash
git clone https://github.com/KULLANICI_ADI/REPO_ADI.git
cd REPO_ADI
```

Ardından `index.html` dosyasını tarayıcıda aç. Kurulum ya da build adımı yok.

## Proje yapısı

```
├── index.html    # Sayfa iskeleti
├── style.css     # Tasarım ve mobil uyumluluk
├── app.js        # API çağrıları, hesaplamalar, ekrana yazma

```

## Geliştirme notu

Bu proje,  JavaScript pratiği yapmak için geliştirildi. Temel yapıyı (API çağrıları, arama akışı, son aranan şehirler) kendim yazdım. Tasarımı koda dökerken ve bazı özellikleri eklerken bir AI asistanından yardım aldım. Kodu inceleyip kendi projemin üzerinde düzenledim.




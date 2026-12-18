const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const statusMessage = document.getElementById("status-message");
const resultBox = document.getElementById("result-box");
const quickCities = document.getElementById("quick-cities");
const recentCitiesList = document.getElementById("recent-cities-list");
const submitButton = document.getElementById("submit-button");
const cityName = document.getElementById("city-name");
const currentTemp = document.getElementById("current-temp");
const heroWind = document.getElementById("hero-wind");
const heroFeelsLike = document.getElementById("hero-feels-like");
const heroHumidity = document.getElementById("hero-humidity");
const heroPressure = document.getElementById("hero-pressure");
const heroMinMaxTemp = document.getElementById("hero-min-max-temp");
const forecastCity = document.getElementById("forecast-city");
const forecastList = document.getElementById("forecast-list");
const heroCondition = document.getElementById("hero-condition");
const heroIcon = document.getElementById("hero-icon");
const heroLocation = document.getElementById("hero-location");
const heroCity = document.getElementById("hero-city");
const heroPlace = document.getElementById("hero-place");
const heroPhoto = document.querySelector(".hero-photo");
const heroBestTime = document.getElementById("hero-best-time");
const suitabilityRange = document.getElementById("suitability-range");
const suitabilityBadge = document.getElementById("suitability-badge-button");
const outdoorTime = document.getElementById("outdoor-time");
const outdoorTitle = document.getElementById("outdoor-title");
const outdoorText = document.getElementById("outdoor-text");
const indoorTime = document.getElementById("indoor-time");
const indoorTitle = document.getElementById("indoor-title");
const indoorText = document.getElementById("indoor-text");
const outdoorList = document.getElementById("outdoor-list");
const indoorList = document.getElementById("indoor-list");
const activitiesSub = document.getElementById("activities-sub");

const weatherCodes = {
  0: { text: "Açık", icon: "☀️" },
  1: { text: "Çoğunlukla açık", icon: "🌤️" },
  2: { text: "Parçalı bulutlu", icon: "⛅" },
  3: { text: "Kapalı", icon: "☁️" },
  45: { text: "Sisli", icon: "🌫️" },
  48: { text: "Kırağılı sis", icon: "🌫️" },
  51: { text: "Hafif çisenti", icon: "🌦️" },
  53: { text: "Orta çisenti", icon: "🌦️" },
  55: { text: "Yoğun çisenti", icon: "🌦️" },
  56: { text: "Hafif donan çisenti", icon: "🌧️" },
  57: { text: "Yoğun donan çisenti", icon: "🌧️" },
  61: { text: "Hafif yağmur", icon: "🌧️" },
  63: { text: "Orta şiddette yağmur", icon: "🌧️" },
  65: { text: "Şiddetli yağmur", icon: "🌧️" },
  66: { text: "Hafif donan yağmur", icon: "🌧️" },
  67: { text: "Şiddetli donan yağmur", icon: "🌧️" },
  71: { text: "Hafif kar", icon: "🌨️" },
  73: { text: "Orta şiddette kar", icon: "🌨️" },
  75: { text: "Yoğun kar", icon: "❄️" },
  77: { text: "Kar taneleri", icon: "❄️" },
  80: { text: "Hafif sağanak", icon: "🌦️" },
  81: { text: "Orta şiddette sağanak", icon: "🌧️" },
  82: { text: "Şiddetli sağanak", icon: "⛈️" },
  85: { text: "Hafif kar sağanağı", icon: "🌨️" },
  86: { text: "Yoğun kar sağanağı", icon: "❄️" },
  95: { text: "Gök gürültülü fırtına", icon: "⛈️" },
  96: { text: "Hafif dolulu fırtına", icon: "⛈️" },
  97: { text: "Şiddetli fırtına", icon: "⛈️" },
  99: { text: "Şiddetli dolulu fırtına", icon: "⛈️" },
};

function round(value) {
  return Math.round(value);
}

let recentCities = JSON.parse(localStorage.getItem("recentCities")) || [];
renderRecentCities();

searchForm.addEventListener("reset", function () {
  updateActiveCity("");
  resultBox.hidden = true;
  statusMessage.textContent =
    "Şehir adı temizlendi. Lütfen yeni bir şehir adı girin.";
  cityInput.focus();
  cityName.textContent = "";
  currentTemp.textContent = "";
});

suitabilityBadge.addEventListener("click", function () {
  const first = forecastList.querySelector(".is-suitable");
  if (!first) {
    return;
  }
  first.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  forecastList.querySelectorAll(".is-suitable").forEach(function (card) {
    card.classList.remove("pulse");
    void card.offsetWidth;
    card.classList.add("pulse");
  });
});

searchForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  //form sayfayı yenilemesin diye preventDefault() kullanılır
  //JavaScript'te bir olay (event) gerçekleştiğinde tarayıcının
  //o olay için hazırladığı varsayılan (default) eylemi iptal etmek
  //için kullanılan bir yöntemdir

  const city = cityInput.value.trim();
  //trim kelimenin başında ve sonundaki boşlukları siler

  if (!city) {
    statusMessage.textContent = "Lütfen bir şehir adı girin.";
    return;
  }

  statusMessage.textContent = "Şehir aranıyor...";
  resultBox.hidden = true;

  let data;
  submitButton.disabled = true;
  submitButton.textContent = "Aranıyor...";
  try {
    data = await getCityWeather(city);
  } catch (error) {
    console.error(error);
    statusMessage.textContent =
      "Bağlantı hatası.Lütfen daha sonra tekrar deneyiniz.";
    return;
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Ara";
  }

  if (!data || data.temperature === null || data.temperature === undefined) {
    statusMessage.textContent = "Şehir bulunamadı veya sıcaklık alınamadı.";
    updateActiveCity("");
    return;
  }
  statusMessage.textContent = "";
  cityName.textContent = data.city;
  forecastCity.textContent = data.city;
  heroLocation.textContent = data.city;
  heroCity.textContent = data.city;

  const info = getCityInfo(data.city);
  heroPlace.textContent = info ? info.place : "";
  loadHeroPhoto(info ? info.heroTitle : data.city, data.city);

  renderForecast(data.hourly);
  const bestRange = findBestRange(data.hourly);
  renderActivities(data.city, data.hourly, bestRange, data.latitude, data.longitude);
  if (bestRange) {
    const rangeText = bestRange.start + " – " + bestRange.end;
    heroBestTime.textContent = rangeText;
    suitabilityRange.textContent = rangeText;
  } else {
    heroBestTime.textContent = "Uygun saat yok";
    suitabilityRange.textContent = "Yok";
  }
  currentTemp.textContent = round(data.temperature) + "°";

  heroFeelsLike.textContent = round(data.feelsLike) + "°";
  heroHumidity.textContent = data.humidity + "%";
  heroPressure.textContent = round(data.pressure) + " hPa";
  heroWind.textContent = round(data.wind) + " km/sa";
  heroMinMaxTemp.textContent = round(data.min) + "° / " + round(data.max) + "°";
  const condition = weatherCodes[data.weatherCode] || {
    text: "Bilinmiyor",
    icon: "❓",
  };
  heroCondition.textContent = condition.text;
  heroIcon.textContent = condition.icon;
  updateActiveCity(data.city);
  resultBox.hidden = false;

  addRecentCity(data.city);
  renderRecentCities();
});

async function findCity(city) {
  const url =
    "https://geocoding-api.open-meteo.com/v1/search?name=" +
    encodeURIComponent(city) +
    "&count=1&language=tr&format=json";

  const response = await fetch(url);
  if (!response.ok) {
    return null;
  }
  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    return null;
  }
  return data.results[0];
}

async function fetchWeather(latitude, longitude) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,surface_pressure,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min&hourly=temperature_2m,precipitation_probability,weather_code&forecast_hours=12&timezone=auto`;
  const response = await fetch(url);

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  if (!data.current) {
    return null;
  }
  const hourly = data.hourly.time.map(function (time, index) {
    return {
      time: time.slice(11, 16),
      temp: data.hourly.temperature_2m[index],
      rain: data.hourly.precipitation_probability[index],
      code: data.hourly.weather_code[index],
    };
  });

  return {
    temperature: data.current.temperature_2m,
    feelsLike: data.current.apparent_temperature,
    humidity: data.current.relative_humidity_2m,
    pressure: data.current.surface_pressure,
    wind: data.current.wind_speed_10m,
    weatherCode: data.current.weather_code,
    min: data.daily.temperature_2m_min[0],
    max: data.daily.temperature_2m_max[0],
    hourly: hourly,
  };
}

async function getCityWeather(city) {
  const location = await findCity(city);
  if (!location) {
    return null;
  }
  const weather = await fetchWeather(location.latitude, location.longitude);
  if (!weather) {
    return null;
  }
  return {
    city: location.name,
    latitude: location.latitude,
    longitude: location.longitude,
    temperature: weather.temperature,
    feelsLike: weather.feelsLike,
    humidity: weather.humidity,
    pressure: weather.pressure,
    wind: weather.wind,
    weatherCode: weather.weatherCode,
    min: weather.min,
    max: weather.max,
    hourly: weather.hourly,
  };
}

quickCities.addEventListener("click", function (event) {
  if (event.target.tagName === "BUTTON") {
    const city = event.target.textContent.trim();

    cityInput.value = city;
    searchForm.requestSubmit();
  }
});

recentCitiesList.addEventListener("click", function (event) {
  if (event.target.tagName !== "BUTTON") {
    return;
  }
  cityInput.value = event.target.textContent.trim();
  searchForm.requestSubmit();
});

function addRecentCity(city) {
  recentCities = recentCities.filter(function (record) {
    return record.toLocaleLowerCase("tr") !== city.toLocaleLowerCase("tr");
  });

  recentCities.unshift(city);
  if (recentCities.length > 4) {
    recentCities.pop();
  }

  localStorage.setItem("recentCities", JSON.stringify(recentCities));
}

function renderRecentCities() {
  recentCitiesList.innerHTML = "";

  recentCities.forEach(function (city) {
    const li = document.createElement("li");
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = city;

    li.appendChild(button);
    recentCitiesList.appendChild(li);
  });
}

function renderForecast(hourly) {
  forecastList.innerHTML = "";

  hourly.forEach(function (hour, index) {
    const li = document.createElement("li");
    li.className = "hour-card";
    if (index === 0) {
      li.classList.add("is-now");
    }

    const condition = weatherCodes[hour.code] || {
      text: "Bilinmiyor",
      icon: "❓",
    };

    const timeSpan = document.createElement("span");
    timeSpan.className = "hour-time";
    timeSpan.textContent = index === 0 ? "Şimdi" : hour.time;

    const iconSpan = document.createElement("span");
    iconSpan.className = "hour-icon";
    iconSpan.textContent = condition.icon;

    const tempSpan = document.createElement("span");
    tempSpan.className = "hour-temp";
    tempSpan.textContent = Math.round(hour.temp) + "°";

    const rainSpan = document.createElement("span");
    rainSpan.className = "hour-rain";
    rainSpan.textContent = "💧 %" + hour.rain;

    li.appendChild(timeSpan);
    li.appendChild(iconSpan);
    li.appendChild(tempSpan);
    li.appendChild(rainSpan);

    forecastList.appendChild(li);

    if (isSuitable(hour)) {
      li.classList.add("is-suitable");
    }
  });
}

function updateActiveCity(city) {
  quickCities.querySelectorAll("button").forEach(function (button) {
    if (
      button.textContent.trim().toLocaleLowerCase("tr") ===
      city.trim().toLocaleLowerCase("tr")
    ) {
      button.classList.add("active");
    } else {
      button.classList.remove("active");
    }
  });
}

function isSuitable(hour) {
  return (
    hour.temp >= 12 &&
    hour.temp <= 28 &&
    hour.rain <= 30 &&
    [0, 1, 2, 3].includes(hour.code)
  );
}
function findBestRange(hourly) {
  let best = null;
  let current = null;

  hourly.forEach(function (hour, index) {
    if (isSuitable(hour)) {
      if (!current) {
        current = { startIndex: index, endIndex: index };
      } else {
        current.endIndex = index;
      }

      if (
        !best ||
        current.endIndex - current.startIndex >
        best.endIndex - best.startIndex
      ) {
        best = { startIndex: current.startIndex, endIndex: current.endIndex };
      }
    } else {
      current = null;
    }
  });

  if (!best) {
    return null;
  }

  const startText = hourly[best.startIndex].time;
  const lastHour = Number(hourly[best.endIndex].time.slice(0, 2));
  const endText = String((lastHour + 1) % 24).padStart(2, "0") + ":00";

  return { start: startText, end: endText };
}


// Her şehir için elle seçilmiş yerler.
// wiki: Wikipedia sayfa başlığı (görsel buradan çekilir)
// period: önerilen zaman dilimi -> morning (sabah), afternoon (öğleden sonra), evening (akşam), any (gün boyu)
const cityData = {
  istanbul: {
    heroTitle: "Kız Kulesi",
    place: "Kız Kulesi · Üsküdar",
    outdoor: [
      { name: "Moda Sahili", wiki: "Moda, Kadıköy", period: "afternoon", desc: "Deniz kenarında yürüyüş ve çay molası." },
      { name: "Emirgan Korusu", wiki: "Emirgan Korusu", period: "morning", desc: "Geniş yeşil alanda sakin bir sabah yürüyüşü." },
      { name: "Galata Kulesi", wiki: "Galata Kulesi", period: "evening", desc: "Gün batımında Haliç ve tarihi yarımada manzarası." },
      { name: "Sultanahmet Meydanı", wiki: "Sultanahmet Meydanı", period: "any", desc: "Ayasofya ve Sultanahmet Camii arasında açık hava turu." },
    ],
    indoor: [
      { name: "İstanbul Modern", wiki: "İstanbul Modern", period: "any", desc: "Boğaz kıyısında modern ve çağdaş sanat sergileri." },
      { name: "Yerebatan Sarnıcı", wiki: "Yerebatan Sarnıcı", period: "any", desc: "Yağmurdan etkilenmeyen, serin ve atmosferik bir tarihi mekân." },
      { name: "Kapalıçarşı", wiki: "Kapalıçarşı", period: "any", desc: "Çatı altında binlerce dükkân, alışveriş ve çay molası." },
    ],
  },
  bursa: {
    heroTitle: "Bursa",
    place: "Bursa",
    outdoor: [
      { name: "Uludağ", wiki: "Uludağ", period: "morning", desc: "Doğa yürüyüşü ve dağ havası için sabah saatleri." },
      { name: "Cumalıkızık", wiki: "Cumalıkızık", period: "afternoon", desc: "Osmanlı dönemi köy dokusunda taş sokaklarda gezinti." },
      { name: "Bursa Botanik Parkı", wiki: "Botanik Parkı (Bursa)", period: "any", desc: "Yeşil alanda yürüyüş ve piknik için rahat bir park." },
    ],
    indoor: [
      { name: "Ulu Cami", wiki: "Bursa Ulu Camii", period: "any", desc: "Bursa'nın simgesi, hat sanatıyla bilinen büyük cami." },
      { name: "Koza Han", wiki: "Koza Han", period: "any", desc: "İpek ticaretinin merkezi, avlusunda çay içilen tarihi han." },
      { name: "Bursa Kent Müzesi", wiki: "Bursa Kent Müzesi", period: "any", desc: "Şehrin tarihini anlatan kapalı alan müzesi." },
    ],
  },
  ankara: {
    heroTitle: "Anıtkabir",
    place: "Anıtkabir · Çankaya",
    outdoor: [
      { name: "Anıtkabir", wiki: "Anıtkabir", period: "any", desc: "Geniş meydanlar ve müze ile Ankara'nın en önemli durağı." },
      { name: "Eymir Gölü", wiki: "Eymir Gölü", period: "morning", desc: "Göl çevresinde yürüyüş ve bisiklet için sabah saatleri." },
      { name: "Kuğulu Park", wiki: "Kuğulu Park", period: "afternoon", desc: "Şehrin ortasında göletli, sakin bir mola noktası." },
      { name: "Ankara Kalesi", wiki: "Ankara Kalesi", period: "evening", desc: "Dar sokaklar ve gün batımında şehir manzarası." },
    ],
    indoor: [
      { name: "Anadolu Medeniyetleri Müzesi", wiki: "Anadolu Medeniyetleri Müzesi", period: "any", desc: "Anadolu'nun binlerce yıllık tarihini anlatan dünyaca ünlü müze." },
      { name: "Ankara Etnografya Müzesi", wiki: "Ankara Etnografya Müzesi", period: "any", desc: "Türk kültürü ve el sanatları koleksiyonu." },
      { name: "CerModern", wiki: "CerModern", period: "any", desc: "Eski bir depo binasında çağdaş sanat sergileri." },
    ],
  },
  izmir: {
    heroTitle: "Saat Kulesi, İzmir",
    place: "Saat Kulesi · Konak",
    outdoor: [
      { name: "Kordon", wiki: "Kordon, İzmir", period: "afternoon", desc: "Körfez boyunca yürüyüş, bisiklet ve deniz manzarası." },
      { name: "Konak Saat Kulesi", wiki: "İzmir Saat Kulesi", period: "morning", desc: "Konak Meydanı'nda şehrin simgesi, çevresinde kısa bir gezinti." },
      { name: "Tarihi Asansör", wiki: "Tarihi Asansör", period: "evening", desc: "Üst terastan körfez manzarasıyla gün batımı." },
      { name: "Kadifekale", wiki: "Kadifekale", period: "evening", desc: "Şehrin tamamını gören antik kale ve seyir noktası." },
    ],
    indoor: [
      { name: "İzmir Arkeoloji Müzesi", wiki: "İzmir Arkeoloji Müzesi", period: "any", desc: "Ege'nin antik dönem heykel ve buluntuları." },
      { name: "Kemeraltı Çarşısı", wiki: "Kemeraltı", period: "any", desc: "Hanlar, dükkânlar ve kafelerle kapalı çarşı gezisi." },
      { name: "Kızlarağası Hanı", wiki: "Kızlarağası Hanı", period: "any", desc: "Tarihi han avlusunda çay ve kahve molası." },
    ],
  },
};

function getCityInfo(city) {
  return cityData[city.toLocaleLowerCase("tr").replace(/ı/g, "i")] || null;
}

const wikiCache = {};

async function searchWikiPhoto(title) {
  const url =
    "https://tr.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=" +
    encodeURIComponent(title) +
    "&gsrlimit=1&prop=pageimages&piprop=thumbnail&pithumbsize=300&format=json&formatversion=2&origin=*";
  const response = await fetch(url);
  if (!response.ok) {
    return null;
  }
  const data = await response.json();
  const page = data.query && data.query.pages && data.query.pages[0];
  return (page && page.thumbnail && page.thumbnail.source) || null;
}

async function fetchWikiPhoto(title) {
  if (!title) {
    return null;
  }
  if (title in wikiCache) {
    return wikiCache[title];
  }
  let photo = null;
  try {
    const response = await fetch(
      "https://tr.wikipedia.org/api/rest_v1/page/summary/" +
        encodeURIComponent(title.replace(/ /g, "_"))
    );
    if (response.ok) {
      const data = await response.json();
      photo =
        (data.thumbnail && data.thumbnail.source) ||
        (data.originalimage && data.originalimage.source) ||
        null;
    } else if (response.status === 404) {
      // Sayfa adı yanlışsa en yakın sayfayı arayıp görselini al
      photo = await searchWikiPhoto(title);
    }
  } catch (error) {
    console.error(error);
  }
  wikiCache[title] = photo;
  return photo;
}

async function loadHeroPhoto(title, city) {
  const heroImg = heroPhoto.querySelector("img");
  const requested = heroPhoto.dataset.token = String(Date.now() + Math.random());
  heroPhoto.hidden = true;
  let photo = await fetchWikiPhoto(title);
  if (!photo && title !== city) {
    photo = await fetchWikiPhoto(city);
  }
  if (heroPhoto.dataset.token !== requested) {
    return;
  }
  if (photo) {
    heroImg.src = photo;
    heroImg.alt = city;
    heroPhoto.hidden = false;
  }
}

function findRainStart(hourly) {
  return hourly.find(function (hour) {
    return hour.rain >= 50 || hour.code >= 51;
  });
}

function periodOf(time) {
  const hour = Number(time.slice(0, 2));
  if (hour >= 6 && hour < 12) {
    return "morning";
  }
  if (hour >= 12 && hour < 18) {
    return "afternoon";
  }
  if (hour >= 18) {
    return "evening";
  }
  return "night";
}

function hourEnd(time) {
  const hour = Number(time.slice(0, 2));
  return String((hour + 1) % 24).padStart(2, "0") + ":00";
}

// Bir zaman diliminde dışarı için uygun saatleri bulur.
function suitableRange(hourly, period) {
  const hours = hourly.filter(function (hour) {
    return isSuitable(hour) && (period === "any" || periodOf(hour.time) === period);
  });
  if (hours.length === 0) {
    return null;
  }
  return {
    count: hours.length,
    text: hours[0].time + "–" + hourEnd(hours[hours.length - 1].time),
  };
}


// ---- Listede olmayan şehirler: Wikipedia'dan yakındaki yerler ----
const outdoorWords = ["park", "sahil", "göl", "tepe", "kale", "meydan", "orman", "koru", "plaj", "köprü", "bahçe", "vadi", "şelale", "kule", "yayla", "burun", "ada", "kordon"];
const indoorWords = ["müze", "cami", "kilise", "çarşı", "galeri", "saray", "kütüphane", "hamam", "köşk", "medrese", "türbe", "sinagog", "bedesten", "tiyatro", "sanat", "kasr", "manastır", "kervansaray", "han", "konağ"];
const excludeWords = ["lise", "okul", "ilkokul", "ortaokul", "üniversite", "fakülte", "hastane", "mahalle", "belediye", "otel", "istasyon", "stadyum", "kampüs", "kışla", "havaalan", "hat", "metro", "otogar"];

const nearbyCache = {};

function titleWords(title) {
  return title
    .toLocaleLowerCase("tr")
    .replace(/[(),]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function hasWord(words, list) {
  return words.some(function (word) {
    if (word === "han" || word === "hanı") {
      return list.includes("han");
    }
    return list.some(function (stem) {
      if (stem === "han") {
        return false;
      }
      // Boztepe, Uzungöl gibi birleşik adlar için tepe ve göl kelimeleri içinde aranır
      if (stem === "tepe" || stem === "göl") {
        return word.includes(stem);
      }
      return word.startsWith(stem);
    });
  });
}

function shorten(text) {
  if (!text) {
    return "";
  }
  return text.length > 110 ? text.slice(0, 107).trim() + "..." : text;
}

async function fetchNearbyPlaces(lat, lon) {
  const key = lat.toFixed(2) + "," + lon.toFixed(2);
  if (key in nearbyCache) {
    return nearbyCache[key];
  }

  const result = { outdoor: [], indoor: [] };
  try {
    const url =
      "https://tr.wikipedia.org/w/api.php?action=query&generator=geosearch&ggscoord=" +
      lat + "%7C" + lon +
      "&ggsradius=10000&ggslimit=50&ggsnamespace=0&prop=pageimages%7Cextracts%7Cdescription" +
      "&piprop=thumbnail&pithumbsize=200&pilimit=max&exintro=1&explaintext=1&exsentences=1&exlimit=max" +
      "&format=json&formatversion=2&origin=*";
    const response = await fetch(url);
    if (response.ok) {
      const data = await response.json();
      const pages = ((data.query && data.query.pages) || []).slice();
      pages.sort(function (a, b) {
        return a.index - b.index;
      });

      pages.forEach(function (page) {
        if (!page.thumbnail) {
          return;
        }
        const words = titleWords(page.title);
        if (hasWord(words, excludeWords)) {
          return;
        }
        const place = {
          name: page.title.replace(/\s*\(.*\)$/, ""),
          photo: page.thumbnail.source,
          desc: shorten(page.extract || page.description),
          period: "any",
        };
        if (hasWord(words, indoorWords)) {
          result.indoor.push(place);
        } else if (hasWord(words, outdoorWords)) {
          result.outdoor.push(place);
        }
      });
    }
  } catch (error) {
    console.error(error);
  }

  nearbyCache[key] = result;
  return result;
}

const periodNames = {
  morning: "Sabah",
  afternoon: "Öğleden sonra",
  evening: "Akşam",
  any: "Gün boyu",
};

async function loadPlacePhoto(img, title) {
  const photo = await fetchWikiPhoto(title);
  if (photo) {
    img.src = photo;
    img.hidden = false;
  }
}

function renderPlaceList(list, places) {
  list.innerHTML = "";

  places.forEach(function (place) {
    const li = document.createElement("li");
    li.className = "place-item";

    const img = document.createElement("img");
    img.className = "place-img";
    img.alt = place.name;
    img.hidden = true;
    img.loading = "lazy";
    if (place.photo) {
      img.src = place.photo;
      img.hidden = false;
    } else {
      loadPlacePhoto(img, place.wiki || place.name);
    }

    const body = document.createElement("div");
    body.className = "place-body";

    const name = document.createElement("strong");
    name.textContent = place.name;

    const when = document.createElement("span");
    when.className = "place-time";
    when.textContent = place.when;

    const desc = document.createElement("p");
    desc.textContent = place.desc;

    body.appendChild(name);
    body.appendChild(when);
    body.appendChild(desc);
    li.appendChild(img);
    li.appendChild(body);
    list.appendChild(li);
  });
}

function applyActivities(city, hourly, bestRange, source) {
  const rainHour = findRainStart(hourly);

  activitiesSub.textContent =
    city + "'da bugünün hava durumuna ve saatlere göre öneriler.";

  // Açık hava: uygun saati olan yerler, uygun saat sayısına göre sıralanır
  let outdoorPlaces = [];
  if (source) {
    outdoorPlaces = source.outdoor
      .map(function (place) {
        return { place: place, range: suitableRange(hourly, place.period) };
      })
      .filter(function (item) {
        return item.range;
      })
      .sort(function (a, b) {
        return b.range.count - a.range.count;
      })
      .slice(0, 3)
      .map(function (item) {
        return Object.assign({}, item.place, {
          when: periodNames[item.place.period] + " · " + item.range.text,
        });
      });
  }

  if (bestRange) {
    outdoorTime.textContent = bestRange.start + "–" + bestRange.end;
    outdoorTitle.textContent = "Dışarıda gezilecek yerler";
    outdoorText.textContent = source
      ? "Hava uygun, yağış ihtimali düşük. Saat aralığına en iyi uyan yerler:"
      : "Yağış ihtimali düşük. Dışarıda vakit geçirmek için günün en uygun aralığı.";
  } else {
    outdoorTime.textContent = "---";
    outdoorTitle.textContent = "Dışarısı pek uygun değil";
    outdoorText.textContent =
      "Önümüzdeki saatlerde dışarı çıkmak için uygun bir aralık görünmüyor. Kapalı alan planına bak.";
    outdoorPlaces = [];
  }

  // Kapalı alan
  let indoorPlaces = [];
  if (source) {
    indoorPlaces = source.indoor.slice(0, 3).map(function (place) {
      return Object.assign({}, place, {
        when: rainHour ? rainHour.time + "'den sonra" : "Yedek plan",
      });
    });
  }

  if (rainHour) {
    indoorTime.textContent = rainHour.time + "'den sonra";
    indoorTitle.textContent = "Yağmura karşı kapalı mekânlar";
    indoorText.textContent =
      "Yağış ihtimali %" + rainHour.rain + "'e çıkıyor. Yağmur başlarsa şunlara bakabilirsin:";
  } else {
    indoorTime.textContent = "Yedek plan";
    indoorTitle.textContent = "Yağmur beklenmiyor";
    indoorText.textContent = source
      ? "Önümüzdeki saatlerde yağış yok. Yine de yedek olarak:"
      : "Önümüzdeki saatlerde güçlü bir yağış görünmüyor.";
  }

  renderPlaceList(outdoorList, outdoorPlaces);
  renderPlaceList(indoorList, indoorPlaces);
}

let activitiesToken = 0;

function renderActivities(city, hourly, bestRange, lat, lon) {
  const token = ++activitiesToken;
  const info = getCityInfo(city);

  if (info) {
    applyActivities(city, hourly, bestRange, info);
    return;
  }

  // Önce genel metni göster, yakındaki yerler gelince listeyi doldur
  applyActivities(city, hourly, bestRange, null);
  fetchNearbyPlaces(lat, lon).then(function (nearby) {
    if (token !== activitiesToken) {
      return;
    }
    if (nearby.outdoor.length > 0 || nearby.indoor.length > 0) {
      applyActivities(city, hourly, bestRange, nearby);
    }
  });
}

cityInput.value = "İstanbul";
searchForm.requestSubmit();
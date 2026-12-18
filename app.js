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
const outdoorImg = document.getElementById("outdoor-img");
const indoorTime = document.getElementById("indoor-time");
const indoorTitle = document.getElementById("indoor-title");
const indoorText = document.getElementById("indoor-text");
const indoorImg = document.getElementById("indoor-img");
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
  renderActivities(data.city, data.hourly, bestRange);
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


// Wikipedia sayfa başlıkları. Listede olmayan şehirlerde hero görseli şehir adından aranır.
const cityData = {
  istanbul: {
    heroTitle: "Kız Kulesi",
    place: "Kız Kulesi · Üsküdar",
    outdoorTitle: "Moda, Kadıköy",
    indoorTitle: "İstanbul Modern",
  },
  bursa: {
    heroTitle: "Bursa",
    place: "Bursa",
    outdoorTitle: "Uludağ",
    indoorTitle: "Bursa Kent Müzesi",
  },
  ankara: {
    heroTitle: "Anıtkabir",
    place: "Anıtkabir · Çankaya",
    outdoorTitle: "Gençlik Parkı",
    indoorTitle: "Anadolu Medeniyetleri Müzesi",
  },
  izmir: {
    heroTitle: "Saat Kulesi, İzmir",
    place: "Saat Kulesi · Konak",
    outdoorTitle: "Kordon, İzmir",
    indoorTitle: "İzmir Arkeoloji Müzesi",
  },
};

function getCityInfo(city) {
  return cityData[city.toLocaleLowerCase("tr").replace(/ı/g, "i")] || null;
}

const wikiCache = {};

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

function setPhoto(img, src) {
  if (src) {
    img.src = src;
    img.hidden = false;
  } else {
    img.removeAttribute("src");
    img.hidden = true;
  }
}

function findRainStart(hourly) {
  return hourly.find(function (hour) {
    return hour.rain >= 50 || hour.code >= 51;
  });
}

function renderActivities(city, hourly, bestRange) {
  activitiesSub.textContent =
    city + "'da bugünün hava durumuna göre iki plan.";

  if (bestRange) {
    outdoorTime.textContent = bestRange.start + "–" + bestRange.end;
    outdoorTitle.textContent = "Yürüyüşe çık";
    outdoorText.textContent =
      "Yağış ihtimali düşük. Dışarıda vakit geçirmek için günün en uygun aralığı.";
  } else {
    outdoorTime.textContent = "---";
    outdoorTitle.textContent = "Dışarısı pek uygun değil";
    outdoorText.textContent =
      "Önümüzdeki saatlerde dışarı çıkmak için uygun bir aralık görünmüyor.";
  }

  const rainHour = findRainStart(hourly);
  if (rainHour) {
    indoorTime.textContent = rainHour.time + "'den sonra";
    indoorTitle.textContent = "Müze veya sergi gez";
    indoorText.textContent =
      "Yağış ihtimali %" + rainHour.rain +
      "'e çıkıyor. Yağmur başlarsa kapalı mekân iyi bir alternatif.";
  } else {
    indoorTime.textContent = "Tüm gün";
    indoorTitle.textContent = "Kafe veya kitapçı";
    indoorText.textContent =
      "Yağmur beklenmiyor ama kapalı mekân planı yedek olarak durur.";
  }

  const info = getCityInfo(city);
  setPhoto(outdoorImg, null);
  setPhoto(indoorImg, null);
  if (info) {
    loadPhoto(outdoorImg, info.outdoorTitle);
    loadPhoto(indoorImg, info.indoorTitle);
  }
}

async function loadPhoto(img, title) {
  const requested = img.dataset.token = String(Date.now() + Math.random());
  const photo = await fetchWikiPhoto(title);
  if (img.dataset.token === requested) {
    setPhoto(img, photo);
  }
}


cityInput.value = "İstanbul";
searchForm.requestSubmit();
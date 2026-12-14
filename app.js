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
  currentTemp.textContent = data.temperature + "°C";
  heroFeelsLike.textContent = data.feelsLike + "°C";
  heroHumidity.textContent = data.humidity + "%";
  heroPressure.textContent = data.pressure + " hPa";
  heroWind.textContent = data.wind + " km/h";
  heroMinMaxTemp.textContent = data.min + "°C / " + data.max + "°C";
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
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,surface_pressure,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto`;
  const response = await fetch(url);

  if (!response.ok) {
    return null;
  }

  const data = await response.json();

  if (!data.current) {
    return null;
  }

  return {
    temperature: data.current.temperature_2m,
    feelsLike: data.current.apparent_temperature,
    humidity: data.current.relative_humidity_2m,
    pressure: data.current.surface_pressure,
    wind: data.current.wind_speed_10m,
    weatherCode: data.current.weather_code,
    min: data.daily.temperature_2m_min[0],
    max: data.daily.temperature_2m_max[0],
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
  if (recentCities.length > 10) {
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

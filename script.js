const input = document.getElementById('input');
const btn = document.getElementById('btn');
const apiKey = 'e3a46268fdc2475cb63214712240202';
const cityName = document.getElementById('city-name');
const dateTime = document.getElementById('date-time');
const condition2 = document.getElementById('condition2');
const temp = document.getElementById('temp');
const humidity = document.getElementById('humidity');
const countryy = document.getElementById('country');
const locat = document.getElementById('getlocation');
const cities = document.getElementsByClassName('city-option');
const icon = document.getElementById('icon');
const appBg = document.querySelector('.weather-app');

const fetchData = async (url) => {
  const data = await fetch(url);
  if (!data.ok) {
    throw new Error(data.statusText || 'Request failed');
  }
  return data.json();
};

const updateWeatherInfo = (result) => {
  const { error, location, current } = result;
  if (error) {
    cityName.innerText = `Error: ${error.message}`;
    countryy.innerText = '--';
    dateTime.innerText = '--';
    temp.innerText = '--°C';
    humidity.innerText = '--';
    condition2.innerText = '--';
    icon.hidden = true;
    return;
  }

  const { name, country, localtime } = location;
  cityName.innerText = name;
  countryy.innerText = country;
  dateTime.innerText = localtime;
  temp.innerText = `${current.temp_c} °C`;
  humidity.innerText = `${current.humidity} %`;
  condition2.innerText = current.condition.text;

  const iconUrl = current.condition.icon;
  icon.src = iconUrl.startsWith('//') ? `https:${iconUrl}` : iconUrl;
  icon.hidden = false;

  const codes = [
    [1000, 1100], // clear
    [1003, 1006, 1009, 1030, 1087, 1135, 1147], // cloudy
    [1063, 1150, 1153, 1180, 1183, 1186, 1189, 1192, 1195, 1198, 1201, 1204, 1240, 1243, 1246, 1273, 1276], // rainy
    [1066, 1114, 1117, 1168, 1171, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1255, 1258, 1279, 1282], // snowy
  ];
  const imageUrls = [
    './clear%20(1).jpg',
    './cloudy%20(2).jpg',
    './rainy.jpg',
    './snowy.jpg',
  ];

  let matched = imageUrls[0];
  for (let i = 0; i < codes.length; i += 1) {
    if (codes[i].includes(current.condition.code)) {
      matched = imageUrls[i];
      break;
    }
  }
  appBg.style.backgroundImage = `url('${matched}')`;
};

const getData = async (city) => {
  try {
    return await fetchData(
      `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${encodeURIComponent(city)}&aqi=no`,
    );
  } catch {
    return { error: { message: 'Could not find weather for that city.' } };
  }
};

const getlocation = async (lat, long) => fetchData(
  `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${lat},${long}&aqi=no`,
);

const searchCity = async () => {
  const value = input.value.trim();
  if (!value) {
    alert('Please type a city name');
    return;
  }
  cityName.innerText = 'Loading...';
  const result = await getData(value);
  updateWeatherInfo(result);
};

btn.addEventListener('click', (e) => {
  e.preventDefault();
  searchCity();
});

input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    searchCity();
  }
});

const gotlocation = async (position) => {
  try {
    const result = await getlocation(
      position.coords.latitude,
      position.coords.longitude,
    );
    updateWeatherInfo(result);
  } catch {
    updateWeatherInfo(await getData('London'));
  }
};

const failedlocation = async () => {
  updateWeatherInfo(await getData('New Delhi'));
};

locat.addEventListener('click', () => {
  if (!navigator.geolocation) {
    failedlocation();
    return;
  }
  navigator.geolocation.getCurrentPosition(gotlocation, failedlocation);
});

[...cities].forEach((element) => {
  element.addEventListener('click', async () => {
    const result = await getData(element.innerText.trim());
    updateWeatherInfo(result);
  });
});

window.addEventListener('load', () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(gotlocation, failedlocation);
  } else {
    failedlocation();
  }
});

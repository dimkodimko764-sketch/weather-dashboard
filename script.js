const forecast = 
[{day: 'Понеділок', tepm: 5, description: 'Хмарно'},
{day: 'Вівторок', tepm: 3, description: 'Хмарно'},
{day: 'Середа', tepm: -2, description: 'Ясно'},
{day: 'Четверг', tepm: 1, description: 'Ясно'},
{day: 'Пятниця', tepm: 2, description: 'Помірно'},
{day: 'Субота', tepm: 3, description: 'Помірно'},
{day: 'Неділя', tepm: 4, description: 'Ясно'}]

const app = Vue.createApp({
    data() {
        return{
            forecast: forecast.map((item, index) => ({
            id: index + 1,
            day: item.day,
            tempC: item.tepm,
            description: item.description
            })),
            lastToggle: null
        }
    },

    methods: {
        handleTemperatureToggle(day, showFahrenheit){

            this.lastToggle = {day, showFahrenheit};

        }
    },
});

app.component('weather-card', {
    props: {
    day: String,
    tempC: Number, 
    description: String,
    },

    emits: ['toggle-temperature'],

    data() {

        return {
            
            showFahrenheit: false 
        }; 
},

    template: `
    <article @click="showFahrenheit = !showFahrenheit; $emit('toggle-temperature', day, showFahrenheit)">
        <h3> {{ day }} </h3>
        <p> {{ tempC }}°C; {{ description }} </p>
        <p v-if="showFahrenheit"> {{ tempC * 9 / 5 + 32}}°F </p>
    </article>
    `
});

const vm = app.mount('#app');

// Перетворення температури з градусів Цельсія у градуси Фаренгейта
const toFahrenheit = (c) => c * 9 / 5 + 32 ;

for (const day of forecast){
    console.log(day.day, day.tepm);
    console.log(toFahrenheit(day.tepm));

    if (day.tepm < 0)
        console.log("Морозно");
}

// const card = document.querySelector('.weekend_day');
// card.remove();
const current_weather = document.querySelector('#forecast');

/* function showWeather(forecast)  {
    current_weather.querySelectorAll('article[data-temp]').forEach(article => article.remove());

    for (const weather_day of forecast) {
        let article;
        article = document.createElement('article');
        article.dataset.temp = weather_day.tepm;

        let h3;
        h3 = document.createElement('h3');
        h3.textContent = weather_day.day;

        let p;
        p = document.createElement('p');
        p.textContent = weather_day.tepm + "°C; " + weather_day.description;

        article.append(h3, p);

        if (weather_day.tepm < 0)
            article.classList.add('cold');

        current_weather.append(article);
    }
} */

// Вітображення прогнозу погоди
// showWeather(forecast)

const temp = document.querySelector('#avg-temp');
let minTempetature;
let sum = 0;
for (const weather_day of forecast) {
    sum += weather_day.tepm;
}
const average = sum / forecast.length;
temp.textContent = "Середня температура: " + average.toFixed(2) + "°C";

const form = document.querySelector('#weather-form')
form.addEventListener ('submit', function(event) {
    event.preventDefault();

    const weather_form = document.querySelector('#weather-form');
    const day = document.querySelector('#day').value.trim();
    const tempC = Number(document.querySelector('#tempC').value);
    const description = document.querySelector('#description').value.trim();

    const newWeather = {
        day: day,
        tepm: tempC,
        description: description,
    }

    vm.forecast.push ({
        id: Math.max(0, ...vm.forecast.map(item => item.id)) + 1,
        day: newWeather.day,
        tempC: newWeather.tepm,
        description: newWeather.description
    });

    form.reset();

});

   

const tempInput = document.querySelector('#tempC');
tempInput.addEventListener('input', () => {
    if (Number(tempInput.value) < -50 || Number(tempInput.value) > 50) {
        tempInput.setCustomValidity('Температура поза реалістичним діапазоном')
    } else {
        tempInput.setCustomValidity('');
    }
});

const warmest_button = document.querySelector('#warmest-button')
warmest_button.addEventListener('click', () => {
    let warmest = forecast[0];

    for (const weather_day of forecast) {
        if (weather_day.tepm > warmest.tepm) {
            warmest = weather_day;
        }
    }

    const warmest_day = document.querySelector('#warmest-day');
    warmest_day.textContent = "Найтепліший день:" + warmest.day
});

const API_URL = 'https://api.open-meteo.com/v1/forecast?latitude=50.45&longitude=30.52&current=temperature_2m,weather_code&timezone=auto';

const weatherCodes = {
        0: 'Ясно',
        1: 'Помірно ясно',
        2: 'Помірна хмарність',
        3: 'Хмарно',
        45: 'Туман'
    };

    async function loadData(){

    errorMessage.textContent = ``;
    loading.textContent = 'Виконується завантаження';
    try {
        const response = await fetch (API_URL);

        if (!response.ok) {
            throw new Error(`Виявленно помилку ${response.status}`);
        }

        const data = await response.json();
        console.log(data);

        const apiWeather = [{
            day: data.current.time,
            tepm: data.current.temperature_2m,
            description: weatherCodes [data.current.weather_code]
        }];

        vm.forecast = apiWeather.map((item, index) => ({
            id: index + 1,
            day: item.day,
            tempC: item.tepm,
            description: item.description
            }));
        }

    catch (error) {
        errorMessage.textContent = `Помилка: не вдалося отримати інформацію про погоду`;
        console.error(error);
    }

    finally {
    loading.textContent = '';
    }

}

    const errorMessage = document.querySelector('#error-message');
    const loading = document.querySelector(`#loading`);
    loadData();

    const refresh_button = document.querySelector(`#refresh-button`);
    refresh_button.addEventListener(`click`, () => {
    loadData();

    });

    const cities = [
        {id: 1,
            name: 'Київ',
            lat: 50.45,
            lon: 30.52,
            temperature: 20,
            weatherCode: 0,
            time: '15:00'
            }
        ]

    function saveToLocalStorage(items) {
        localStorage.setItem('cities', JSON.stringify(items));

        }

    function loadFromLocalStorage() {
        try {

            const data = localStorage.getItem('cities');

            if (data == null) {

                return [];
            }

            return JSON.parse(data);

        } catch (error) {

            console.error(error);
            return [];

        }
    }

let savedCities = loadFromLocalStorage();

function addCity(city) {

    savedCities.push(city);
    saveToLocalStorage(savedCities);

}

function editCity(id, updateCity) {

    const index = savedCities.findIndex(city => city.id == id);
    if (index !== -1) {

        savedCities[index] = {

            ...savedCities[index],
            ...updateCity,
            id: id

        };

        saveToLocalStorage(savedCities);
    }
}

function deleteCity(id) {
    savedCities = savedCities.filter(city => city.id !== id);
    saveToLocalStorage(savedCities);
}

const DB_NAME = 'WeatherDB';
const DB_VERSION = 1;
const STORE_NAME = 'cities';

function openDB() {

    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION) 
        request.onupgradeneeded = (event) => {

            const db = event.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {

                db.createObjectStore(STORE_NAME, {keyPath: 'id'});

            }
        
        }

        request.onsuccess = (event) => {

            resolve(event.target.result);
        };

        request.onerror = (event) => {

            reject(event.target.error);
        };   
    });
}

// додавання нового міста
async function addCityDB(city) {

    const db = await openDB();
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    store.add(city);
    await new Promise((resolve, reject) => {

        transaction.oncomplete = () => {

            resolve(city);
        };

        transaction.onabort = () => {

            reject(transaction.error);
        };
    });
    await renderCitiesBD();
}

// отримання збережених міст
async function getAllCitiesDB() {

    const db = await openDB();
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME)
    const request = store.getAll();

    return new Promise((resolve, reject) => {

        request.onsuccess = () => {

            resolve(request.result);

            };

        request.onerror = () => {

            reject(request.error);

            };
    });
}

// редагування запису міст
async function editCityDB(city) {

    const db = await openDB();
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    store.put(city);

    await new Promise((resolve, reject) => {

        transaction.oncomplete = () => {

            resolve();
};

transaction.onabort = () => {
    reject(transaction.error);
};

    });
    await renderCitiesBD();
}

// видалення запису міст
async function deleteCityDB (id) {

    const db = await openDB();
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    store.delete(id);

    await new Promise((resolve, reject) => {

        transaction.oncomplete = () => {

            resolve();
        }

        transaction.onabort = () => {

            reject(transaction.error);
        }
    });
    await renderCitiesBD();
}

// перенесення записів
async function migrateToIndexedDB() {

    const migrated = localStorage.getItem('migrated');

    if (migrated === 'true') {
        return;
    }

    const items = loadFromLocalStorage();

    for (const city of items) {
        await editCityDB(city);
    }

    localStorage.setItem('migrated', 'true');
}

// вібодраження збережених міст
async function renderCitiesBD() {

    const items = await getAllCitiesDB();
    const container = document.querySelector('#saved-cities');
    container.innerHTML = '';

    for (const city of items) {

        const article = document.createElement('article');
        article.textContent = `${city.name}: ${city.temperature} °C`;
        container.appendChild(article);
    }
}

// ініціалізація та обробка помилок
async function initDB() {
    try {

        await migrateToIndexedDB();
        await renderCitiesBD();
    }

    catch (error) {

        console.error(error);
        const dbError = document.querySelector('#db-error');
        if (dbError) {
            dbError.textContent = 'Не вдалося завантажити дані з IndexedDB';
        }
    }
} initDB();
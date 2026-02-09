import { getWeather } from "./api.js";
import { ICONS } from "./icons.js";    

export default class DOM {
    constructor() {
        this.elements = {
            searchInput : document.getElementById("cityInput"),
            loading: document.getElementById("loading"),
            errorMessage: document.getElementById("error-message"),

            location: document.getElementById("location"),
            weatherDisplay: document.getElementById("weather-display"),
                currentDate: document.getElementById("current-date"),
                currentWeatherIcon: document.getElementById("current-weather-icon"),
                currentTemp: document.getElementById("current-temp"),
                currentCondition: document.getElementById("current-cond"),
                currentHighTemp: document.getElementById("high-temp"),
                currentLowTemp: document.getElementById("low-temp"),
                feelsLike: document.getElementById("feels-like"),
                description: document.getElementById("description"),
                windSpeed: document.getElementById("wind-speed"),
                windDirection: document.getElementById("wind-dir"),
                windGust: document.getElementById("wind-gust"),
                pressure: document.getElementById("pressure"),
                pressureLabel: document.getElementById("pressure-label"),
                humidity: document.getElementById("humidity"),
                visibility: document.getElementById("visibility"),
                uvIndex: document.getElementById("uvindex"),
                dew: document.getElementById("dew"),

            forecastDisplay: document.getElementById("forecast-display"),
                forecastDate: document.getElementById("forecast-date"),
                forecastTempHigh: document.getElementById("forecast-temp-high"),
                forecastTempLow: document.getElementById("forecast-temp-low"),
                forecastIcon: document.getElementById("forecast-icon"),
                forecastConditions: document.getElementById("forecast-conditions"),
        }
    }

    formatDate(dateStr) {
        return new Date(dateStr).toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric"
        })
    }

    pressureLabel(value) {
        if (value > 1020) return "High pressure – stable weather";
        if (value < 1005) return "Low pressure – possible rain";
        return "Normal pressure";
    }

    updateCurrentWeather(data) {
        const current = data.currentConditions;
        const today = data.days[0];
        const  directions = ["N","NE","E","SE","S","SW","W","NW"];
        const index = Math.round((current.winddir % 360) / 45) % 8;

        this.elements.location.textContent = `${data.resolvedAddress}`;
        this.elements.currentDate.textContent = this.formatDate(today.datetime);
        this.elements.currentWeatherIcon.innerHTML = `
            <img
                src = "${ICONS[current.icon]}"
                alt = "${current.conditions}"
                class = "weather-icon"
            >
        `;
        this.elements.currentTemp.textContent = `${current.temp}°C`;
        this.elements.currentCondition.textContent = current.conditions;
        this.elements.currentHighTemp.textContent = `High: ${today.tempmax}°`;
        this.elements.currentLowTemp.textContent = `Low: ${today.tempmin}°`;
        this.elements.feelsLike.textContent = `${current.feelslike}°C`;
        this.elements.description.textContent = data.description;
        this.elements.windDirection.textContent = `Direction: ${directions[index]}`;
        this.elements.windGust.textContent = `Gust: ${current.windgust} `;
        this.elements.windSpeed.textContent = `${current.windspeed} km/h`;
        this.elements.pressure.textContent = `${current.pressure} hPa`;
        this.elements.pressureLabel.textContent = this.pressureLabel(current.pressure);
        this.elements.humidity.textContent = `HUMIDITY: ${current.humidity}%`;
        this.elements.uvIndex.textContent = `UV INDEX: ${current.uvindex}`;
        this.elements.visibility.textContent = `VISIBILITY: ${current.visibility} km`;
        this.elements.dew.textContent = `DEW: ${current.dew}°`
    }

    updateForecastWeather(data) {
        const forecastDays = document.querySelectorAll("#forecast-container > div");
        const days = data.days.slice(1, 7);

        forecastDays.forEach((dayElement, index) => {
            const dayData = days[index];
            if (!dayData) return;

            const dateElement = dayElement.querySelector(".forecast-date");
            const highElement = dayElement.querySelector(".forecast-temp-high");
            const lowElement = dayElement.querySelector(".forecast-temp-low");
            const iconElement = dayElement.querySelector(".forecast-icon");
            const condElement = dayElement.querySelector(".forecast-conditions");

            dateElement.textContent = this.formatDate(dayData.datetime)

            highElement.textContent = `High: ${dayData.tempmax}`;
            lowElement.textContent = `Low: ${dayData.tempmin}`;

            iconElement.innerHTML = `
                <img 
                    src = "${ICONS[dayData.icon]}"
                    alt = "${dayData.conditions}"
                    class = "weather-icon"
                >
            `;

            condElement.textContent = dayData.conditions;
        });
    }

    async handleSearch(city) {
        this.elements.loading.style.display = "block";
        try {
            const data = await getWeather(city);
            this.updateCurrentWeather(data);
            this.updateForecastWeather(data);
            this.elements.weatherDisplay.style.display = "block";
            this.elements.forecastDisplay.style.display = "block";
            console.log(data);
        } catch (error) {
            this.showError("City not found or Network error")
        } finally {
            this.elements.loading.style.display = "none";
        }
    }

    showError(msg) {
        this.elements.errorMessage.textContent = msg;
        this.elements.errorMessage.style.display = "block";

        setTimeout(() => {
            this.elements.errorMessage.style.display = "none";
        }, 3000);
    }


    bindKeyboardEvent() {
        this.elements.searchInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                const city = this.elements.searchInput.value.trim();
                if (!city) return;
                this.handleSearch(city);
            }
        })
    }

    init() {
        this.bindKeyboardEvent();
        this.elements.searchInput.focus();
    }
}
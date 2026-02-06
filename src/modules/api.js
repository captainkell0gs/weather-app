import { API_KEY } from './config.js';

const URL = 'https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline';

export async function getWeather(city) {
    const res = await fetch(`${URL}/${encodeURIComponent(city)}?unitGroup=metric&key=${API_KEY}&contentType=json`);

    if (!res.ok) {
        throw new Error(`Weather API error: ${res.status}`);
    }

    const data = await res.json();

    return data;
}
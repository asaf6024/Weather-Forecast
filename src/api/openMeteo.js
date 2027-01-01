import axios from 'axios';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export const client = axios.create({ timeout: 10000 });

export const searchCities = async (query) => {
    const name = query.trim();
    // the geocoding API returns nothing for a single character
    if (name.length < 2)
        return [];

    const { data } = await client.get(GEOCODING_URL, { params: { name, count: 10, language: 'en' } });

    return (data.results || []).map(r => ({
        id: `om:${r.id}`,
        name: r.name,
        country: r.country || '',
        countryCode: r.country_code || '',
        latitude: r.latitude,
        longitude: r.longitude,
    }));
};

// temperatures are always Celsius, conversion happens only at display time
export const getWeather = async (latitude, longitude) => {
    const { data } = await client.get(FORECAST_URL, {
        params: {
            latitude,
            longitude,
            current: 'temperature_2m,weather_code',
            daily: 'weather_code,temperature_2m_max,temperature_2m_min',
            forecast_days: 5,
            timezone: 'auto',
        }
    });

    const { current, daily } = data || {};
    if (!current || !daily || !Array.isArray(daily.time))
        throw new Error('Unexpected forecast response');

    return {
        current: { temperature: current.temperature_2m, code: current.weather_code },
        daily: daily.time.map((date, i) => ({
            date,
            code: daily.weather_code[i],
            min: daily.temperature_2m_min[i],
            max: daily.temperature_2m_max[i],
        })),
    };
};

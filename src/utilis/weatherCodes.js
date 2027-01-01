const ICON_BASE = 'https://bmcdn.nl/assets/weather-icons/v2.0/fill/';

// WMO weather interpretation codes, as documented at https://open-meteo.com/en/docs
const CODES = {
    0: ['Clear sky', 'clear-day'],
    1: ['Mainly clear', 'clear-day'],
    2: ['Partly cloudy', 'partly-cloudy-day'],
    3: ['Overcast', 'cloudy'],
    45: ['Fog', 'fog'],
    48: ['Depositing rime fog', 'fog'],
    51: ['Light drizzle', 'drizzle'],
    53: ['Moderate drizzle', 'drizzle'],
    55: ['Dense drizzle', 'drizzle'],
    56: ['Light freezing drizzle', 'sleet'],
    57: ['Dense freezing drizzle', 'sleet'],
    61: ['Slight rain', 'rain'],
    63: ['Moderate rain', 'rain'],
    65: ['Heavy rain', 'rain'],
    66: ['Light freezing rain', 'sleet'],
    67: ['Heavy freezing rain', 'sleet'],
    71: ['Slight snowfall', 'snow'],
    73: ['Moderate snowfall', 'snow'],
    75: ['Heavy snowfall', 'snow'],
    77: ['Snow grains', 'snow'],
    80: ['Slight rain showers', 'rain'],
    81: ['Moderate rain showers', 'rain'],
    82: ['Violent rain showers', 'rain'],
    85: ['Slight snow showers', 'snow'],
    86: ['Heavy snow showers', 'snow'],
    95: ['Thunderstorm', 'thunderstorms'],
    96: ['Thunderstorm with slight hail', 'thunderstorms-rain'],
    97: ['Heavy thunderstorm', 'thunderstorms'],
    99: ['Thunderstorm with heavy hail', 'thunderstorms-rain'],
};

export const describeWeather = (code) => {
    const [label, icon] = CODES[code] || ['Unknown', 'cloudy'];
    return { label, icon: `${ICON_BASE}${icon}.svg` };
};

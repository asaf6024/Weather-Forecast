import { client, searchCities, getWeather } from './openMeteo';

let get;
beforeEach(() => { get = jest.spyOn(client, 'get'); });
afterEach(() => jest.restoreAllMocks());

const forecastBody = {
    current: { temperature_2m: 0, weather_code: 0 },
    daily: {
        time: ['2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04', '2027-01-05'],
        weather_code: [2, 3, 1, 2, 0],
        temperature_2m_max: [18.7, 20.2, 20.5, 18.8, 23.1],
        temperature_2m_min: [8.6, 7, 6.7, 8.6, 8.2],
    },
};

test('searchCities sends the query and maps results', async () => {
    get.mockResolvedValue({
        data: { results: [{ id: 293397, name: 'Tel Aviv', country: 'Israel', country_code: 'IL', latitude: 32.08, longitude: 34.78 }] }
    });
    const cities = await searchCities('  Tel Aviv ');
    expect(get).toHaveBeenCalledWith('https://geocoding-api.open-meteo.com/v1/search',
        { params: { name: 'Tel Aviv', count: 10, language: 'en' } });
    expect(cities).toEqual([{ id: 'om:293397', name: 'Tel Aviv', country: 'Israel', countryCode: 'IL', latitude: 32.08, longitude: 34.78 }]);
});

test('searchCities returns [] when the response has no results', async () => {
    get.mockResolvedValue({ data: { generationtime_ms: 0.1 } });
    expect(await searchCities('zzzz')).toEqual([]);
});

test('searchCities does not call the API for less than 2 characters', async () => {
    expect(await searchCities(' L ')).toEqual([]);
    expect(get).not.toHaveBeenCalled();
});

test('searchCities fills missing country fields with empty strings', async () => {
    get.mockResolvedValue({ data: { results: [{ id: 1, name: 'X', latitude: 1, longitude: 2 }] } });
    const [city] = await searchCities('Xx');
    expect(city.country).toBe('');
    expect(city.countryCode).toBe('');
});

test('getWeather requests and maps current and 5 day forecast', async () => {
    get.mockResolvedValue({ data: forecastBody });
    const weather = await getWeather(32.1, 34.8);
    expect(get).toHaveBeenCalledWith('https://api.open-meteo.com/v1/forecast', {
        params: {
            latitude: 32.1,
            longitude: 34.8,
            current: 'temperature_2m,weather_code',
            daily: 'weather_code,temperature_2m_max,temperature_2m_min',
            forecast_days: 5,
            timezone: 'auto',
        }
    });
    expect(weather.current).toEqual({ temperature: 0, code: 0 });
    expect(weather.daily).toHaveLength(5);
    expect(weather.daily[0]).toEqual({ date: '2027-01-01', code: 2, min: 8.6, max: 18.7 });
});

test.each([
    ['current', { daily: forecastBody.daily }],
    ['daily', { current: forecastBody.current }],
])('getWeather rejects a response without %s', async (_, data) => {
    get.mockResolvedValue({ data });
    await expect(getWeather(1, 2)).rejects.toThrow('Unexpected forecast response');
});

test('getWeather passes network errors through', async () => {
    get.mockRejectedValue(new Error('Network Error'));
    await expect(getWeather(1, 2)).rejects.toThrow('Network Error');
});

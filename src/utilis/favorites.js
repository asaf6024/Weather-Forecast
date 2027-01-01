import { toFahrenheit } from 'celsius';
import { searchCities } from '../api/openMeteo';
import { describeWeather } from './weatherCodes';
import { DEFAULT_CITY } from './cities';

export const STORAGE_KEY = 'favoritesStorage';

export const loadFavorites = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(saved)
            ? saved
                .filter(f => f && typeof f.Name === 'string' && f.Name)
                // the old app saved its default city without an ID
                .map(f => f.ID ? f : { ...f, ID: `legacy:${f.Name}` })
            : [];
    } catch (e) {
        return [];
    }
};

export const cityLabel = (city) => city.country ? `${city.name}, ${city.country}` : city.name;

export const toFavorite = (city, current) => ({
    ID: city.id,
    Name: cityLabel(city),
    CountryId: city.countryCode,
    latitude: city.latitude,
    longitude: city.longitude,
    code: current.code,
    Current: describeWeather(current.code).label,
    Degrees: current.temperature,
});

// entries saved by the AccuWeather version have no coordinates
const isLegacy = (favorite) => !Number.isFinite(favorite.latitude) || !Number.isFinite(favorite.longitude);

export const isSameCity = (favorite, city) =>
    favorite.ID === city.id || (isLegacy(favorite) && favorite.Name === cityLabel(city));

export const resolveFavoriteCity = async (favorite) => {
    const [name, ...rest] = favorite.Name.split(',').map(part => part.trim());
    const country = rest.join(', ');

    if (!isLegacy(favorite))
        return {
            id: favorite.ID,
            name,
            country,
            countryCode: favorite.CountryId || '',
            latitude: favorite.latitude,
            longitude: favorite.longitude,
        };

    // the old default city has a different name in Open-Meteo, a search would not find it
    if (favorite.Name === cityLabel(DEFAULT_CITY))
        return DEFAULT_CITY;

    const results = await searchCities(name);
    return results.find(c => favorite.CountryId
        ? c.countryCode === favorite.CountryId
        : c.country === country) || null;
};

export const formatDegrees = (celsius, unit) => {
    const value = parseFloat(celsius);
    if (Number.isNaN(value))
        return '—';
    return String(unit === 'Celsius' ? value : toFahrenheit(value));
};

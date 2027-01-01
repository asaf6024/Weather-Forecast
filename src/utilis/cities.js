export const DEFAULT_CITY = {
    id: 'om:293395',
    name: 'Tel Aviv Port',
    country: 'Israel',
    countryCode: 'IL',
    latitude: 32.0991,
    longitude: 34.77522,
};

export const geoCity = (latitude, longitude) => ({
    id: `geo:${latitude.toFixed(2)},${longitude.toFixed(2)}`,
    name: 'My Location',
    country: '',
    countryCode: '',
    latitude,
    longitude,
});

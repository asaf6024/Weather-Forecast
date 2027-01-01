import * as api from '../api/openMeteo';
import { loadFavorites, toFavorite, isSameCity, resolveFavoriteCity, formatDegrees } from './favorites';
import favoritesReducer from '../redux/favorites/favorites-reducer';
import { replaceFavorite } from '../redux/favorites/favorites-actions';

const legacy = { ID: '215854', Name: 'Tel Aviv Port, Israel', CountryId: 'IL', Current: 'Sunny', Degrees: '18.2' };
const telAviv = { id: 'om:293395', name: 'Tel Aviv Port', country: 'Israel', countryCode: 'IL', latitude: 32.0991, longitude: 34.77522 };

beforeEach(() => localStorage.clear());
afterEach(() => jest.restoreAllMocks());

const store = value => localStorage.setItem('favoritesStorage', value);

test.each(['{not json', '{"a":1}', 'null', '"text"'])('loadFavorites returns [] for %s', value => {
    store(value);
    expect(loadFavorites()).toEqual([]);
});

test('loadFavorites keeps legacy entries and drops broken ones', () => {
    store(JSON.stringify([legacy, null, 5, { ID: '1' }, { ID: '2', Name: 7 }, { Name: '' }]));
    expect(loadFavorites()).toEqual([legacy]);
});

test('toFavorite stores coordinates, code and Celsius number', () => {
    expect(toFavorite(telAviv, { temperature: 0, code: 0 })).toEqual({
        ID: 'om:293395', Name: 'Tel Aviv Port, Israel', CountryId: 'IL',
        latitude: 32.0991, longitude: 34.77522, code: 0, Current: 'Clear sky', Degrees: 0,
    });
});

test('toFavorite omits the comma when there is no country', () => {
    const here = { ...telAviv, id: 'geo:1,2', name: 'My Location', country: '', countryCode: '' };
    expect(toFavorite(here, { temperature: 1, code: 0 }).Name).toBe('My Location');
});

test('isSameCity matches by id, and by name only for legacy entries', () => {
    expect(isSameCity(toFavorite(telAviv, { temperature: 1, code: 0 }), telAviv)).toBe(true);
    expect(isSameCity(legacy, telAviv)).toBe(true);
    expect(isSameCity({ ...legacy, ID: 'om:1', latitude: 1, longitude: 1 }, telAviv)).toBe(false);
});

test('resolveFavoriteCity uses stored coordinates without searching', async () => {
    const search = jest.spyOn(api, 'searchCities');
    const city = await resolveFavoriteCity(toFavorite(telAviv, { temperature: 1, code: 0 }));
    expect(city).toEqual(telAviv);
    expect(search).not.toHaveBeenCalled();
});

const oldLondon = { ID: '328328', Name: 'London, United Kingdom', CountryId: 'GB' };
const london = { id: 'om:1', name: 'London', country: 'United Kingdom', countryCode: 'GB', latitude: 51.5, longitude: -0.1 };

test('resolveFavoriteCity finds a legacy entry by name and country', async () => {
    const other = { ...telAviv, id: 'om:9', countryCode: 'US', country: 'United States' };
    const search = jest.spyOn(api, 'searchCities').mockResolvedValue([other, london]);
    expect(await resolveFavoriteCity(oldLondon)).toEqual(london);
    expect(search).toHaveBeenCalledWith('London');
});

test('resolveFavoriteCity returns null when nothing matches the country', async () => {
    jest.spyOn(api, 'searchCities').mockResolvedValue([{ ...london, countryCode: 'US', country: 'United States' }]);
    expect(await resolveFavoriteCity(oldLondon)).toBeNull();
});

test.each([
    [0, 'Celsius', '0'],
    [0, 'Fahrenheit', '32'],
    ['18.2', 'Celsius', '18.2'],
    ['', 'Fahrenheit', '—'],
    [undefined, 'Celsius', '—'],
    ['abc', 'Celsius', '—'],
])('formatDegrees(%p, %s) is %s', (value, unit, expected) => {
    expect(formatDegrees(value, unit)).toBe(expected);
});

test('replaceFavorite swaps the entry in place', () => {
    const dispatch = jest.fn();
    const next = toFavorite(telAviv, { temperature: 1, code: 0 });
    replaceFavorite('215854', next)(dispatch);
    const state = favoritesReducer({ favorites: [{ ID: 'a' }, legacy], favorite: {} }, dispatch.mock.calls[0][0]);
    expect(state.favorites).toEqual([{ ID: 'a' }, next]);
});

test('upgrading a legacy entry never leaves two entries with the same id', () => {
    const next = { ID: 'om:1', Name: 'London' };
    const state = favoritesReducer(
        { favorites: [{ ID: '999' }, { ID: 'om:1' }], favorite: {} },
        { type: 'REPLACE_FAVORITE', payload: { oldId: '999', favorite: next } });
    expect(state.favorites).toEqual([next]);
});

// Open-Meteo knows the port as "Nemal Tel Aviv", so searching the old default name finds nothing
test('resolveFavoriteCity opens a legacy default city without searching', async () => {
    const search = jest.spyOn(api, 'searchCities').mockResolvedValue([]);
    expect(await resolveFavoriteCity(legacy)).toEqual(telAviv);
    expect(search).not.toHaveBeenCalled();
});

// the old app saved its default city with ID null
test('loadFavorites keeps a legacy entry that has a name but no ID', () => {
    store(JSON.stringify([{ ...legacy, ID: null }]));
    expect(loadFavorites()).toEqual([{ ...legacy, ID: 'legacy:Tel Aviv Port, Israel' }]);
});

test('applying the same upgrade twice keeps the favorite', () => {
    const action = { type: 'REPLACE_FAVORITE', payload: { oldId: '999', favorite: { ID: 'om:1', Name: 'London' } } };
    const once = favoritesReducer({ favorites: [{ ID: '999' }], favorite: {} }, action);
    expect(favoritesReducer(once, action).favorites).toEqual([{ ID: 'om:1', Name: 'London' }]);
});

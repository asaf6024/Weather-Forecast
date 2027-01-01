import { createStore, applyMiddleware } from 'redux';
import thunk from 'redux-thunk';
import rootReducer from './root-reducer';
import { fetchWeather } from './weather/weather-actions';
import { searchLocations } from './location/location-actions';
import * as api from '../api/openMeteo';

const makeStore = () => createStore(rootReducer, applyMiddleware(thunk));
const city = id => ({ id, name: id, country: '', countryCode: '', latitude: 1, longitude: 2 });
const deferred = () => {
    let resolve, reject;
    const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
    return { promise, resolve, reject };
};

beforeEach(() => jest.spyOn(console, 'log').mockImplementation(() => { }));
afterEach(() => jest.restoreAllMocks());

test('fetchWeather stores the data with its city id', async () => {
    jest.spyOn(api, 'getWeather').mockResolvedValue({ current: {}, daily: [] });
    const store = makeStore();
    await store.dispatch(fetchWeather(city('a')));
    expect(store.getState().weatherReducer).toMatchObject({ data: { cityId: 'a', daily: [] }, loading: false, error: null });
});

test('fetchWeather failure sets an error and stops loading', async () => {
    jest.spyOn(api, 'getWeather').mockRejectedValue(new Error('429'));
    const store = makeStore();
    await store.dispatch(fetchWeather(city('a')));
    expect(store.getState().weatherReducer).toMatchObject({
        data: null, loading: false, error: 'Could not load the weather. Please try again.'
    });
});

test('an older weather response does not overwrite a newer one', async () => {
    const slow = deferred(), fast = deferred();
    jest.spyOn(api, 'getWeather').mockReturnValueOnce(slow.promise).mockReturnValueOnce(fast.promise);
    const store = makeStore();
    const first = store.dispatch(fetchWeather(city('old')));
    const second = store.dispatch(fetchWeather(city('new')));
    fast.resolve({});
    await second;
    slow.reject(new Error('late'));
    await first;
    expect(store.getState().weatherReducer).toMatchObject({ data: { cityId: 'new' }, error: null });
});

test('searchLocations failure sets an error and clears results', async () => {
    jest.spyOn(api, 'searchCities').mockRejectedValue(new Error('offline'));
    const store = makeStore();
    await store.dispatch(searchLocations('lon'));
    expect(store.getState().locationReducer).toMatchObject({ results: [], error: 'City search failed. Please try again.' });
});

test('an older search response does not overwrite a newer one', async () => {
    const slow = deferred(), fast = deferred();
    jest.spyOn(api, 'searchCities').mockReturnValueOnce(slow.promise).mockReturnValueOnce(fast.promise);
    const store = makeStore();
    const first = store.dispatch(searchLocations('lo'));
    const second = store.dispatch(searchLocations('lon'));
    fast.resolve([city('new')]);
    await second;
    slow.resolve([city('old')]);
    await first;
    expect(store.getState().locationReducer.results).toEqual([city('new')]);
});

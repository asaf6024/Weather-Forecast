import React from 'react';
import { render, fireEvent, wait, cleanup, act } from '@testing-library/react';
import { createStore, applyMiddleware } from 'redux';
import thunk from 'redux-thunk';
import { Provider } from 'react-redux';
import { Router } from 'react-router-dom';
import { createMemoryHistory } from 'history';
import rootReducer from '../../redux/root-reducer';
import Home from './Home';
import * as api from '../../api/openMeteo';

const weather = {
    current: { temperature: 0, code: 0 },
    daily: [{ date: '2027-01-01', code: 3, min: 0, max: 10 }],
};
const london = { id: 'om:1', name: 'London', country: 'United Kingdom', countryCode: 'GB', latitude: 51.5, longitude: -0.1 };

let locate;
beforeEach(() => {
    localStorage.clear();
    locate = null;
    navigator.geolocation = { getCurrentPosition: success => { locate = success; } };
    jest.spyOn(api, 'getWeather').mockResolvedValue(weather);
    jest.spyOn(api, 'searchCities').mockResolvedValue([london]);
    jest.spyOn(console, 'log').mockImplementation(() => { });
});
afterEach(() => { cleanup(); jest.restoreAllMocks(); });

const renderHome = (state) => {
    const history = createMemoryHistory();
    history.replace('/', state);
    const store = createStore(rootReducer, applyMiddleware(thunk));
    const view = render(<Provider store={store}><Router history={history}><Home /></Router></Provider>);
    const heading = () => view.container.querySelector('.cityHeadline');
    return { ...view, store, history, heading };
};
const coords = { coords: { latitude: 10, longitude: 20 } };

test('shows Tel Aviv by default, including a temperature of 0', async () => {
    const view = renderHome();
    await wait(() => expect(view.heading().textContent.trim()).toBe('Tel Aviv Port'));
    expect(view.container.querySelector('#degrees').textContent.trim()).toBe('0');
});

test('uses the browser location when the user has not chosen a city', async () => {
    const view = renderHome();
    act(() => locate(coords));
    await wait(() => expect(view.heading().textContent.trim()).toBe('My Location'));
    expect(api.getWeather).toHaveBeenLastCalledWith(10, 20);
});

test('a late browser location does not override the chosen city', async () => {
    const view = renderHome();
    fireEvent.change(view.getByPlaceholderText('Search'), { target: { value: 'Lon' } });
    await wait(() => view.getByText('United Kingdom'));
    fireEvent.click(view.getByText('London'));
    act(() => locate(coords));
    await wait(() => expect(view.heading().textContent.trim()).toBe('London'));
    expect(api.getWeather).not.toHaveBeenCalledWith(10, 20);
});

test('shows a message when the weather request fails', async () => {
    api.getWeather.mockRejectedValue(new Error('offline'));
    const view = renderHome();
    await wait(() => expect(view.getByRole('alert').textContent).toBe('Could not load the weather. Please try again.'));
    expect(view.container.querySelector('.spinner-border')).toBeNull();
});

test('opens a legacy favorite by name and upgrades it', async () => {
    const legacy = { ID: '999', Name: 'London, United Kingdom', CountryId: 'GB', Current: 'Sunny', Degrees: '5' };
    const view = renderHome({ favorite: legacy });
    view.store.dispatch({ type: 'ADD_TO_FAVORITES', payload: legacy });
    await wait(() => expect(view.heading().textContent.trim()).toBe('London'));
    expect(view.store.getState().favoritesReducer.favorites).toEqual([
        { ...legacy, ID: 'om:1', latitude: 51.5, longitude: -0.1 }
    ]);
});

test('explains when a legacy favorite cannot be found', async () => {
    api.searchCities.mockResolvedValue([]);
    const view = renderHome({ favorite: { ID: '999', Name: 'Nowhere, Israel', CountryId: 'IL' } });
    await wait(() => expect(view.getByRole('alert').textContent).toBe('This saved city could not be found. Please search for it again.'));
    expect(view.container.querySelector('.spinner-border')).toBeNull();
});

const oldLondon = { ID: '999', Name: 'London, United Kingdom', CountryId: 'GB' };

test('leaving a favorite that is still loading falls back to the default city', async () => {
    api.searchCities.mockReturnValue(new Promise(() => { }));
    const view = renderHome({ favorite: oldLondon });
    act(() => view.history.push('/'));
    await wait(() => expect(view.heading().textContent.trim()).toBe('Tel Aviv Port'));
});

test('leaving a favorite that was not found clears the message', async () => {
    api.searchCities.mockResolvedValue([]);
    const view = renderHome({ favorite: oldLondon });
    await wait(() => view.getByRole('alert'));
    act(() => view.history.push('/'));
    await wait(() => expect(view.heading().textContent.trim()).toBe('Tel Aviv Port'));
    expect(view.queryByRole('alert')).toBeNull();
});

test('choosing the same city again retries a failed weather request', async () => {
    api.getWeather.mockResolvedValueOnce(weather).mockRejectedValueOnce(new Error('offline'));
    const view = renderHome();
    await wait(() => view.getByText('Current Weather'));
    fireEvent.change(view.getByPlaceholderText('Search'), { target: { value: 'Lon' } });
    await wait(() => view.getByText('United Kingdom'));
    const result = () => view.container.querySelector('.locationsFounded p');
    fireEvent.click(result());
    await wait(() => view.getByRole('alert'));
    fireEvent.click(result());
    await wait(() => expect(view.heading().textContent.trim()).toBe('London'));
});

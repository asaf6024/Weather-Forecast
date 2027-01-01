import React from 'react';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { createStore, applyMiddleware } from 'redux';
import thunk from 'redux-thunk';
import { Provider } from 'react-redux';
import { Router } from 'react-router-dom';
import { createMemoryHistory } from 'history';
import rootReducer from '../../../redux/root-reducer';
import FavoriteList from './FavoritesList';

const saved = { ID: 'om:1', Name: 'London, United Kingdom', CountryId: 'GB', latitude: 51.5, longitude: -0.1, code: 3, Current: 'Overcast', Degrees: 0 };
const legacy = { ID: '215854', Name: 'Tel Aviv Port, Israel', CountryId: 'IL', Current: 'Sunny', Degrees: '' };

afterEach(cleanup);

const renderList = (unit) => {
    localStorage.clear();
    const history = createMemoryHistory();
    const store = createStore(rootReducer, applyMiddleware(thunk));
    [saved, legacy].forEach(payload => store.dispatch({ type: 'ADD_TO_FAVORITES', payload }));
    if (unit) store.dispatch({ type: 'UPDATE_DEGREES', payload: unit });
    return { ...render(<Provider store={store}><Router history={history}><FavoriteList /></Router></Provider>), history };
};

test('shows an icon by weather code, and none for a legacy entry', () => {
    const view = renderList();
    const icons = view.container.querySelectorAll('img.imageOfWeather');
    expect(icons).toHaveLength(1);
    expect(icons[0].getAttribute('src').endsWith('/cloudy.svg')).toBe(true);
});

test('converts saved Celsius degrees and tolerates an empty legacy value', () => {
    const view = renderList('Fahrenheit');
    const values = [...view.container.querySelectorAll('.favoriteDegrees')].map(e => e.textContent.trim());
    expect(values).toEqual(['32℉', '—℉']);
});

test('clicking a card opens it on the home page', () => {
    const view = renderList();
    fireEvent.click(view.getByText('Overcast'));
    expect(view.history.location.pathname).toBe('/');
    expect(view.history.location.state).toEqual({ favorite: saved });
});

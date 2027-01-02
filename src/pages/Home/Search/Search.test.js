import React from 'react';
import { render, fireEvent, cleanup, act } from '@testing-library/react';
import { createStore, applyMiddleware } from 'redux';
import thunk from 'redux-thunk';
import { Provider } from 'react-redux';
import rootReducer from '../../../redux/root-reducer';
import Search from './Search';
import * as api from '../../../api/openMeteo';

const london = { id: 'om:1', name: 'London', country: 'United Kingdom', countryCode: 'GB', latitude: 51.5, longitude: -0.1 };

beforeEach(() => {
    jest.useFakeTimers('modern');
    jest.spyOn(api, 'searchCities').mockResolvedValue([london]);
});
afterEach(() => { cleanup(); jest.useRealTimers(); jest.restoreAllMocks(); });

// lets the debounce delay pass and the mocked search resolve
const finishTyping = () => act(async () => { jest.advanceTimersByTime(500); });

test('clicking a result cancels the pending search', async () => {
    const store = createStore(rootReducer, applyMiddleware(thunk));
    const onSelect = jest.fn();
    const view = render(<Provider store={store}><Search onSelect={onSelect} /></Provider>);
    const type = value => fireEvent.change(view.getByPlaceholderText('Search'), { target: { value } });
    const list = () => view.container.querySelector('.locationsFounded');

    type('Lon');
    await finishTyping();
    type('Lond');
    fireEvent.click(view.getByText('London'));
    await finishTyping();

    expect(onSelect).toHaveBeenCalledWith(london);
    expect(list().style.display).toBe('none');
    expect(api.searchCities).toHaveBeenCalledTimes(1);
});

test.each(["Be'er Sheva", 'Be’', 'Tel-', 'St.'])('%s is searched without the English-only warning', async (value) => {
    const store = createStore(rootReducer, applyMiddleware(thunk));
    const view = render(<Provider store={store}><Search onSelect={jest.fn()} /></Provider>);
    const input = view.getByPlaceholderText('Search');

    fireEvent.change(input, { target: { value } });
    await finishTyping();

    expect(input.value).toBe(value);
    expect(view.queryByText('Only English is allowed')).toBeNull();
    expect(api.searchCities).toHaveBeenCalledWith(value.replace('’', "'"));
});

test('a non-English letter is still refused', () => {
    const store = createStore(rootReducer, applyMiddleware(thunk));
    const view = render(<Provider store={store}><Search onSelect={jest.fn()} /></Provider>);
    const input = view.getByPlaceholderText('Search');

    fireEvent.change(input, { target: { value: 'Teש' } });

    expect(input.value).toBe('Te');
    expect(view.getByText('Only English is allowed')).toBeTruthy();
});

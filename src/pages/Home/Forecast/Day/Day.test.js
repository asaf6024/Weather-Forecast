import React from 'react';
import { render, cleanup } from '@testing-library/react';
import { createStore } from 'redux';
import { Provider } from 'react-redux';
import rootReducer from '../../../../redux/root-reducer';
import Day from './Day';

afterEach(cleanup);

const temperatures = (degree, min, max) => {
    const store = createStore(rootReducer, { degreesReducer: { degree } });
    const view = render(<Provider store={store}><Day daily={[{ date: '2027-01-01', code: 3, min, max }]} /></Provider>);
    return view.container.querySelector('.font-italic p').textContent;
};

test.each([
    ['Celsius', null, 10.4, '—° - 10°'],
    ['Celsius', -3.6, null, '-4° - —°'],
    ['Celsius', 0, 0, '0° - 0°'],
    ['Fahrenheit', null, null, '—℉ - —℉'],
])('%s view of min %p and max %p is %s', (degree, min, max, expected) => {
    expect(temperatures(degree, min, max)).toBe(expected);
});

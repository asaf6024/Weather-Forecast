import React from 'react';
import { render, fireEvent, cleanup, act } from '@testing-library/react';
import { createStore, applyMiddleware } from 'redux';
import thunk from 'redux-thunk';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import rootReducer from '../../redux/root-reducer';
import { addToFavorites } from '../../redux/favorites/favorites-actions';
import Nav from './Nav';

afterEach(cleanup);

const renderAt = path => {
    const store = createStore(rootReducer, applyMiddleware(thunk));
    const view = render(<Provider store={store}><MemoryRouter initialEntries={[path]}><Nav /></MemoryRouter></Provider>);
    const active = () => Array.from(view.container.querySelectorAll('.activeLink'), el => el.textContent.trim());
    return { store, view, active };
};

test('only the current page is highlighted, also after a re-render', () => {
    const { store, active } = renderAt('/favorites');
    expect(active()).toEqual(['Favorites']);

    act(() => { store.dispatch(addToFavorites({ ID: 'om:1', Name: 'London' })); });
    expect(active()).toEqual(['Favorites']);
});

test('the highlight follows navigation', () => {
    const { view, active } = renderAt('/');
    expect(active()).toEqual(['Home']);

    fireEvent.click(view.getByText('Favorites'));
    expect(active()).toEqual(['Favorites']);
});

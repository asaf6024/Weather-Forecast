import React, { useEffect } from 'react'

import { MDBCard, MDBCol, MDBRow } from 'mdbreact'

//components
import Spinner from '../../../components/Spinner/Spinner'
import ErrorMessage from '../../../components/ErrorMessage/ErrorMessage'
import Day from './Day/Day';

//css
import './forecast.css'

import { describeWeather } from '../../../utilis/weatherCodes';
import { STORAGE_KEY, cityLabel, formatDegrees, isSameCity, toFavorite } from '../../../utilis/favorites';

// Redux
import { useSelector, useDispatch } from 'react-redux'
import { fetchWeather } from '../../../redux/weather/weather-actions';
import { addToFavorites, deleteFavoriteById } from '../../../redux/favorites/favorites-actions';

const Forecast = ({ city }) => {
    const dispatch = useDispatch()

    //redux states
    const favorites = useSelector((state) => state.favoritesReducer.favorites)
    const { data, error } = useSelector((state) => state.weatherReducer)
    const degreeState = useSelector((state) => state.degreesReducer.degree)

    useEffect(() => {
        if (city)
            dispatch(fetchWeather(city))
    }, [city, dispatch])

    //update local storage
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    }, [favorites])

    // data of a previous city is never shown under the new one
    if (!city || !data || data.cityId !== city.id)
        return city && error
            ? <ErrorMessage message={error} />
            : <MDBRow>
                <MDBCol sm='12' className='text-center'>
                    <Spinner />
                </MDBCol>
            </MDBRow>

    const saved = favorites.find(f => isSameCity(f, city))
    const weather = describeWeather(data.current.code)

    const addOrDeleteFavorite = () => {
        if (saved)
            dispatch(deleteFavoriteById(saved.ID))
        else
            dispatch(addToFavorites(toFavorite(city, data.current)))
    }

    return (
        <>
            <MDBCard className='CardOfWeather col-sm-12 customCard' style={{ padding: '0' }}>

                <MDBRow>

                    <MDBCol sm='12'>
                        <h3 className='customHeadline text-center marginAuto'> Current Weather</h3>
                    </MDBCol>

                    <MDBCol sm='12' lg='4' className='text-center marginAuto'>

                        {
                            cityLabel(city).split(',').map((n, i) => {
                                return i === 0 ?
                                    <h2 key={`city${i}`}
                                        style={n.length > 8 ? { fontSize: '30px' } : {}}
                                        className='cityHeadline'> {n}</h2>
                                    : <h3 key={`country${i}`}
                                        className='fontVarianteSmallCaps customHeadline countryHeadline'>
                                        {n}
                                    </h3>
                            })
                        }

                    </MDBCol>

                    <MDBCol sm='12' lg='4' className='text-center marginAuto'>
                        <img className='imageOfWeather' src={weather.icon} alt={weather.label}
                            height="150" style={{ maxWidth: '100%' }} />

                        <p id='currentWeather' className='font-wight-bolder'>{weather.label}</p>

                        <p style={{ fontSize: 'x-large' }}>
                            <span>
                                <span id='degrees' className='degressOfToday'>
                                    {formatDegrees(data.current.temperature, degreeState)}
                                </span>
                                <sup className='degressOfTodaySup'> {degreeState === 'Celsius' ? '°' : '℉'}</sup>
                            </span>
                        </p>
                    </MDBCol>

                    <MDBCol sm='12' lg='4' className='text-center marginAuto'>
                        <p style={{ cursor: 'pointer' }}
                            onClick={addOrDeleteFavorite}>
                            <i className={`${saved ? 'fas' : 'far'} fa-heart fa-2x`}></i>
                            <br />{saved ? 'Remove from Favorites' : 'Add to Favorites'}
                        </p>
                    </MDBCol>

                </MDBRow>
            </MDBCard>

            <MDBRow>
                <Day daily={data.daily} />
            </MDBRow>
        </>
    )
}
export default Forecast

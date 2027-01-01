import React, { useEffect, useRef, useState } from 'react'
import { MDBContainer } from 'mdbreact'
import { useDispatch } from 'react-redux'
import { useHistory, useLocation } from 'react-router-dom'

//components
import Search from './Search/Search'
import Forecast from './Forecast/Forecast'
import Geolocation from './Geolocation/Geolocation'
import ErrorMessage from '../../components/ErrorMessage/ErrorMessage'

import { DEFAULT_CITY, geoCity } from '../../utilis/cities'
import { resolveFavoriteCity } from '../../utilis/favorites'
import { replaceFavorite } from '../../redux/favorites/favorites-actions'

const Home = () => {

    const dispatch = useDispatch()
    const history = useHistory()
    const favorite = useLocation().state?.favorite

    const [city, setCity] = useState(favorite ? null : DEFAULT_CITY)
    const [favoriteError, setFavoriteError] = useState(null)
    // once the user picks a city, the browser location must not override it
    const userChose = useRef(Boolean(favorite))

    //city opened from the favorites page
    useEffect(() => {
        //left the favorite before a city was found
        if (!favorite) {
            setFavoriteError(null)
            setCity(current => current || DEFAULT_CITY)
            return
        }

        let cancelled = false
        userChose.current = true
        setCity(null)
        setFavoriteError(null)

        resolveFavoriteCity(favorite)
            .then(found => {
                if (cancelled)
                    return

                if (!found) {
                    setFavoriteError('This saved city could not be found. Please search for it again.')
                    return
                }

                setCity(found)

                //upgrade an entry saved without coordinates
                if (found.id !== favorite.ID)
                    dispatch(replaceFavorite(favorite.ID, {
                        ...favorite,
                        ID: found.id,
                        latitude: found.latitude,
                        longitude: found.longitude
                    }))
            })
            .catch(e => {
                console.log(e)
                if (!cancelled)
                    setFavoriteError('Could not load the weather. Please try again.')
            })

        return () => { cancelled = true }
    }, [favorite, dispatch])

    const chooseCity = (chosen) => {
        userChose.current = true
        setFavoriteError(null)
        //a new object, so choosing the same city again reloads it
        setCity({ ...chosen })

        if (favorite)
            history.replace({ pathname: '/' })
    }

    const handleLocate = (latitude, longitude) => {
        if (!userChose.current)
            setCity(geoCity(latitude, longitude))
    }

    return (
        <div className='container-fluid animated fadeIn'>
            <MDBContainer>

                <h1 className='text-center font-weight-bold'>Weather Forecast</h1>

                <Geolocation onLocate={handleLocate} />
                <Search onSelect={chooseCity} />

                {
                    favoriteError
                        ? <ErrorMessage message={favoriteError} />
                        : <Forecast city={city} />
                }
            </MDBContainer>
        </div>
    )
}
export default Home

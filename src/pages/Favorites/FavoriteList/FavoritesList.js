import React, { useEffect } from "react";
import { MDBCard, MDBCol, MDBRow } from "mdbreact";
import { useHistory } from 'react-router-dom';
import { MDBTooltip } from 'mdbreact'

import { describeWeather } from '../../../utilis/weatherCodes';
import { STORAGE_KEY, formatDegrees } from '../../../utilis/favorites';

//css
import './favoriteList.css'

// Redux
import { useSelector, useDispatch } from 'react-redux'
import { Link } from "react-router-dom";
import { deleteFavoriteById } from '../../../redux/favorites/favorites-actions';

const FavoriteList = () => {

    const dispatch = useDispatch()
    const history = useHistory()

    //redux STATES
    const favorites = useSelector((state) => state.favoritesReducer.favorites)
    const degreeState = useSelector((state) => state.degreesReducer.degree)

    //update local storage
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    }, [favorites])

    //delete favorite selected after 0.5 second, once it faded out
    const deleteFavorite = (id) => {
        document.getElementById(`favoritecard${id}`).classList.add('fadeOut')
        setTimeout(() => dispatch(deleteFavoriteById(id)), 500)
    }

    return (
        <MDBRow>
            {
                favorites.length > 0 ?
                    favorites.map(f => {
                        return <MDBCol sm='12' lg='4' className='text-center marginAuto animated fadeIn animated fadeIn' key={f.ID}>

                            <MDBCard id={`favoritecard${f.ID}`} style={{ margin: '15px' }}
                                className='customCard cursorPointer animated'
                                onClick={(e) => {

                                    //clicks on the delete overlay must not open the city
                                    if (e.target.className !== 'card__overlay'
                                        && e.target.className !== 'card__description bg-danger'
                                        && e.target.tagName !== 'A'
                                        && e.target.tagName !== 'I') {

                                        history.push({ pathname: '/', state: { favorite: f } })
                                    }

                                }}>

                                {
                                    f.Name.split(',').map((n, index) => {

                                        return index === 0 ?

                                            <h2 key={`customHeadline${index}`}
                                                className='customHeadline' style={{ marginTop: '50px' }}> {n}
                                            </h2>

                                            : <div key={`wrapper${index}`} className="wrapper">
                                                <div className="ribbon-wrapper-red">

                                                    <div className="ribbon-country">
                                                        <span className='fontVarianteSmallCaps'
                                                            style={n.length > 8 ? { fontSize: 'x-small' } : {}}
                                                        >{n}
                                                        </span>
                                                    </div>

                                                </div>

                                            </div>

                                    })
                                }

                                <p className='font-italic'>{f.Current}</p>

                                {
                                    f.code !== undefined &&
                                    <img className='imageOfWeather'
                                        src={describeWeather(f.code).icon}
                                        alt={describeWeather(f.code).label} height="50"
                                    />
                                }

                                <p style={{ fontSize: 'x-large' }}>
                                    <span className='favoriteDegrees'>
                                        {formatDegrees(f.Degrees, degreeState)}<sup>{degreeState === 'Celsius' ? '°' : '℉'}</sup>
                                    </span>
                                </p>

                                <div className="card__overlay">

                                    <div className='card__description bg-danger'>
                                        <span className='trashLink'>

                                            <MDBTooltip
                                                domElement
                                                tag="span"
                                                placement="top"
                                            >
                                                <i className="fas fa-trash animated fadeIn text-white"
                                                    onClick={() => deleteFavorite(f.ID)}>
                                                </i>
                                                <span>Delete</span>
                                            </MDBTooltip>

                                        </span>
                                    </div>
                                </div>

                            </MDBCard>
                        </MDBCol>
                    })
                    :
                    <MDBCol sm='12'>
                        <MDBCard className='text-center customCard animated fadeIn'>
                            <h2>Favorite list is Empty</h2>
                            <Link to='/' className='linkOfIcon'>
                                <i className="far fa-plus-square fa-5x cursorPointer"></i>
                            </Link>
                        </MDBCard>
                    </MDBCol>
            }
        </MDBRow >
    )
}
export default FavoriteList

import { MDBCol, MDBRow, MDBIcon } from 'mdbreact'
import React, { useState, useEffect, useMemo } from 'react'
import _ from "lodash";

//components
import MyModal from '../../../components/Modal/MyModal'
import ErrorMessage from '../../../components/ErrorMessage/ErrorMessage'

//css
import './search.css'

//Redux
import { useSelector, useDispatch } from 'react-redux'
import { searchLocations } from '../../../redux/location/location-actions'

const Search = (props) => {

    const dispatch = useDispatch()
    const [displayFounded, setDisplayFounded] = useState('none')
    const [modalShow, setModalShow] = useState(false)

    const { results: locations, error } = useSelector((state) => state.locationReducer)

    //Serach after 0.5 second of typing
    const debounceFindCity = useMemo(() => _.debounce((query) => {
        setDisplayFounded('block')
        dispatch(searchLocations(query))
    }, 500), [dispatch])

    useEffect(() => debounceFindCity.cancel, [debounceFindCity])

    //validate typing only in English
    const validateEnglishLetters = (e) => {
        // city names also use hyphens, apostrophes and dots
        const regex = /^[a-zA-Z0-9 '’.-]/;
        const chars = e.target.value.split('');
        const char = chars.pop();

        if (!regex.test(char)) {
            e.target.value = chars.join('');
            setModalShow(true)
        }
        else
            //phone keyboards type a curly apostrophe
            debounceFindCity(e.target.value.replace(/’/g, "'"))
    }

    const styleOfSearchedDiv = (locations) => {
        return locations.length < 2 ? { marginTop: '10px', display: displayFounded } :
            locations.length < 4 ? { marginTop: '5px', display: displayFounded } :
                locations.length < 8 ? { top: '115px', display: displayFounded } :
                    locations.length < 15 ? { top: '190px', display: displayFounded } : ''
    }

    return (
        <>
            <MDBRow>
                <MDBCol sm='12' lg='8' className='marginAuto text-center'>
                    <form className="form-inline mb-4">
                        <MDBIcon icon="search" />
                        <input className="form-control w-100"
                            type="text" placeholder="Search" aria-label="Search"
                            onChange={(e) =>
                                validateEnglishLetters(e)
                            }
                            onFocus={() => setDisplayFounded(locations.length > 0 ? 'block' : 'none')}
                        />
                    </form>
                </MDBCol>
            </MDBRow>

            {error && <ErrorMessage message={error} />}

            <MDBRow>
                <MDBCol sm='12'>
                    {
                        locations.length > 0 &&
                        <div className='locationsFounded text-center'
                            style={styleOfSearchedDiv(locations)}
                        >
                            <div className='closeDiv row'>
                                <i className="fas fa-window-close fa-2x cursorPointer col-sm-12 text-right"
                                    onClick={() => setDisplayFounded('none')}
                                ></i>
                            </div>
                            {locations.slice(0, 10).map((l) => {
                                return <p key={l.id} onClick={() => {
                                    debounceFindCity.cancel()
                                    props.onSelect(l)
                                    setDisplayFounded('none')
                                }}>
                                    <span className='font-weight-bolder'>{l.name}</span>,&nbsp;
                                    <span className='fontVarianteSmallCaps font-weight-bolder'> {l.country}</span>
                                </p>
                            })
                            }
                        </div>
                    }
                </MDBCol>
            </MDBRow>

            <MyModal
                headlineText=''
                headlineBody='Only English is allowed'
                show={modalShow}
                onHide={() => setModalShow(false)}
                ButtonCloseText='Close'
            />
        </>
    )
}

export default Search

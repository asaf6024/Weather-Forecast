import React from 'react'
import { MDBCard, MDBCol, MDBAnimation } from 'mdbreact'
import moment from "moment";

//css
import './day.css'

import { describeWeather } from '../../../../utilis/weatherCodes';
import { formatDegrees } from '../../../../utilis/favorites';

// Redux
import { useSelector } from 'react-redux'

const Day = ({ daily }) => {

    const degreeState = useSelector((state) => state.degreesReducer.degree)
    const unit = degreeState === 'Celsius' ? '°' : '℉'

    // whole degrees, converted from the exact Celsius value
    // Math.round(null) is 0, so a missing value is passed on as it is
    const show = (celsius) => formatDegrees(degreeState === 'Celsius' && celsius !== null ? Math.round(celsius) : celsius, degreeState)

    return daily.map((day, index) => {
        const weather = describeWeather(day.code)

        return <MDBCol sm='6' lg='2' className='marginAuto' key={day.date}>
            <MDBAnimation type="fadeIn" delay={`${index * 0.2}s`} className="text-center" data-mdb-animation-start="onHover">

                <MDBCard className='customCard'>
                    <div className='marginAuto text-center'>
                        <h3 className='font-weight-bolder'>{moment(day.date).format('dddd')}</h3>
                        <img className='imageOfWeather' src={weather.icon} alt={weather.label}
                            height="100" style={{ maxWidth: '100%' }} />
                        <br />
                        <span className='text-white font-weight-bolder'
                            style={{ fontSize: 'small' }}>{weather.label}
                        </span>

                        <div className='font-italic'>
                            <p>{show(day.min)}<sup>{unit}</sup> - {show(day.max)}<sup>{unit}</sup></p>
                        </div>
                    </div>

                </MDBCard>
            </MDBAnimation>

        </MDBCol>
    })
}

export default Day

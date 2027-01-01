import React from 'react'
import './footer.css'

const Footer = () => {
    return (
        <div className="footer">
            <p>This site created by <a className='text-white' target='_blank'
                rel="noreferrer"
                href='https://github.com/asaf6024'> @Asaf Almog 2021</a>
                <br />
                <small>
                <a className='text-white' target='_blank' rel="noreferrer" href='https://open-meteo.com/'>Weather data by Open-Meteo.com</a>
                {' ('}
                <a className='text-white' target='_blank' rel="noreferrer" href='https://creativecommons.org/licenses/by/4.0/'>CC BY 4.0</a>
                {') · Location data: '}
                <a className='text-white' target='_blank' rel="noreferrer" href='https://www.geonames.org/'>GeoNames</a>
                </small>
            </p>
        </div>
    )
}
export default Footer
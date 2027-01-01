import React from 'react'
import { MDBTooltip } from 'mdbreact'

//css
import './degrees.css'

// Redux
import { useSelector, useDispatch } from 'react-redux'
import { updateDegrees } from '../../../redux/degrees/degrees-actions'

const Degrees = (props) => {
    const dispatch = useDispatch()

    //redux STATE
    let degreeState = useSelector((state) => state.degreesReducer.degree)

    //set images
    const celsius = degreeState === 'Celsius'
    const fahrenheitImg = celsius ? 'fahrenheitEmpty' : 'fahrenheitFull'
    const celsiusImg = celsius ? 'celsiusFull' : 'celsiusEmpty'

    return (
        <div className='text-center degrees'>
            <MDBTooltip
                domElement
                tag="span"
                placement="bottom"
            >
                <img className='imgOfDegree cursorPointer DegreesDiv'
                    alt='fahrenheit'
                    src={`../img/${fahrenheitImg}.png`}
                    style={{ background: props.color }}
                    onClick={() => dispatch(updateDegrees('Fahrenheit'))}
                ></img>
                <span>Show degrees by Fahrenheit</span>
            </MDBTooltip>

            <MDBTooltip
                domElement
                tag="span"
                placement="bottom"
            >
                <img className='imgOfDegree cursorPointer DegreesDiv'
                    alt='celsius'
                    src={`../img/${celsiusImg}.png`}
                    style={{ background: props.color }}
                    onClick={() => dispatch(updateDegrees('Celsius'))}
                ></img>

                <span>Show degrees by Celsius</span>

            </MDBTooltip>
        </div>
    )
}
export default Degrees
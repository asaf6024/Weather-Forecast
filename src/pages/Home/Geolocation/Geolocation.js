import { useEffect, useRef } from "react";

// asks the browser for the location once; if it is refused the current city stays
const Geolocation = ({ onLocate }) => {

    const onLocateRef = useRef(onLocate)
    onLocateRef.current = onLocate

    useEffect(() => {

        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser')
            return
        }

        let mounted = true
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                if (mounted)
                    onLocateRef.current(coords.latitude, coords.longitude)
            },
            () => { }
        )

        return () => { mounted = false }
    }, [])

    return null
}
export default Geolocation

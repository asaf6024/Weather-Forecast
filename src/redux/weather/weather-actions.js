import { getWeather } from "../../api/openMeteo";

let lastRequestId = 0;

export const fetchWeather = (city) => async dispatch => {
    const requestId = ++lastRequestId;
    dispatch({ type: 'FETCH_WEATHER_REQUEST', requestId });

    try {
        const weather = await getWeather(city.latitude, city.longitude);
        dispatch({ type: 'FETCH_WEATHER_SUCCESS', requestId, payload: { cityId: city.id, ...weather } });
    }
    catch (e) {
        console.log(e);
        dispatch({ type: 'FETCH_WEATHER_FAILURE', requestId, error: 'Could not load the weather. Please try again.' });
    }
};

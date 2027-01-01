import { searchCities } from "../../api/openMeteo";

let lastRequestId = 0;

export const searchLocations = (query) => async dispatch => {
    const requestId = ++lastRequestId;
    dispatch({ type: 'SEARCH_LOCATIONS_REQUEST', requestId });

    try {
        const results = await searchCities(query);
        dispatch({ type: 'SEARCH_LOCATIONS_SUCCESS', requestId, payload: results });
    }
    catch (e) {
        console.log(e);
        dispatch({ type: 'SEARCH_LOCATIONS_FAILURE', requestId, error: 'City search failed. Please try again.' });
    }
};

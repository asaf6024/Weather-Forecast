const initialState = {
    results: [],
    error: null,
    requestId: 0
};

export default function locationReducer(state = initialState, action) {

    if (action.type === "SEARCH_LOCATIONS_REQUEST")
        return { ...state, error: null, requestId: action.requestId };

    // ignore responses of requests that were replaced by a newer one
    if (action.requestId !== state.requestId)
        return state;

    switch (action.type) {

        case "SEARCH_LOCATIONS_SUCCESS":
            return { ...state, results: action.payload };

        case "SEARCH_LOCATIONS_FAILURE":
            return { ...state, results: [], error: action.error };

        default:
            return state;
    }
}

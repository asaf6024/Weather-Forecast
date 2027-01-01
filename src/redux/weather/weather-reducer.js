const initialState = {
    data: null,
    loading: false,
    error: null,
    requestId: 0
};

export default function weatherReducer(state = initialState, action) {

    if (action.type === "FETCH_WEATHER_REQUEST")
        return { data: null, loading: true, error: null, requestId: action.requestId };

    // ignore responses of requests that were replaced by a newer one
    if (action.requestId !== state.requestId)
        return state;

    switch (action.type) {

        case "FETCH_WEATHER_SUCCESS":
            return { ...state, data: action.payload, loading: false };

        case "FETCH_WEATHER_FAILURE":
            return { ...state, error: action.error, loading: false };

        default:
            return state;
    }
}

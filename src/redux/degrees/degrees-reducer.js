const initialState = {
    degree: 'Celsius'

};


export default function degreesReducer(state = initialState, action) {

    switch (action.type) {

        case "GET_DEGREES":
            return { ...state }

        case "UPDATE_DEGREES":
            return { degree: action.payload };

        default:
            return state;
    }
}

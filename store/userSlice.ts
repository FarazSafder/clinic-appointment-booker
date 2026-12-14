import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface UserState {
    id: number | null
    first_name: string;
    fhir_id: string;
    middle_name: string | null
    last_name: string
    phone: string;
    email: string;
    role: string;
    is_active: boolean;
    last_login_at: Date | null;
    access_token: string | null
}

const initialState: UserState = {
    access_token: null,
    id: null,
    fhir_id: '',
    first_name: '',
    middle_name: '',
    last_name: '',
    phone: '',
    email: '',
    role: '',
    is_active: false,
    last_login_at: null
}

const user = createSlice({
    name: "User",
    initialState,
    reducers: {
        // settoken(state, action: PayloadAction<string>) {
        //     state.token = action.payload
        // },
        // removetoken(state) {
        //     state.token = null
        // }

        updateCurrentUser(state, action: PayloadAction<UserState>) {
            Object.assign(state, action.payload)
        },
        currentUser(_state, action: PayloadAction<UserState>) {
            return action.payload
        },
        removeCurrentUser() {
            return initialState;
        }
    }
})


export const { updateCurrentUser, currentUser, removeCurrentUser } = user.actions
export default user.reducer
import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
    token: string | null;
    username: string | null;
    isAuthenticated: boolean;
}

const initialState: AuthState = {
    token: localStorage.getItem('token') || null,
    username: localStorage.getItem('username') || null,
    isAuthenticated: !!localStorage.getItem('token')
};

export const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        loginSuccess: (state, action: PayloadAction<{ token: string; username: string }>) => {
            state.token = action.payload.token;
            state.username = action.payload.username;
            state.isAuthenticated = true;
            localStorage.setItem('token', action.payload.token);
            localStorage.setItem('username', action.payload.username);
        },
        logout: (state) => {
            state.token = null;
            state.username = null;
            state.isAuthenticated = false;
            localStorage.removeItem('token');
            localStorage.removeItem('username');
        },
        updateUsername: (state, action: PayloadAction<string>) => {
            state.username = action.payload;
            localStorage.setItem('username', action.payload);
        }
    }
});

export const { loginSuccess, logout, updateUsername } = authSlice.actions;
export default authSlice.reducer;

import { configureStore } from '@reduxjs/toolkit';
import proxyReducer from './slices/proxySlice';
import authReducer from './slices/authSlice';

export const store = configureStore({
    reducer: {
        proxy: proxyReducer,
        auth: authReducer
    }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

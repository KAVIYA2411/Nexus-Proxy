import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export interface HttpRequest {
    id: string;
    method: string;
    url: string;
    headers: Record<string, string>;
    body: string;
    response?: HttpResponse;
}

export interface HttpResponse {
    statusCode: number;
    statusMessage: string;
    headers: Record<string, string>;
    body: string;
}

interface ProxyState {
    requests: HttpRequest[];
    activeRequest: HttpRequest | null;
    isIntercepting: boolean;
    repeaterDraft: HttpRequest | null;
    intruderDraft: HttpRequest | null;
}

const initialState: ProxyState = {
    requests: [],
    activeRequest: null,
    isIntercepting: false,
    repeaterDraft: null,
    intruderDraft: null,
};

export const proxySlice = createSlice({
    name: 'proxy',
    initialState,
    reducers: {
        setIntercepting: (state, action: PayloadAction<boolean>) => {
            state.isIntercepting = action.payload;
        },
        addRequest: (state, action: PayloadAction<HttpRequest>) => {
            state.requests.unshift(action.payload); // Add to top
        },
        updateRequestResponse: (state, action: PayloadAction<{ id: string; response: HttpResponse }>) => {
            const req = state.requests.find(r => r.id === action.payload.id);
            if (req) {
                req.response = action.payload.response;
            }
            if (state.activeRequest && state.activeRequest.id === action.payload.id) {
                state.activeRequest.response = action.payload.response;
            }
        },
        addInterceptedRequest: (state, action: PayloadAction<HttpRequest>) => {
            state.requests.unshift(action.payload);
        },
        removeRequest: (state, action: PayloadAction<string>) => {
            state.requests = state.requests.filter(req => req.id !== action.payload);
        },
        setActiveRequest: (state, action: PayloadAction<HttpRequest | null>) => {
            state.activeRequest = action.payload;
        },
        clearRequests: (state) => {
            state.requests = [];
            state.activeRequest = null;
        },
        setRepeaterDraft: (state, action: PayloadAction<HttpRequest | null>) => {
            state.repeaterDraft = action.payload;
        },
        setIntruderDraft: (state, action: PayloadAction<HttpRequest | null>) => {
            state.intruderDraft = action.payload;
        }
    }
});

export const { setIntercepting, addRequest, updateRequestResponse, setActiveRequest, clearRequests, addInterceptedRequest, removeRequest, setRepeaterDraft, setIntruderDraft } = proxySlice.actions;
export default proxySlice.reducer;

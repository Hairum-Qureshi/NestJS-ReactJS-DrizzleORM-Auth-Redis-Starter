import axios from "axios";
import createAuthRefreshInterceptor from "axios-auth-refresh";
import { useAuthStore } from "../stores/auth.store";
import { queryClient } from "./queryClient";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

const API_CONFIG = {
	baseURL: BACKEND_URL,
	withCredentials: true
};

// The centralized API instance for regular application requests
export const api = axios.create(API_CONFIG);

// Refresh requests without automatic refreshing
const refreshApi = axios.create(API_CONFIG);

const refreshAuthLogic = async () => {
	try {
		await refreshApi.post("/api/auth/refresh");
	} catch (error) {
		if (
			axios.isAxiosError(error) &&
			[401, 403].includes(error.response?.status ?? 0)
		) {
			useAuthStore.getState().setStatus("unauthenticated");
			queryClient.clear();
		}

		throw error;
	}
};

// This basically means that whenever a request is made through this particular Axios instance and it receives a 401 response, attempt to execute refreshAuthLogic, unless the request is excluded from interception.
createAuthRefreshInterceptor(api, refreshAuthLogic, {
	statusCodes: [401]
});
// api - Axios instance whose responses will be intercepted
// refreshAuthLogic - Function to execute when authentication needs refreshing
// 401 status code - HTTP status codes that trigger refresh logic

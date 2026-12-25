import { useEffect } from "react";
import { useCurrentUser } from "./useCurrentUser";
import { useAuthStore } from "../stores/auth.store";

export default function useInitializeAuth() {
	const status = useAuthStore(state => state.status);
	const setStatus = useAuthStore(state => state.setStatus);

	// Only automatically fetch the current user through this initialization hook while we're determining whether the user is authenticated. Once we've established the authentication status, the initialization hook has fulfilled its purpose.
	const { data, isSuccess, error } = useCurrentUser(status === "initializing");

	useEffect(() => {
		if (status === "initializing" && isSuccess && data)
			setStatus("authenticated");
	}, [status, isSuccess, data, setStatus]);

	return { error };
}

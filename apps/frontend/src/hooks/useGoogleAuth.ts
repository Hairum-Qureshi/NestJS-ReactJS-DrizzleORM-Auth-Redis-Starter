import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UseGoogleAuthHook } from "@repo/shared-types";
import { api } from "../lib/api";
import { useAuthStore } from "../stores/auth.store";
import type { AxiosAuthRefreshRequestConfig } from "axios-auth-refresh";

export default function useGoogleAuth(): UseGoogleAuthHook {
	const navigate = useNavigate();
	const queryClient = useQueryClient();

	const googleSignInMutation = useMutation({
		mutationFn: async (credential: string) => {
			await api.post("/api/auth/google/sign-in", {}, {
				headers: {
					Authorization: `Bearer ${credential}`
				},
				skipAuthRefresh: true // we need to skip it if we get a 401 here for an invalid Google credential so that doesn't trigger the refresh logic
			} as AxiosAuthRefreshRequestConfig);
		},
		onSuccess: () => {
			useAuthStore.getState().setStatus("authenticated");
			navigate("/profile");
		}
	});

	const {
		mutateAsync: signOutMutation,
		isPending: signOutIsPending,
		isError: signOutIsError
	} = useMutation({
		mutationFn: async () => {
			await api.post("/api/auth/sign-out", {});
		},
		onSuccess: () => {
			queryClient.setQueryData(["currentUser"], null);
			useAuthStore.getState().setStatus("unauthenticated");
		}
	});

	return {
		googleSignInMutation: googleSignInMutation.mutateAsync,
		signOut: signOutMutation,
		signOutIsPending,
		signOutIsError
	};
}

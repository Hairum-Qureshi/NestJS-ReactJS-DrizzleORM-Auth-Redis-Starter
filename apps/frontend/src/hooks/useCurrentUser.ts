import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { UserPayload } from "@repo/shared-types";

// 'enabled = true' allows us to control when the query automatically executes without breaking existing calls to the hook.
export function useCurrentUser(enabled = true) {
	return useQuery({
		queryKey: ["currentUser"],
		queryFn: async ({ signal }): Promise<UserPayload> => {
			const { data } = await api.get<UserPayload>("/api/auth/current-user", {
				signal // Allows React Query to cancel the Axios request when necessary. This will be particularly useful when we address cache cleanup during sign-out.
			});

			return data;
		},
		enabled, // This parameter determines whether React Query should automatically execute the query.
		staleTime: 5 * 60 * 1000,
		retry: false
	});
}

import { create } from "zustand";

type AuthStatus = "initializing" | "authenticated" | "unauthenticated";

type AuthState = {
	status: AuthStatus;
	setStatus: (status: AuthStatus) => void;
};

export const useAuthStore = create<AuthState>(set => ({
	status: "initializing",
	setStatus: status => set({ status })
}));

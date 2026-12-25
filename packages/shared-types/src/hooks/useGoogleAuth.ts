interface UseGoogleAuthHook {
	googleSignInMutation: (credential: string) => Promise<void>;
	signOut: () => Promise<void>;
	signOutIsPending: boolean;
	signOutIsError: boolean;
}

export type { UseGoogleAuthHook };

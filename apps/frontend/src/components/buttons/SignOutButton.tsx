import useGoogleAuth from "../../hooks/useGoogleAuth";
import { useAuthStore } from "../../stores/auth.store";

export default function SignOutButton() {
	const status = useAuthStore(state => state.status);
	const { signOut, signOutIsPending } = useGoogleAuth();

	return (
		<button
			onClick={() => signOut()}
			disabled={status !== "authenticated"}
			className="px-4 py-2 bg-red-500 text-white
               rounded disabled:opacity-50 hover:cursor-pointer"
		>
			{signOutIsPending ? "Signing out..." : "Sign out"}
		</button>
	);
}

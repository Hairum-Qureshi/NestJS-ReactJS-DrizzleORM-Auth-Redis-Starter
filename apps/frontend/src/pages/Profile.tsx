import SignOutButton from "../components/buttons/SignOutButton";
import { Link } from "react-router-dom";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useAuthStore } from "../stores/auth.store";
import useGoogleAuth from "../hooks/useGoogleAuth";

export default function Profile() {
	const status = useAuthStore(state => state.status);

	// This is perfectly fine because your AuthWrapper guarantees that Profile only mounts when the authentication status is "authenticated".
	const { data: user } = useCurrentUser();
	const { signOutIsError } = useGoogleAuth();

	return (
		<div className="p-20">
			<Link to="/" className="text-blue-500 hover:underline">
				Go back to Home
			</Link>
			<h3 className="text-2xl font-bold my-4">Profile Page</h3>
			<SignOutButton />
			{signOutIsError && status === "authenticated" && (
				<p className="text-sm text-red-500">
					Unable to sign out. Please try again.
				</p>
			)}
			<div className="mt-4">
				<p>User: {user ? JSON.stringify(user, null, 3) : "Not available"}</p>
			</div>
		</div>
	);
}

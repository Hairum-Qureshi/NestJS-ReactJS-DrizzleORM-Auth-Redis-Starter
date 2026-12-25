import GoogleOAuthButton from "../components/buttons/GoogleOAuthButton";
import { useAuthStore } from "../stores/auth.store";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { Link } from "react-router-dom";
import SignOutButton from "../components/buttons/SignOutButton";
import useGoogleAuth from "../hooks/useGoogleAuth";

export default function Home() {
	const status = useAuthStore(state => state.status);

	// When accessing current-user data inside a public route or component, you should pass an explicit enabled condition to the useCurrentUser hook. Without the enabled condition, every unauthenticated visitor could trigger a current-user request, receive a 401, and unnecessarily trigger the Axios refresh interceptor.
	const { data: user } = useCurrentUser(status === "authenticated");
	const { signOutIsError } = useGoogleAuth();

	return (
		<div className="min-h-screen max-h-auto p-10 bg-white relative overflow-hidden flex flex-col">
			<div className="flex my-10 flex-col items-center gap-10">
				{status === "authenticated" && user ? (
					<h1 className="text-3xl font-bold">
						Welcome back, {user.first_name}!
					</h1>
				) : (
					<h1 className="text-3xl font-bold">Welcome to the website!</h1>
				)}
				{status === "authenticated" ? (
					<>
						<Link to="/profile" className="text-blue-500 hover:underline">
							Visit your profile
						</Link>
						<SignOutButton />
						{signOutIsError && status === "authenticated" && (
							<p className="text-sm text-red-500">
								Unable to sign out. Please try again.
							</p>
						)}
					</>
				) : (
					<>
						<h1 className="text-3xl font-semibold text-black">
							Click below to sign into Google!
						</h1>
						<GoogleOAuthButton />
					</>
				)}
			</div>
		</div>
	);
}

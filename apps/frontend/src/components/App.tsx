import { BrowserRouter, Route, Routes } from "react-router-dom";
import AuthWrapper from "./middleware/AuthWrapper";
import Home from "../pages/Home";
import Profile from "../pages/Profile";
import NotFound from "../pages/NotFound";
import { GoogleOAuthProvider } from "@react-oauth/google";
import useInitializeAuth from "../hooks/useIntializeAuth";
import { useAuthStore } from "../stores/auth.store";
import "../css/index.css";

export default function App() {
	const { error } = useInitializeAuth();
	const status = useAuthStore(state => state.status);

	if (status === "initializing") {
		if (error) return <p>Unable to verify your session. Please reload.</p>;

		return <p>Initializing authentication...</p>;
	}

	return (
		<BrowserRouter>
			<GoogleOAuthProvider
				clientId={import.meta.env.VITE_GOOGLE_OAUTH_CLIENT_ID}
			>
				<Routes>
					<Route path="/" element={<Home />} />
					<Route element={<AuthWrapper />}>
						<Route path="/profile" element={<Profile />} />
					</Route>
					<Route path="*" element={<NotFound />} />
				</Routes>
			</GoogleOAuthProvider>
		</BrowserRouter>
	);
}

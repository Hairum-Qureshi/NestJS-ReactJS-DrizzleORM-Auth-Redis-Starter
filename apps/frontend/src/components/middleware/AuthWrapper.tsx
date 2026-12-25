import { useAuthStore } from "../../stores/auth.store";
import { Navigate, Outlet } from "react-router-dom";

export default function AuthWrapper() {
	const status = useAuthStore(state => state.status);

	if (status !== "authenticated") return <Navigate to="/" replace />;

	return <Outlet />;
}

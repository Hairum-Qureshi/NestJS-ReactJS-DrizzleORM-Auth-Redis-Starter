import { GoogleLogin } from "@react-oauth/google";
import useGoogleAuth from "../../hooks/useGoogleAuth";

export default function GoogleOAuthButton() {
	const { googleSignInMutation } = useGoogleAuth();

	return (
		<GoogleLogin
			onSuccess={credentialResponse => {
				if (!credentialResponse.credential) return;

				googleSignInMutation(credentialResponse.credential);
			}}
			onError={() => {
				console.log("Login Failed");
			}}
		/>
	);
}

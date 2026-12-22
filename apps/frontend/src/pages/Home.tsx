import GoogleOAuthButton from "../components/GoogleOAuthButton";

export default function Home() {
	return (
		<div className="min-h-screen max-h-auto p-10 bg-white relative overflow-hidden flex flex-col">
			<div className="flex my-10 flex-col items-center gap-10">
				<h1 className="text-3xl font-semibold text-black">
					Click below to sign into Google!
				</h1>
				<GoogleOAuthButton />
			</div>
		</div>
	);
}

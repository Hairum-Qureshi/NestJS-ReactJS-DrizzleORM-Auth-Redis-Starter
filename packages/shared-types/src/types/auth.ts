type AuthRequest = Request & {
	user: {
		sub: string;
		email: string;
		iat: number;
		exp: number;
	};
};

export type { AuthRequest };

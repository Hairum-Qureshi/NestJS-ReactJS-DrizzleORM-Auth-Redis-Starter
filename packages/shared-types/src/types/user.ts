type UserPayload = {
	id: string;
	first_name: string;
	last_name: string;
	email: string;
	profile_picture: string;
	created_at: Date | null;
	updated_at: Date | null;
};

export type { UserPayload };

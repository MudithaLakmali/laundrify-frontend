export const API_BASE_URL = "http://localhost:8080/api/auth";

export type AuthResponse = {
	token: string | null;
	refreshToken?: string | null;
	message: string;
	success: boolean;
	userId: string | null;
	email: string | null;
	name?: string | null;
	role: string | null;
	expiresIn?: number;
};

export const parseAuthResponse = async (res: Response): Promise<AuthResponse> => {
	if (res.headers.get("content-type")?.includes("application/json")) {
		const payload = await res.json();
		return {
			token: payload.token ?? null,
			refreshToken: payload.refreshToken ?? null,
			message: payload.message ?? (res.ok ? "Request successful" : payload.error ?? `Request failed with status ${res.status}`),
			success: typeof payload.success === "boolean" ? payload.success : res.ok,
			userId: payload.userId ?? payload.id ?? null,
			email: payload.email ?? null,
			name: payload.name ?? ([payload.firstName, payload.lastName].filter(Boolean).join(" ") || null),
			role: payload.role ?? null,
			expiresIn: payload.expiresIn,
		};
	}

	const fallbackMessage = await res.text();
	return {
		token: null,
		refreshToken: null,
		message: fallbackMessage || `Request failed with status ${res.status}`,
		success: res.ok,
		userId: null,
		email: null,
		name: null,
		role: null,
	};
};

export const storeTokens = (token: string) => {
	if (typeof window !== "undefined") {
		localStorage.setItem("laundrifyToken", token);
	}
};

export const clearTokens = () => {
	if (typeof window !== "undefined") {
		localStorage.removeItem("laundrifyToken");
	}
};

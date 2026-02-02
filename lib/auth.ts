export const API_BASE_URL = "http://localhost:8080/api/auth";

export type AuthResponse = {
	token: string | null;
	refreshToken: string | null;
	message: string;
	success: boolean;
	userId: string | null;
	email: string | null;
	name: string | null;
	role: string | null;
};

export const parseAuthResponse = async (res: Response): Promise<AuthResponse> => {
	if (res.headers.get("content-type")?.includes("application/json")) {
		return res.json();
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

export const storeTokens = (token: string, refreshToken?: string | null) => {
	if (typeof window !== "undefined") {
		localStorage.setItem("laundrifyToken", token);
		if (refreshToken) {
			localStorage.setItem("laundrifyRefreshToken", refreshToken);
		}
	}
};

export const clearTokens = () => {
	if (typeof window !== "undefined") {
		localStorage.removeItem("laundrifyToken");
		localStorage.removeItem("laundrifyRefreshToken");
	}
};

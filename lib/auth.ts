import { AuthResponse, User } from "@/lib/types";

export const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8080";
export const AUTH_BASE_URL = `${API_BASE}/api/auth`;
export const AUTH_TOKEN_KEY = "laundrifyToken";
export const AUTH_USER_KEY = "laundrifyUser";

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

export const toUserFromAuth = (auth: AuthResponse): User | null => {
	if (!auth.userId || !auth.role) {
		return null;
	}

	return {
		userId: auth.userId,
		email: auth.email || "",
		name: auth.name || auth.email || "User",
		role: auth.role,
	};
};

export const storeSession = (user: User, token: string, refreshToken?: string | null) => {
	if (typeof window === "undefined") {
		return;
	}

	localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
	localStorage.setItem(AUTH_TOKEN_KEY, token);
	if (refreshToken) {
		localStorage.setItem("laundrifyRefreshToken", refreshToken);
	}
};

export const clearSession = () => {
	if (typeof window === "undefined") {
		return;
	}

	localStorage.removeItem(AUTH_USER_KEY);
	localStorage.removeItem(AUTH_TOKEN_KEY);
	localStorage.removeItem("laundrifyRefreshToken");
};

export const getStoredSession = (): { user: User | null; token: string | null } => {
	if (typeof window === "undefined") {
		return { user: null, token: null };
	}

	const token = localStorage.getItem(AUTH_TOKEN_KEY);
	const rawUser = localStorage.getItem(AUTH_USER_KEY);

	if (!token || !rawUser) {
		return { user: null, token: null };
	}

	try {
		const user = JSON.parse(rawUser) as User;
		return { user, token };
	} catch {
		clearSession();
		return { user: null, token: null };
	}
};

export const getDashboardPathByRole = (role: string) => {
	const normalized = role.toUpperCase();
	if (normalized === "CUSTOMER") return "/customer/dashboard";
	if (normalized === "DRIVER") return "/driver/dashboard";
	if (normalized === "LAUNDRY") return "/laundry/dashboard";
	if (normalized === "ADMIN") return "/admin/dashboard";
	return "/";
};

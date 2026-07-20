"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { clearSession, getStoredSession, storeSession } from "@/lib/auth";
import { User, UserRole } from "@/lib/types";

type LoginUser = Pick<User, "userId" | "email" | "name" | "role">;

type AuthContextType = {
	user: User | null;
	token: string | null;
	login: (userData: LoginUser, token: string, refreshToken?: string | null) => void;
	logout: () => void;
	isAuthenticated: boolean;
	isHydrated: boolean;
	hasRole: (roles: UserRole[]) => boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export { AuthContext }; // Export the context itself

export const AuthProvider = ({ children }: { children: ReactNode }) => {
	const [user, setUser] = useState<User | null>(null);
	const [token, setToken] = useState<string | null>(null);
	const [isHydrated, setIsHydrated] = useState(false);

	useEffect(() => {
		const session = getStoredSession();
		setUser(session.user);
		setToken(session.token);
		setIsHydrated(true);
	}, []);

	const login = (userData: LoginUser, authToken: string, refreshToken?: string | null) => {
		setUser(userData);
		setToken(authToken);
		storeSession(userData, authToken, refreshToken);
	};

	const logout = () => {
		setUser(null);
		setToken(null);
		clearSession();
	};

	const hasRole = (roles: UserRole[]) => !!user && roles.includes(user.role);

	return (
		<AuthContext.Provider
			value={{
				user,
				token,
				login,
				logout,
				isAuthenticated: !!user && !!token,
				isHydrated,
				hasRole,
			}}
		>
			{children}
		</AuthContext.Provider>
	);
};

export const useAuth = () => {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error("useAuth must be used within AuthProvider");
	}
	return context;
};

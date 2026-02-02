"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { clearTokens } from "@/lib/auth";

type User = {
	userId: string;
	email: string;
	name: string;
	role: string;
};

type AuthContextType = {
	user: User | null;
	login: (userData: User, token: string, refreshToken?: string | null) => void;
	logout: () => void;
	isAuthenticated: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export { AuthContext }; // Export the context itself

export const AuthProvider = ({ children }: { children: ReactNode }) => {
	const [user, setUser] = useState<User | null>(null);
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
		if (typeof window !== "undefined") {
			const storedUser = localStorage.getItem("laundrifyUser");
			if (storedUser) {
				try {
					setUser(JSON.parse(storedUser));
				} catch (error) {
					console.error("Failed to parse user data:", error);
					localStorage.removeItem("laundrifyUser");
				}
			}
		}
	}, []);

	const login = (userData: User, token: string, refreshToken?: string | null) => {
		setUser(userData);
		if (typeof window !== "undefined") {
			localStorage.setItem("laundrifyUser", JSON.stringify(userData));
			localStorage.setItem("laundrifyToken", token);
			if (refreshToken) {
				localStorage.setItem("laundrifyRefreshToken", refreshToken);
			}
		}
	};

	const logout = () => {
		setUser(null);
		if (typeof window !== "undefined") {
			localStorage.removeItem("laundrifyUser");
		}
		clearTokens();
	};

	return (
		<AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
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

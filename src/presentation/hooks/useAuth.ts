"use client";

import { useEffect, useState } from "react";
import type { User } from "@/src/domain/entities/User";
import { useApi } from "./useApi";

type LoginPayload = { cedula: string; password: string };

type RegisterPayload = {
  cedula: string;
  nombres: string;
  apellidos: string;
  especialidad: string;
  email: string;
  telefono?: string;
  password: string;
  confirmPassword: string;
};

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isReady, setIsReady] = useState(false);
  const { isLoading, makeRequest } = useApi();

  useEffect(() => {
    const savedUser = localStorage.getItem("userData");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsReady(true);
  }, []);

  const login = async (loginData: LoginPayload) => {
    const { ok, data, error } = await makeRequest<{
      user: User;
      redirectUrl: string;
      token: string;
    }>("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(loginData),
    });

    if (ok) {
      setUser(data!.user);
      localStorage.setItem("userData", JSON.stringify(data!.user));
      localStorage.setItem("token", data!.token);
    }
    return { ok, redirectUrl: data?.redirectUrl, error, token: data?.token };
  };

  const register = async (registerData: RegisterPayload) => {
    const { ok, data, error } = await makeRequest<{
      message: string;
    }>("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(registerData),
    });

    return { ok, message: data?.message, error };
  };

  const logout = async () => {
    try {
      await makeRequest("/api/auth/logout", {
        method: "POST",
      });
    } catch (error) {
      console.error("Error calling logout API:", error);
    } finally {
      setUser(null);
      localStorage.removeItem("userData");
      localStorage.removeItem("token");
    }
  };

  const sendCode = async (email: string) => {
    const { ok, error } = await makeRequest("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }); 
    return { ok, error };
  };

  const resetPassword = async (
    email: string,
    code: string,
    password: string
  ) => {
    const { ok, error } = await makeRequest("/api/auth/reset-password", {
      method: "PUT",
      body: JSON.stringify({ email, code, password }),
    });
    return { ok, error };
  };

  return {
    user,
    isReady,
    isLoading,
    login,
    register,
    logout,
    sendCode,
    resetPassword,
    isAuthenticated: !!user,
  };
};



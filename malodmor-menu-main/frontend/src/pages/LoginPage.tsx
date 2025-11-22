// frontend/src/pages/LoginPage.tsx

import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import apiClient from "../services/api";
import { useNavigate } from "react-router-dom";

export const LoginPage = () => {
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("password");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const auth = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // The path is just the function name, which is 'login'
      const response = await apiClient.post("/login", { email, password });

      if (response.data.token) {
        auth.login(response.data.token);
        navigate("/admin");
      }
    } catch (err: any) {
      if (err.response) {
        // Use the error message from the backend if it exists
        const errorMessage =
          err.response.data?.message || `Error ${err.response.status}`;
        setError(errorMessage);
      } else {
        setError("Network Error: Could not connect to the server.");
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="p-8 bg-white rounded-lg shadow-md w-full max-w-sm"
      >
        <h1 className="text-2xl font-bold mb-6 text-center">Admin Login</h1>
        {error && (
          <p className="text-red-500 text-center mb-4 break-words">{error}</p>
        )}
        <div className="mb-4">
          <label className="block mb-2 font-medium text-gray-700">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-amber-900"
            required
          />
        </div>
        <div className="mb-6">
          <label className="block mb-2 font-medium text-gray-700">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-amber-900"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full p-3 text-white bg-amber-900 rounded-lg font-semibold hover:bg-amber-900 disabled:bg-amber-900"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
};

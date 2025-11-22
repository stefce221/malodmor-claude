import React, { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, LogIn, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import apiClient from "../services/api";
import { useNavigate } from "react-router-dom";
import Logo from "../assets/logo.png";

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
      const response = await apiClient.post("/login", { email, password });

      if (response.data.token) {
        auth.login(response.data.token);
        navigate("/admin");
      }
    } catch (err: any) {
      if (err.response) {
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
    <div className="min-h-screen bg-gradient-to-br from-cream-100 via-cream-200 to-cream-300 flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-terracotta-200/20 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-pattern-dots opacity-20" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative w-full max-w-md"
      >
        {/* Card */}
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-soft-2xl overflow-hidden border border-cream-200">
          {/* Header */}
          <div className="relative bg-gradient-to-r from-espresso-800 to-espresso-900 px-8 py-10 text-center">
            {/* Logo */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-24 h-24 mx-auto mb-4 bg-white/10 rounded-full p-3 backdrop-blur-sm"
            >
              <img
                src={Logo}
                alt="Mal Odmor"
                className="w-full h-full object-contain drop-shadow-lg"
              />
            </motion.div>

            <h1 className="text-2xl font-bold text-cream-100 mb-1">
              Welcome Back
            </h1>
            <p className="text-cream-300 text-sm">
              Sign in to manage your restaurant
            </p>

            {/* Decorative bar */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-400 via-brand-500 to-brand-400" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 p-4 bg-terracotta-50 border border-terracotta-200 rounded-xl text-terracotta-700"
              >
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm font-medium">{error}</p>
              </motion.div>
            )}

            {/* Email Field */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-espresso-700">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="w-5 h-5 text-espresso-400" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-cream-50 border-2 border-cream-200 rounded-xl text-espresso-800 placeholder-espresso-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-200/50 transition-all duration-200"
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-espresso-700">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="w-5 h-5 text-espresso-400" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-cream-50 border-2 border-cream-200 rounded-xl text-espresso-800 placeholder-espresso-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-200/50 transition-all duration-200"
                  placeholder="Enter your password"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
              className="w-full py-4 bg-gradient-to-r from-espresso-800 to-espresso-900 text-cream-100 font-semibold rounded-xl shadow-soft-md hover:shadow-soft-lg disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2"
            >
              {loading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-5 h-5 border-2 border-cream-300 border-t-transparent rounded-full"
                />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign In
                </>
              )}
            </motion.button>
          </form>
        </div>

        {/* Footer text */}
        <p className="text-center text-sm text-espresso-500 mt-6">
          Mal Odmor Restaurant Management
        </p>
      </motion.div>
    </div>
  );
};

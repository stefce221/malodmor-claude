import React, { useState, useEffect } from "react";
import apiClient from "../../services/api";
import { type HeaderInfo } from "../../types";

interface HeaderInfoFormProps {
  headerInfo: HeaderInfo | null;
  onSave: (savedInfo: HeaderInfo) => void;
}

export const HeaderInfoForm = ({ headerInfo, onSave }: HeaderInfoFormProps) => {
  const [number, setNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (headerInfo) {
      setNumber(headerInfo.restaurantNumber);
    }
  }, [headerInfo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        id: headerInfo?.id, // Send the ID if it exists
        restaurantNumber: number,
      };
      const response = await apiClient.post("/editHeader", payload);
      onSave(response.data.header_info);
      setSuccess("Info saved successfully!");
      // Clear the success message after a few seconds
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to save header info.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-sm text-red-500">{error}</p>}
      {success && <p className="text-sm text-green-500">{success}</p>}
      <div>
        <label
          htmlFor="restaurantNumber"
          className="block text-sm font-medium text-gray-700"
        >
          Restaurant Phone Number
        </label>
        <div className="mt-1 flex rounded-md shadow-sm">
          <input
            type="text"
            id="restaurantNumber"
            name="restaurantNumber"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            className="flex-1 block w-full rounded-none rounded-l-md border-gray-300 focus:ring-amber-900 focus:border-amber-900 sm:text-sm"
            placeholder="+389 12 345 678"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-r-md text-white bg-amber-900 hover:bg-amber-900 disabled:bg-amber-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-900"
          >
            {loading ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </form>
  );
};

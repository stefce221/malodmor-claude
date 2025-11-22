// frontend/src/components/forms/GroupForm.tsx

import React, { useState, useEffect } from "react";
import apiClient from "../../services/api";
import { type Group } from "../../types";

type EditableGroup = Omit<Group, "id" | "isMainGroup"> & { id?: string };

interface GroupFormProps {
  groupToEdit?: EditableGroup | null;
  onSave: (group: Group) => void;
  onCancel: () => void;
}

export const GroupForm = ({
  groupToEdit,
  onSave,
  onCancel,
}: GroupFormProps) => {
  const [formData, setFormData] = useState<EditableGroup>({ groupName: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (groupToEdit) {
      setFormData(groupToEdit);
    } else {
      setFormData({ groupName: "" });
    }
  }, [groupToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, groupName: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      let savedGroup: Group;
      if (formData.id) {
        // There is no editGroup endpoint yet, so this is a placeholder
        // We would need to add an 'editGroup' function to the backend
        alert("Edit functionality for groups is not yet implemented.");
        // const response = await apiClient.post('/editGroup', { editedGroup: formData });
        // savedGroup = response.data.updatedGroup;
        setLoading(false);
        return;
      } else {
        const response = await apiClient.post("/saveNewGroup", {
          newGroup: formData,
        });
        savedGroup = response.data.newGroup;
      }
      onSave(savedGroup);
    } catch (err: any) {
      const message = err.response?.data || "Failed to save group.";
      setError(message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-red-500">{error}</p>}
      <div>
        <label className="block font-medium">Group Name</label>
        <input
          type="text"
          name="groupName"
          value={formData.groupName}
          onChange={handleChange}
          className="w-full p-2 border rounded"
          required
        />
      </div>
      <div className="flex justify-end space-x-4 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-amber-900 text-white rounded disabled:bg-amber-900"
        >
          {loading ? "Saving..." : "Save Group"}
        </button>
      </div>
    </form>
  );
};

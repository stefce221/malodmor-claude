import React, { useState, useEffect } from "react";
import apiClient from "../../services/api";
import { type Category, type Group, type CategoryFormData } from "../../types";

interface CategoryFormProps {
  categoryToEdit?: CategoryFormData | null;
  groups: Group[];
  onSave: (category: Category) => void;
  onCancel: () => void;
}

export const CategoryForm = ({
  categoryToEdit,
  groups,
  onSave,
  onCancel,
}: CategoryFormProps) => {
  const getInitialState = (): CategoryFormData => ({
    name: { en: "", mk: "" },
    group: groups[0]
      ? { id: groups[0].id, groupName: groups[0].groupName }
      : { id: "", groupName: "" },
    section: "food",
  });

  const [formData, setFormData] = useState<CategoryFormData>(getInitialState());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (categoryToEdit) {
      setFormData({
        ...categoryToEdit,
        section: categoryToEdit.section || "food",
      });
    } else {
      setFormData(getInitialState());
    }
  }, [categoryToEdit, groups]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    if (name.includes(".")) {
      const [field, lang] = name.split(".");
      setFormData((prev) => ({
        ...prev,
        [field]: { ...prev[field as "name"], [lang]: value },
      }));
    } else if (name === "group") {
      const selectedGroup = groups.find((g) => g.id === value);
      if (selectedGroup) {
        setFormData((prev) => ({
          ...prev,
          group: { id: selectedGroup.id, groupName: selectedGroup.groupName },
        }));
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.group.id) {
      setError("Please select a group.");
      return;
    }
    setLoading(true);
    setError("");

    const apiPayload = {
      ...formData,
      group: {
        id: formData.group.id,
        name: formData.group.groupName,
      },
    };

    try {
      let savedCategory: Category;
      if (apiPayload.id) {
        const response = await apiClient.post("/editCategory", {
          editedCategory: apiPayload,
        });
        savedCategory = response.data.updatedCategory;
      } else {
        const response = await apiClient.post("/saveNewCategory", {
          newCategory: apiPayload,
        });
        savedCategory = response.data.newCategory;
      }
      onSave(savedCategory);
    } catch (err: any) {
      const message = err.response?.data?.message || "Failed to save category.";
      setError(message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-red-500">{error}</p>}
      <fieldset className="border p-4 rounded-md">
        <legend className="text-lg font-semibold px-2">English</legend>
        <div>
          <label className="block font-medium">Category Name (EN)</label>
          <input
            type="text"
            name="name.en"
            value={formData.name.en}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required
          />
        </div>
      </fieldset>

      <fieldset className="border p-4 rounded-md">
        <legend className="text-lg font-semibold px-2">Macedonian</legend>
        <div>
          <label className="block font-medium">Име на категорија (MK)</label>
          <input
            type="text"
            name="name.mk"
            value={formData.name.mk}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required
          />
        </div>
      </fieldset>

      <div>
        <label htmlFor="section" className="block font-medium">
          Menu Section
        </label>
        <select
          id="section"
          name="section"
          // The 'as' is needed because TS thinks value could be any string
          value={formData.section as "food" | "drinks"}
          onChange={handleChange}
          className="w-full p-2 border rounded bg-white"
        >
          <option value="food">Food (Храна)</option>
          <option value="drinks">Drinks (Пијалоци)</option>
        </select>
      </div>

      <div>
        <label className="block font-medium">Group</label>
        <select
          name="group"
          value={formData.group.id}
          onChange={handleChange}
          className="w-full p-2 border rounded bg-white"
          required
        >
          <option value="" disabled>
            -- Select a Group --
          </option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.groupName}
            </option>
          ))}
        </select>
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
          Save Category
        </button>
      </div>
    </form>
  );
};

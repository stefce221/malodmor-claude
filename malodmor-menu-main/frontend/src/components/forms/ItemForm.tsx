import React, { useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";

import apiClient from "../../services/api";
import { type MenuItem, type Category } from "../../types";
import { PLACEHOLDER_IMAGE_URL } from "../../config";
import { ALLERGENS_LIST } from "../../../config/allergens.config";

// The type for our form data, allowing id to be optional
type EditableMenuItem = Omit<MenuItem, "id" | "order"> & { id?: string };

interface ItemFormProps {
  itemToEdit?: EditableMenuItem | null;
  categories: Category[];
  onSave: (item: MenuItem) => void;
  onCancel: () => void;
}

export const ItemForm = ({
  itemToEdit,
  categories,
  onSave,
  onCancel,
}: ItemFormProps) => {
  const getInitialState = (): EditableMenuItem => ({
    name: { en: "", mk: "" },
    description: { en: "", mk: "" },
    price: "",
    categoryId: itemToEdit?.categoryId || categories[0]?.id || "",
    allergens: [],
  });

  const [formData, setFormData] = useState<EditableMenuItem>(getInitialState());
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const initialState = getInitialState();
    if (itemToEdit) {
      setFormData({
        ...initialState,
        ...itemToEdit,
        allergens: itemToEdit.allergens || [],
      });
      // The preview logic will be handled by the display component now
      setImagePreview(itemToEdit.imageUrl || null);
    } else {
      setFormData(initialState);
      setImagePreview(null);
    }
    setImageFile(null);
  }, [itemToEdit, categories]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleRemoveImage = () => {
    setFormData((prev) => ({ ...prev, imageUrl: "" }));
    setImagePreview(null);
    setImageFile(null);
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    if (name.includes(".")) {
      const [field, lang] = name.split(".");
      setFormData((prev) => ({
        ...prev,
        [field]: { ...prev[field as "name" | "description"], [lang]: value },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleAllergenChange = (allergenId: string) => {
    setFormData((prev) => {
      const currentAllergens = prev.allergens || [];
      const isAlreadySelected = currentAllergens.includes(allergenId);

      if (isAlreadySelected) {
        // Remove the allergen
        return {
          ...prev,
          allergens: currentAllergens.filter((id) => id !== allergenId),
        };
      } else {
        // Add the allergen
        return {
          ...prev,
          allergens: [...currentAllergens, allergenId],
        };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      let imagePath = formData.imageUrl || "";

      if (imageFile) {
        const uniqueId = uuidv4();
        const fileExtension = imageFile.name.split(".").pop();
        const newFileName = `${uniqueId}.${fileExtension}`;

        const urlResponse = await apiClient.post("/getUploadUrl", {
          fileName: newFileName,
          contentType: imageFile.type,
        });
        const { signedUrl, filePath } = urlResponse.data;

        await fetch(signedUrl, {
          method: "PUT",
          headers: { "Content-Type": imageFile.type },
          body: imageFile,
        });

        imagePath = filePath;
      }

      const dataToSend = { ...formData, imageUrl: imagePath };
      if (!dataToSend.id) delete dataToSend.id;

      let savedItem: MenuItem;
      if (dataToSend.id) {
        const response = await apiClient.post("/editItem", {
          editedItem: dataToSend,
        });
        savedItem = response.data.updatedItem;
      } else {
        const response = await apiClient.post("/saveNewItem", {
          newItem: dataToSend,
        });
        savedItem = response.data.newItem;
      }
      onSave(savedItem);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save item.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <p className="text-red-500 mb-4">{error}</p>}

      <fieldset className="border p-4 rounded-md">
        <legend className="text-lg font-semibold px-2">English</legend>
        <div className="space-y-4">
          <div>
            <label className="block font-medium">Item Name (EN)</label>
            <input
              type="text"
              name="name.en"
              value={formData.name.en}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              required
            />
          </div>
          <div>
            <label className="block font-medium">Description (EN)</label>
            <textarea
              name="description.en"
              value={formData.description.en}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              rows={3}
              required
            />
          </div>
        </div>
      </fieldset>

      <fieldset className="border p-4 rounded-md">
        <legend className="text-lg font-semibold px-2">Macedonian</legend>
        <div className="space-y-4">
          <div>
            <label className="block font-medium">Име на ставка (MK)</label>
            <input
              type="text"
              name="name.mk"
              value={formData.name.mk}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              required
            />
          </div>
          <div>
            <label className="block font-medium">Опис (MK)</label>
            <textarea
              name="description.mk"
              value={formData.description.mk}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              rows={3}
              required
            />
          </div>
        </div>
      </fieldset>

      <fieldset className="border p-4 rounded-md">
        <legend className="text-lg font-semibold px-2">Allergens</legend>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 pt-2">
          {ALLERGENS_LIST.map(({ id, name, Icon }) => (
            <label
              key={id}
              htmlFor={`allergen-${id}`}
              className="flex flex-col items-center justify-center p-2 border-2 rounded-lg cursor-pointer transition-all duration-200"
              style={{
                borderColor: (formData.allergens || []).includes(id)
                  ? "#78350f"
                  : "#e5e7eb",
                backgroundColor: (formData.allergens || []).includes(id)
                  ? "#fff7ed"
                  : "#ffffff",
              }}
            >
              <input
                type="checkbox"
                id={`allergen-${id}`}
                checked={(formData.allergens || []).includes(id)}
                onChange={() => handleAllergenChange(id)}
                className="sr-only" // Hide the default checkbox
              />
              <Icon className="w-8 h-8 mb-1 text-amber-900" />
              <span className="text-sm font-medium text-amber-900 text-center">
                {name.en} / {name.mk}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block font-medium">Price</label>
          <input
            type="text"
            name="price"
            value={formData.price}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required
          />
        </div>
        <div>
          <label className="block font-medium">Category</label>
          <select
            name="categoryId"
            value={formData.categoryId}
            onChange={handleChange}
            className="w-full p-2 border rounded bg-white"
            required
          >
            <option value="" disabled>
              -- Select a Category --
            </option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name.en} / {cat.name.mk}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-medium">Item Image</label>
          <div className="flex items-center space-x-4">
            <img
              src={imagePreview || PLACEHOLDER_IMAGE_URL}
              alt="Preview"
              className="w-24 h-24 object-cover rounded-md bg-gray-200"
            />
            <div className="flex-grow">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-amber-900 hover:file:bg-blue-100"
              />
              {(imagePreview || imageFile) && (
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="mt-2 text-xs text-red-600 hover:underline"
                >
                  Remove Image
                </button>
              )}
            </div>
          </div>
        </div>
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
          {loading ? "Saving..." : "Save Item"}
        </button>
      </div>
    </form>
  );
};

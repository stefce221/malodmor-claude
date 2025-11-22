// frontend/src/pages/DashboardPage.tsx

import { useEffect, useState } from "react";
import apiClient from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Modal } from "../components/Modal";
import { ItemForm } from "../components/forms/ItemForm";
import { CategoryForm } from "../components/forms/CategoryForm";
import { GroupForm } from "../components/forms/GroupForm";
import {
  type MenuInfo,
  type Category,
  type MenuItem,
  type Group,
  type HeaderInfo,
  type CategoryFormData,
} from "../types";
import { getResizedImageUrl } from "../helpers/storage.helper";
import { HeaderInfoForm } from "../components/forms/HeaderInfoForm";

// Define editable types for our forms
type EditableMenuItem = Omit<MenuItem, "id"> & { id?: string };
type EditableCategory = CategoryFormData;
type EditableGroup = Omit<Group, "id" | "isMainGroup"> & { id?: string };

export const DashboardPage = () => {
  const [menuInfo, setMenuInfo] = useState<MenuInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { logout } = useAuth();
  const [adminLang, setAdminLang] = useState<"en" | "mk">("en");
  const [reordering, setReordering] = useState(false);

  // Modal States
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [openGroupId, setOpenGroupId] = useState<string | null>(null);
  const [openCategoryIds, setOpenCategoryIds] = useState<string[]>([]);

  // States for data being edited
  const [editingItem, setEditingItem] = useState<EditableMenuItem | null>(null);
  const [editingCategory, setEditingCategory] =
    useState<EditableCategory | null>(null);
  const [editingGroup, setEditingGroup] = useState<EditableGroup | null>(null);

  // --- Data Fetching ---
  const fetchData = async () => {
    // setLoading(true); // No need to set it here again if it's only called once.
    try {
      const response = await apiClient.get("/getMenuInfo");
      setMenuInfo(response.data.info);
      if (response.data.info?.groups?.length > 0 && !openGroupId) {
        setOpenGroupId(response.data.info.groups[0].id);
      }
      setError(""); // Clear previous errors on successful fetch
    } catch (err: any) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        setError("Authentication failed. Please log in again.");
        logout();
      } else {
        setError("Failed to fetch dashboard data.");
      }
      console.error(err);
    } finally {
      setLoading(false); // This is the crucial line that was missing
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- Delete Handlers ---
  const handleDeleteItem = async (itemId: string) => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      try {
        await apiClient.delete(`/deleteItem/${itemId}`);
        setMenuInfo((prev) => {
          if (!prev) return null;
          const newCategories = prev.categories.map((cat) => ({
            ...cat,
            items: cat.items.filter((item) => item.id !== itemId),
          }));
          return { ...prev, categories: newCategories };
        });
      } catch (err) {
        console.error("Delete failed:", err);
        alert("Failed to delete item.");
      }
    }
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (
      window.confirm(
        "Are you sure? Deleting a category will also delete ALL items inside it."
      )
    ) {
      try {
        await apiClient.delete(`/deleteCategory/${categoryId}`);
        fetchData();
      } catch (err) {
        alert("Failed to delete category.");
        console.error(err);
      }
    }
  };

  // --- Set Main Group Handler ---
  const handleSetMainGroup = async (groupId: string) => {
    try {
      await apiClient.post("/editGroupStatus", { id: groupId });
      fetchData();
    } catch (error) {
      alert("Failed to set main group.");
      console.error(error);
    }
  };

  // --- Item Modal Logic ---
  const handleOpenNewItemModal = (categoryId: string) => {
    setEditingItem({
      categoryId,
      name: { en: "", mk: "" },
      description: { en: "", mk: "" },
      price: "",
      order: 0,
    });
    setIsItemModalOpen(true);
  };
  const handleOpenEditItemModal = (item: MenuItem) => {
    setEditingItem(item);
    setIsItemModalOpen(true);
  };
  const handleCloseItemModal = () => {
    setIsItemModalOpen(false);
    setEditingItem(null);
  };
  const handleSaveItemSuccess = (savedItem: MenuItem) => {
    setMenuInfo((prevInfo) => {
      if (!prevInfo) return null;
      const newCategories = prevInfo.categories.map((cat) => {
        if (cat.id === savedItem.categoryId) {
          const itemExists = cat.items.some((item) => item.id === savedItem.id);
          if (itemExists) {
            return {
              ...cat,
              items: cat.items.map((item) =>
                item.id === savedItem.id ? savedItem : item
              ),
            };
          } else {
            return { ...cat, items: [...cat.items, savedItem] };
          }
        }
        return cat;
      });
      return { ...prevInfo, categories: newCategories };
    });
    handleCloseItemModal();
  };

  // --- Category Modal Logic ---
  const handleOpenNewCategoryModal = () => {
    setEditingCategory(null);
    setIsCategoryModalOpen(true);
  };
  const handleOpenEditCategoryModal = (category: Category) => {
    const categoryForForm: EditableCategory = {
      id: category.id,
      name: category.name,
      group: {
        id: category.group.id,
        groupName: category.group.groupName,
      },
      section: category.section,
    };
    setEditingCategory(categoryForForm);
    setIsCategoryModalOpen(true);
  };
  const handleCloseCategoryModal = () => {
    setIsCategoryModalOpen(false);
    setEditingCategory(null);
  };
  const handleSaveCategorySuccess = (savedCategory: Category) => {
    setMenuInfo((prev) => {
      if (!prev) return null;
      const categoryExists = prev.categories.some(
        (c) => c.id === savedCategory.id
      );
      let newCategories;
      if (categoryExists) {
        newCategories = prev.categories.map((c) =>
          c.id === savedCategory.id ? { ...c, ...savedCategory } : c
        );
      } else {
        newCategories = [...prev.categories, { ...savedCategory, items: [] }];
      }
      return { ...prev, categories: newCategories };
    });
    handleCloseCategoryModal();
  };

  // --- Group Modal Logic ---
  const handleOpenNewGroupModal = () => {
    setEditingGroup(null);
    setIsGroupModalOpen(true);
  };
  const handleCloseGroupModal = () => {
    setIsGroupModalOpen(false);
    setEditingGroup(null);
  };
  const handleSaveGroupSuccess = (savedGroup: Group) => {
    setMenuInfo((prev) => {
      if (!prev || !prev.groups) {
        // If groups array doesn't exist, create it
        const newInfo = prev || {
          categories: [],
          groups: [],
          header_info: null,
        };
        return { ...newInfo, groups: [savedGroup] };
      }
      return { ...prev, groups: [...prev.groups, savedGroup] };
    });
    handleCloseGroupModal();
  };

  const toggleGroupDrawer = (groupId: string) => {
    setOpenGroupId((prevOpenId) => (prevOpenId === groupId ? null : groupId));
  };

  const handleSaveHeaderInfoSuccess = (savedInfo: HeaderInfo) => {
    // Optimistically update the local state
    setMenuInfo((prev) => (prev ? { ...prev, header_info: savedInfo } : null));
  };

  const handleDeleteGroup = async (groupId: string, groupName: string) => {
    if (
      window.confirm(
        `Are you sure you want to delete the ENTIRE "${groupName}" group? This will delete all its categories and items and cannot be undone.`
      )
    ) {
      try {
        await apiClient.delete(`/deleteGroup/${groupId}`);
        // Refetch all data to update the UI
        fetchData();
      } catch (err) {
        alert("Failed to delete group.");
        console.error(err);
      }
    }
  };

  const handleReorder = async (
    collection: "categories" | "items",
    list: any[],
    index: number,
    direction: "up" | "down"
  ) => {
    if (reordering) return; // Prevent multiple clicks while reordering

    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === list.length - 1)
    ) {
      return; // Can't move first item up or last item down
    }

    setReordering(true);

    const newIndex = direction === "up" ? index - 1 : index + 1;

    // Get the two items/categories to be swapped
    const item1 = list[index];
    const item2 = list[newIndex];

    // Prepare the payload for the backend - we just swap their order numbers
    const updates = [
      { id: item1.id, order: item2.order },
      { id: item2.id, order: item1.order },
    ];

    try {
      await apiClient.post("/updateDocumentsOrder", { updates, collection });
      // After the backend confirms the change, refetch all data.
      // This is the single source of truth and prevents any UI bugs.
      await fetchData();
    } catch (error) {
      alert("Failed to update order. Please try again.");
      console.error(error);
    } finally {
      setReordering(false);
    }
  };

  const toggleCategoryDrawer = (categoryId: string) => {
    setOpenCategoryIds((prevIds) => {
      if (prevIds.includes(categoryId)) {
        // If it's already open, remove it
        return prevIds.filter((id) => id !== categoryId);
      } else {
        // If it's closed, add it
        return [...prevIds, categoryId];
      }
    });
  };

  if (loading)
    return <div className="p-8 text-center">Loading dashboard...</div>;
  if (error) return <p className="p-8 text-center text-red-500">{error}</p>;

  return (
    <>
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <button
            onClick={logout}
            className="px-4 py-2 bg-red-600 text-white rounded-md shadow-sm hover:bg-red-700"
          >
            Logout
          </button>
          <div className="flex items-center space-x-4">
            {" "}
            <div className="flex items-center p-1 bg-gray-200 rounded-lg">
              <span className="text-sm font-semibold mr-2 px-2">
                Preview Language:
              </span>
              <button
                onClick={() => setAdminLang("en")}
                className={`px-3 py-1 text-sm font-medium rounded-md ${
                  adminLang === "en" ? "bg-white shadow" : ""
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setAdminLang("mk")}
                className={`px-3 py-1 text-sm font-medium rounded-md ${
                  adminLang === "mk" ? "bg-white shadow" : ""
                }`}
              >
                MK
              </button>
            </div>
          </div>
        </div>
        <div className="lg:col-span-1 space-y-8">
          <div>
            <h2 className="text-2xl font-semibold mb-4">Restaurant Info</h2>
            <div className="bg-white rounded-lg shadow-md p-6">
              <HeaderInfoForm
                headerInfo={menuInfo?.header_info || null}
                onSave={handleSaveHeaderInfoSuccess}
              />
            </div>
          </div>
          <div className="flex space-x-4 mb-8 pb-4 border-b">
            <button
              onClick={handleOpenNewGroupModal}
              className="px-4 py-2 bg-purple-600 text-white rounded-md shadow-sm hover:bg-purple-700"
            >
              + New Group
            </button>
            <button
              onClick={handleOpenNewCategoryModal}
              className="px-4 py-2 bg-indigo-600 text-white rounded-md shadow-sm hover:bg-indigo-700"
            >
              + New Category
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-semibold">Menu Structure</h2>
          {menuInfo?.groups && menuInfo.groups.length > 0 ? (
            menuInfo.groups.map((group) => {
              const categoriesInGroup = menuInfo.categories.filter(
                (c) => c.group.id === group.id
              );

              return (
                <div
                  key={group.id}
                  className="bg-white rounded-lg shadow-md overflow-hidden transition-all duration-300"
                >
                  {/* LEVEL 1: Group Drawer Header */}
                  <button
                    onClick={() => toggleGroupDrawer(group.id)}
                    className="w-full p-4 text-left flex justify-between items-center bg-gray-50 hover:bg-gray-100 focus:outline-none"
                  >
                    <div className="flex items-center">
                      {" "}
                      <h3 className="text-xl font-bold">
                        {group.groupName}
                      </h3>{" "}
                      {group.isMainGroup && (
                        <span className="ml-4 px-2 py-1 text-xs font-bold text-green-700 bg-green-200 rounded-full">
                          MAIN
                        </span>
                      )}{" "}
                    </div>{" "}
                    <div className="flex items-center space-x-4">
                      {" "}
                      {!group.isMainGroup && (
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSetMainGroup(group.id);
                          }}
                          className="text-sm text-blue-600 hover:underline cursor-pointer"
                        >
                          Set as Main
                        </span>
                      )}{" "}
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteGroup(group.id, group.groupName);
                        }}
                        className="text-sm text-red-600 hover:underline cursor-pointer"
                      >
                        Delete Group
                      </span>{" "}
                      <span
                        className={`transform transition-transform duration-200 ${
                          openGroupId === group.id ? "rotate-180" : ""
                        }`}
                      >
                        ▼
                      </span>{" "}
                    </div>
                  </button>

                  {/* LEVEL 1: Group Drawer Content */}
                  {openGroupId === group.id && (
                    <div className="p-4 border-t border-gray-200 space-y-4">
                      {categoriesInGroup.length > 0 ? (
                        categoriesInGroup.map((category, categoryIndex) => {
                          // 3. Check if THIS category is open
                          const isCategoryOpen = openCategoryIds.includes(
                            category.id
                          );
                          return (
                            <div
                              key={category.id}
                              className="border rounded-lg bg-gray-50/50 overflow-hidden"
                            >
                              {/* LEVEL 2: Category Drawer Header */}
                              <button
                                onClick={() =>
                                  toggleCategoryDrawer(category.id)
                                }
                                className="w-full p-3 bg-gray-100 flex justify-between items-center hover:bg-gray-200 focus:outline-none"
                              >
                                <h4 className="text-lg font-semibold text-gray-800">
                                  {category.name[adminLang]}
                                </h4>
                                <div className="flex items-center space-x-2">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleReorder(
                                        "categories",
                                        categoriesInGroup,
                                        categoryIndex,
                                        "up"
                                      );
                                    }}
                                    disabled={categoryIndex === 0 || reordering}
                                    className="p-1 text-gray-500 hover:text-black disabled:opacity-30"
                                  >
                                    ▲
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleReorder(
                                        "categories",
                                        categoriesInGroup,
                                        categoryIndex,
                                        "down"
                                      );
                                    }}
                                    disabled={
                                      categoryIndex ===
                                        categoriesInGroup.length - 1 ||
                                      reordering
                                    }
                                    className="p-1 text-gray-500 hover:text-black disabled:opacity-30"
                                  >
                                    ▼
                                  </button>
                                  <span className="text-gray-300">|</span>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleOpenNewItemModal(category.id);
                                    }}
                                    className="px-3 py-1 bg-green-500 text-white rounded text-sm font-medium hover:bg-green-600"
                                  >
                                    + Add Item
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleOpenEditCategoryModal(category);
                                    }}
                                    className="text-sm text-blue-600 hover:underline"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteCategory(category.id);
                                    }}
                                    className="text-sm text-red-600 hover:underline"
                                  >
                                    Delete
                                  </button>
                                  <span
                                    className={`ml-4 transform transition-transform duration-200 ${
                                      isCategoryOpen ? "rotate-180" : ""
                                    }`}
                                  >
                                    ▼
                                  </span>
                                </div>
                              </button>

                              {/* LEVEL 2: Category Drawer Content (Items) */}
                              {isCategoryOpen && (
                                <div className="divide-y divide-gray-200 p-2">
                                  {category.items &&
                                  category.items.length > 0 ? (
                                    category.items.map((item, itemIndex) => (
                                      <div
                                        key={item.id}
                                        className="flex justify-between items-center p-2 hover:bg-white rounded-md"
                                      >
                                        <div className="flex items-center space-x-3">
                                          <img
                                            src={getResizedImageUrl(
                                              item.imageUrl,
                                              "200x200"
                                            )}
                                            alt={item.name[adminLang]}
                                            className="w-12 h-12 object-cover rounded-md bg-gray-200"
                                          />
                                          <div>
                                            <p className="font-semibold">
                                              {item.name[adminLang]}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                              {item.price} den
                                            </p>
                                          </div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                          <button
                                            onClick={() =>
                                              handleReorder(
                                                "items",
                                                category.items,
                                                itemIndex,
                                                "up"
                                              )
                                            }
                                            disabled={
                                              itemIndex === 0 || reordering
                                            }
                                            className="p-1 text-gray-500 hover:text-black disabled:opacity-30"
                                          >
                                            ▲
                                          </button>
                                          <button
                                            onClick={() =>
                                              handleReorder(
                                                "items",
                                                category.items,
                                                itemIndex,
                                                "down"
                                              )
                                            }
                                            disabled={
                                              itemIndex ===
                                                category.items.length - 1 ||
                                              reordering
                                            }
                                            className="p-1 text-gray-500 hover:text-black disabled:opacity-30"
                                          >
                                            ▼
                                          </button>
                                          <span className="text-gray-300">
                                            |
                                          </span>
                                          <button
                                            onClick={() =>
                                              handleOpenEditItemModal(item)
                                            }
                                            className="text-sm text-blue-600 hover:underline"
                                          >
                                            Edit
                                          </button>
                                          <button
                                            onClick={() =>
                                              handleDeleteItem(item.id)
                                            }
                                            className="text-sm text-red-600 hover:underline"
                                          >
                                            Delete
                                          </button>
                                        </div>
                                      </div>
                                    ))
                                  ) : (
                                    <p className="p-4 text-center text-gray-500 italic">
                                      No items in this category. Use the "+ Add
                                      Item" button to create one.
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })
                      ) : (
                        <p className="p-4 text-center text-gray-500 italic">
                          No categories assigned to this group yet.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="text-center py-10 bg-gray-50 rounded-lg">
              {" "}
              <h3 className="text-lg font-medium text-gray-700">
                No groups found.
              </h3>{" "}
              <p className="text-sm text-gray-500 mt-1">
                Click "+ New Group" to get started.
              </p>{" "}
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={isItemModalOpen}
        onClose={handleCloseItemModal}
        title={editingItem?.id ? "Edit Menu Item" : "Add New Menu Item"}
      >
        {isItemModalOpen && (
          <ItemForm
            itemToEdit={editingItem}
            categories={menuInfo?.categories || []}
            onSave={handleSaveItemSuccess}
            onCancel={handleCloseItemModal}
          />
        )}
      </Modal>

      <Modal
        isOpen={isCategoryModalOpen}
        onClose={handleCloseCategoryModal}
        title={editingCategory ? "Edit Category" : "Add New Category"}
      >
        {isCategoryModalOpen && (
          <CategoryForm
            categoryToEdit={editingCategory}
            groups={menuInfo?.groups || []}
            onSave={handleSaveCategorySuccess}
            onCancel={handleCloseCategoryModal}
          />
        )}
      </Modal>

      <Modal
        isOpen={isGroupModalOpen}
        onClose={handleCloseGroupModal}
        title="Add New Group"
      >
        {isGroupModalOpen && (
          <GroupForm
            groupToEdit={editingGroup}
            onSave={handleSaveGroupSuccess}
            onCancel={handleCloseGroupModal}
          />
        )}
      </Modal>
    </>
  );
};

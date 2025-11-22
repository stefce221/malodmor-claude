// The firebase.ts file is now implicitly loaded first by its children,
// which handles all initialization.

// Import all your function definitions
import { login, verifyToken } from "./endpoints/authEndpoints";
import * as adminEndpoints from "./endpoints/adminEndpoints";
import * as publicEndpoints from "./endpoints/publicEndpoints";
import { onItemDelete } from "./triggers/storageTriggers";

// --- EXPORT FUNCTIONS ---

// Authentication Endpoints
export { login, verifyToken };

// Admin Endpoints
export const {
  getMenuInfo,
  saveNewGroup,
  editGroupStatus,
  deleteGroup,
  editHeader,
  saveNewCategory,
  updateDocumentsOrder,
  saveNewItem,
  editCategory,
  editItem,
  deleteCategory,
  deleteItem,
  getUploadUrl,
} = adminEndpoints;

// Public-Facing Endpoints
export const { getHomeInfo, getItemsForCategory } = publicEndpoints;

//Triggers
export { onItemDelete };

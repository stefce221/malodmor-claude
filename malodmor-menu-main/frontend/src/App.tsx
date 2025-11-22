import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { MenuPage } from "./pages/MenuPage";
import { CartProvider } from "./context/CartContext";

const MenuPageWrapper = () => (
  <CartProvider>
    <MenuPage />
  </CartProvider>
);

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes for Customers */}
          <Route path="/" element={<MenuPageWrapper />} />
          <Route path="/menu/:categorySlug?" element={<MenuPageWrapper />} />

          {/* Admin Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/admin" element={<DashboardPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

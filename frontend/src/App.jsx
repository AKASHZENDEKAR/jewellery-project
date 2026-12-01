import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import AdminCategories from './pages/AdminCategories';
import AdminCustomers from './pages/AdminCustomers';
import AdminDashboard from './pages/AdminDashboard';
import AdminOrders from './pages/AdminOrders';
import AdminProducts from './pages/AdminProducts';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Home from './pages/Home';
import Login from './pages/Login';
import OrderDetails from './pages/OrderDetails';
import Orders from './pages/Orders';
import ProductDetails from './pages/ProductDetails';
import Products from './pages/Products';
import Profile from './pages/Profile';
import Register from './pages/Register';
import Wishlist from './pages/Wishlist';
import {
  addToCart,
  addToWishlist,
  clearAuthSession,
  fetchCart,
  fetchCurrentUser,
  fetchWishlist,
  getAuthToken,
  getStoredUser,
  logoutUser,
  removeCartItem,
  removeFromWishlist,
  saveAuthSession,
  updateCartItem,
} from './services/api';

const EMPTY_CART = { items: [], total_items: 0, total_amount: 0 };

function AppContent() {
  const [user, setUser] = useState(() => getStoredUser());
  const [authLoading, setAuthLoading] = useState(() => Boolean(getAuthToken()));
  const [cart, setCart] = useState(EMPTY_CART);
  const [cartLoading, setCartLoading] = useState(false);
  const [cartBusy, setCartBusy] = useState(false);
  const [wishlist, setWishlist] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  function showToast(message, type = 'success') {
    setToast({ message, type });
  }

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Verify stored token on startup
  useEffect(() => {
    async function verifySession() {
      const token = getAuthToken();
      if (!token) {
        setAuthLoading(false);
        return;
      }
      try {
        const freshUser = await fetchCurrentUser();
        setUser(freshUser);
        saveAuthSession(token, freshUser);
      } catch {
        clearAuthSession();
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    }
    verifySession();
  }, []);

  // Load user's cart & wishlist whenever authenticated user changes
  useEffect(() => {
    async function loadUserShoppingData() {
      if (!user) {
        setCart(EMPTY_CART);
        setWishlist([]);
        return;
      }
      setCartLoading(true);
      setWishlistLoading(true);
      try {
        const [cartData, wishlistData] = await Promise.all([
          fetchCart(),
          fetchWishlist(),
        ]);
        setCart(cartData);
        setWishlist(wishlistData);
      } catch {
        // Ignore if session invalidated concurrently
      } finally {
        setCartLoading(false);
        setWishlistLoading(false);
      }
    }
    loadUserShoppingData();
  }, [user]);

  function handleAuthSuccess(token, nextUser) {
    saveAuthSession(token, nextUser);
    setUser(nextUser);
    showToast(`Welcome, ${nextUser.first_name || nextUser.username}!`);
  }

  function handleProfileUpdated(updatedUser) {
    const token = getAuthToken();
    if (token) {
      saveAuthSession(token, updatedUser);
    }
    setUser(updatedUser);
  }

  async function handleLogout() {
    try {
      await logoutUser();
    } catch {
      // Clear local session even if server call fails
    }
    clearAuthSession();
    setUser(null);
    setCart(EMPTY_CART);
    setWishlist([]);
    showToast('You have been logged out.');
    navigate('/');
  }

  async function handleAddToCart(product, quantity = 1) {
    if (!user) {
      showToast('Please sign in to add items to your cart.', 'error');
      navigate('/login', { state: { from: location.pathname } });
      return false;
    }
    setCartBusy(true);
    try {
      const data = await addToCart(product.id, quantity);
      setCart(data);
      showToast(data.message || `Added ${product.name} to your cart.`);
      return true;
    } catch (err) {
      showToast(err.message || 'Could not add item to cart.', 'error');
      return false;
    } finally {
      setCartBusy(false);
    }
  }

  async function handleUpdateCartQuantity(itemId, nextQuantity) {
    setCartBusy(true);
    try {
      const data = await updateCartItem(itemId, nextQuantity);
      setCart(data);
      if (nextQuantity <= 0) {
        showToast('Item removed from cart.');
      }
    } catch (err) {
      showToast(err.message || 'Unable to update cart quantity.', 'error');
    } finally {
      setCartBusy(false);
    }
  }

  async function handleRemoveCartItem(itemId) {
    setCartBusy(true);
    try {
      const data = await removeCartItem(itemId);
      setCart(data);
      showToast('Item removed from cart.');
    } catch (err) {
      showToast(err.message || 'Unable to remove item.', 'error');
    } finally {
      setCartBusy(false);
    }
  }

  async function handleToggleWishlist(product) {
    if (!user) {
      showToast('Please sign in to save items to your wishlist.', 'error');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    const alreadySaved = wishlist.some((entry) => entry.product.id === product.id);
    try {
      const data = alreadySaved
        ? await removeFromWishlist(product.id)
        : await addToWishlist(product.id);
      setWishlist(data.items || []);
      showToast(data.message || (alreadySaved ? 'Removed from wishlist.' : 'Saved to wishlist.'));
    } catch (err) {
      showToast(err.message || 'Could not update wishlist.', 'error');
    }
  }

  async function handleRemoveWishlist(product) {
    try {
      const data = await removeFromWishlist(product.id);
      setWishlist(data.items || []);
      showToast('Removed from wishlist.');
    } catch (err) {
      showToast(err.message || 'Could not remove wishlist item.', 'error');
    }
  }

  async function handleMoveWishlistToCart(product) {
    const added = await handleAddToCart(product, 1);
    if (added) {
      try {
        const data = await removeFromWishlist(product.id);
        setWishlist(data.items || []);
      } catch {
        // Keep item added to cart even if wishlist removal fails
      }
    }
  }

  const wishlistIds = wishlist.map((entry) => entry.product.id);

  function handleOrderPlaced(order) {
    setCart(EMPTY_CART);
    showToast(`Order ${order.order_number} placed successfully!`);
  }

  return (
    <>
      <Navbar cartCount={cart.total_items || 0} user={user} onLogout={handleLogout} />

      {toast && (
        <div className={`toast-banner ${toast.type}`} role="status">
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification">
            &times;
          </button>
        </div>
      )}

      <Routes>
        <Route
          path="/"
          element={
            <Home
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleToggleWishlist}
              wishlistIds={wishlistIds}
            />
          }
        />
        <Route
          path="/products"
          element={
            <Products
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleToggleWishlist}
              wishlistIds={wishlistIds}
            />
          }
        />
        <Route
          path="/products/:slug"
          element={
            <ProductDetails
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleToggleWishlist}
              wishlistIds={wishlistIds}
            />
          }
        />
        <Route
          path="/login"
          element={<Login onAuthSuccess={handleAuthSuccess} />}
        />
        <Route
          path="/register"
          element={<Register onAuthSuccess={handleAuthSuccess} />}
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute user={user} authLoading={authLoading}>
              <Profile
                user={user}
                onProfileUpdated={handleProfileUpdated}
                onLogout={handleLogout}
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/wishlist"
          element={
            <ProtectedRoute user={user} authLoading={authLoading}>
              <Wishlist
                wishlist={wishlist}
                loading={wishlistLoading}
                busy={cartBusy}
                onRemoveWishlist={handleRemoveWishlist}
                onMoveToCart={handleMoveWishlistToCart}
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cart"
          element={
            <ProtectedRoute user={user} authLoading={authLoading}>
              <Cart
                cart={cart}
                loading={cartLoading}
                busy={cartBusy}
                onUpdateQuantity={handleUpdateCartQuantity}
                onRemoveItem={handleRemoveCartItem}
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute user={user} authLoading={authLoading}>
              <Checkout
                user={user}
                cart={cart}
                cartLoading={cartLoading}
                onOrderPlaced={handleOrderPlaced}
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute user={user} authLoading={authLoading}>
              <Orders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:orderNumber"
          element={
            <ProtectedRoute user={user} authLoading={authLoading}>
              <OrderDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute user={user} authLoading={authLoading} requireAdmin={true}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/products"
          element={
            <ProtectedRoute user={user} authLoading={authLoading} requireAdmin={true}>
              <AdminProducts />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/categories"
          element={
            <ProtectedRoute user={user} authLoading={authLoading} requireAdmin={true}>
              <AdminCategories />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/orders"
          element={
            <ProtectedRoute user={user} authLoading={authLoading} requireAdmin={true}>
              <AdminOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/customers"
          element={
            <ProtectedRoute user={user} authLoading={authLoading} requireAdmin={true}>
              <AdminCustomers />
            </ProtectedRoute>
          }
        />
      </Routes>
      <Footer />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;

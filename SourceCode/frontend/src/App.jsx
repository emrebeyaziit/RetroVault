
import { useEffect, useReducer, useState, useRef } from "react";
import Auth from "./Auth";
import AdminPanel from "./AdminPanel";
import ProductQuestions from "./ProductQuestions";
import Cart from "./Cart";
import { auth } from "./firebase";
import { signOut, onAuthStateChanged } from "firebase/auth";
import Navbar from "./Navbar";
import Hero from "./Hero";
import ProductCard from "./ProductCard";
import ProductRecommendations from "./ProductRecommendations";

import {
  Box,
  Button,
  Container,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
  Alert,
  CircularProgress
} from "@mui/material";

// Backend bağlantısı
const API = "http://localhost:8080/api";

const CART_STORAGE_KEY = "retrovault-cart-v6";

// Sepet işlemleri
function cartReducer(cart, action) {

  if (action.type === "clear") return {};

  const next = { ...cart };
  const current = cart[action.id] || 0;

  switch (action.type) {

    case "add":
      next[action.id] = Math.min(
        current + 1,
        action.stock
      );

      if (next[action.id] <= 0) {
        delete next[action.id];
      }
      return next;

    case "decrease":
      if (current <= 1) {
        delete next[action.id];
      } else {
        next[action.id] = current - 1;
      }
      return next;

    case "remove":
      delete next[action.id];
      return next;

    case "sync": {
      const updated = {};

      action.products.forEach((product) => {
        const quantity = Math.min(
          cart[product.id] || 0,
          product.stock
        );

        if (quantity > 0) {
          updated[product.id] = quantity;
        }
      });

      return updated;
    }

    default:
      return cart;
  }
}

// Kaydedilmiş sepeti yükle
function loadSavedCart() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(CART_STORAGE_KEY) || "{}"
    );

    if (!saved || typeof saved !== "object" ||
        Array.isArray(saved)) {
      return {};
    }

    return Object.fromEntries(
      Object.entries(saved).filter(
        ([id, quantity]) =>
          Number.isInteger(quantity) && quantity > 0
      )
    );

  } catch {
    return {};
  }
}

// Sepet toplamını hesapla
function calculateCart(cart, products) {

  const items = products
    .filter((product) => (cart[product.id] || 0) > 0)
    .map((product) => ({
      ...product,
      quantity: cart[product.id],
      lineTotal: product.price * cart[product.id]
    }));

  const summary = items.reduce(
    (result, item) => ({
      quantity: result.quantity + item.quantity,
      total: result.total + item.lineTotal
    }),
    { quantity: 0, total: 0 }
  );

  return { items, summary };
}

export default function App() {

  // Kullanıcı ve oturum
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [showAuth, setShowAuth] = useState(false);
 const [showAdmin, setShowAdmin] = useState(() => {
  return sessionStorage.getItem("retrovault-admin-open") === "true";
});
  const [authError, setAuthError] = useState("");
  useEffect(() => {
  sessionStorage.setItem(
    "retrovault-admin-open",
    String(showAdmin)
  );
}, [showAdmin]);

  // Ürünler
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] =
    useState(true);
  const [productsError, setProductsError] =
    useState("");

  // Filtreleme
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Tümü");
  const [era, setEra] = useState("Tümü");
  const [sort, setSort] = useState("default");

  // Soru-cevap sistemi
  const [selectedProductId, setSelectedProductId] =
    useState(null);

  // Sepet
  const [cart, dispatch] = useReducer(
    cartReducer,
    undefined,
    loadSavedCart
  );

  // Uyumlu urun onerileri
  const [recommendation, setRecommendation] = useState(null);
  const recommendationRequest = useRef(null);

  function closeRecommendations() {
    recommendationRequest.current?.abort();
    recommendationRequest.current = null;
    setRecommendation(null);
  }

  useEffect(() => {
    return () => recommendationRequest.current?.abort();
  }, []);

  // Firebase oturumunu koru
  useEffect(() => {

    let active = true;
    let requestId = 0;

    const unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser) => {

        const currentRequest = ++requestId;

        if (!active) return;

        setAuthLoading(true);
        setAuthError("");

        if (!firebaseUser) {
          setUser(null);
          setShowAdmin(false);
          setAuthLoading(false);
          return;
        }

        try {
          const token =
            await firebaseUser.getIdToken();

          const response = await fetch(
            `${API}/auth/me`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json"
              }
            }
          );

          if (!response.ok) {
            throw new Error(
              "Session could not be verified."
            );
          }

          const userData = await response.json();

          if (
            active &&
            currentRequest === requestId &&
            auth.currentUser?.uid === firebaseUser.uid
          ) {
            setUser(userData);
            setShowAuth(false);

            if (userData.role !== "ADMIN") {
              setShowAdmin(false);
            }
          }

        } catch (error) {
          if (active && currentRequest === requestId) {
            setUser(null);
            setShowAdmin(false);
            setAuthError(error.message);
          }

        } finally {
          if (active && currentRequest === requestId) {
            setAuthLoading(false);
          }
        }
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };

  }, []);

  // Sepete ekle ve konsol ise uyumlu urunleri getir
  async function addProduct(product, showSuggestions = true) {
    if (productsLoading || productsError) return;

    const current = products.find((item) => item.id === product.id);
    if (!current || current.stock <= (cart[current.id] || 0)) return;

    dispatch({ type: "add", id: current.id, stock: current.stock });

    if (!showSuggestions) return;
    closeRecommendations();
    if (current.categoryName !== "Consoles" || cart[current.id]) return;

    const controller = new AbortController();
    recommendationRequest.current = controller;
    try {
      const response = await fetch(`${API}/products/${current.id}/recommendations`, {
        headers: { Accept: "application/json" },
        signal: controller.signal
      });
      if (!response.ok) throw new Error("Could not load recommendations.");
      const data = await response.json();
      if (!Array.isArray(data) || controller.signal.aborted) return;

      const available = data.filter((item) =>
        !cart[item.id] && Number(item.stock) > 0 &&
        products.some((p) => p.id === item.id && p.stock > 0)
      );
      if (available.length > 0) {
        setRecommendation({ productId: current.id, items: available });
      }
    } catch (error) {
      // Oneri istegi basarisiz olsa da sepet islemi korunur.
      if (error.name !== "AbortError") console.warn(error.message);
    } finally {
      if (recommendationRequest.current === controller) {
        recommendationRequest.current = null;
      }
    }
  }

  // PostgreSQL'deki gerçek ürünleri getir
  async function loadProducts() {

    closeRecommendations();
    setProductsLoading(true);
    setProductsError("");

    try {
      const response = await fetch(
        `${API}/products`,
        {
          headers: {
            Accept: "application/json"
          }
        }
      );

      if (!response.ok) {
        throw new Error(
          `Could not load products. HTTP: ${response.status}`
        );
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Invalid product data.");
      }

      const loadedProducts = data.map((product) => ({
        ...product,
        price: Number(product.price),
        stock: Number(product.stock)
      }));

      setProducts(loadedProducts);

      dispatch({
        type: "sync",
        products: loadedProducts
      });

    } catch (error) {
      setProductsError(error.message);

    } finally {
      setProductsLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  // Sepeti tarayıcıya kaydet
  useEffect(() => {
    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(cart)
      );
    } catch {
      // Sepet mevcut oturumda çalışmaya devam eder.
    }
  }, [cart]);

  function handleLogin(loggedInUser) {
    setUser(loggedInUser);
    setShowAuth(false);
    setAuthError("");
  }

  async function handleLogout() {
    try {
      await signOut(auth);

      setUser(null);
      setShowAuth(false);
      setShowAdmin(false);
      setAuthError("");

    } catch {
      setAuthError(
        "Sign-out failed."
      );
    }
  }

  function handleAdminToggle() {
    if (showAdmin) {
      setShowAdmin(false);
      loadProducts();
    } else {
      setShowAdmin(true);
    }
  }

  // Kategorileri gerçek ürünlerden oluştur
  const categories = [
    ...new Set(
      products
        .map((product) => product.categoryName)
        .filter(Boolean)
    )
  ];

  const activeCategory = categories.includes(category)
    ? category
    : "Tümü";

  // Ürün arama ve filtreleme
  const visibleProducts = products
    .filter((product) => {

      const searchText =
        search.trim().toLocaleLowerCase("tr-TR");

      const matchesText =
        `${product.name} ${product.description || ""}`
          .toLocaleLowerCase("tr-TR")
          .includes(searchText);

      const matchesCategory =
        activeCategory === "Tümü" ||
        product.categoryName === activeCategory;

      const matchesEra =
        era === "Tümü" || product.era === era;

      return (
        matchesText &&
        matchesCategory &&
        matchesEra
      );
    })
    .sort((a, b) => {
      if (sort === "low") return a.price - b.price;
      if (sort === "high") return b.price - a.price;
      return a.id - b.id;
    });

  const selectedProduct = products.find(
    (product) => product.id === selectedProductId
  );

  const {
    items: cartItems,
    summary: cartSummary
  } = calculateCart(cart, products);

  const recommendedConsole = products.find(
    (item) => item.id === recommendation?.productId
  );
  const recommendationItems = (recommendation?.items || [])
    .map((item) => products.find((p) => p.id === item.id))
    .filter((item) => item && item.stock > 0);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth"
    });
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#090b14",
        color: "#f5f3ff"
      }}
    >

      <style>{`
        html, body, #root {
          margin: 0;
          padding: 0;
          width: 100%;
          max-width: none;
          min-height: 100%;
        }

        body {
          display: block;
          background: #090b14;
        }

        #root {
          text-align: left;
        }

        * {
          box-sizing: border-box;
        }
      `}</style>

 <Navbar
  user={user}
  authLoading={authLoading}
  showAdmin={showAdmin}
  cartQuantity={cartSummary.quantity}
  onAuth={() => setShowAuth(!showAuth)}
  onLogout={handleLogout}
  onAdmin={handleAdminToggle}
  onCart={() => scrollTo("cart")}
  onExplore={() => {
    setSearch("");
    setCategory("Tümü");
    setEra("Tümü");
    scrollTo("products");
  }}
  onCategory={(value) => {
    setSearch("");
    setCategory("Tümü");
    setEra(value);
    scrollTo("products");
  }}
  onProductCategory={(value) => {
  setSearch("");
  setCategory(value);
  setEra("Tümü");
  scrollTo("products");
}}
/>
      {/* Oturum hatası */}
      {authError && (
        <Container maxWidth="lg" sx={{ mt: 2 }}>
          <Alert severity="error">
            {authError}
          </Alert>
        </Container>
      )}

      {/* Giriş ve kayıt ekranı */}
      {showAuth && !user && !authLoading && (
        <Container maxWidth="sm" sx={{ py: 4 }}>

          <Paper
            elevation={2}
            sx={{ p: 2, borderRadius: 3 }}
          >

            <Auth onLogin={handleLogin} />

            <Button
              fullWidth
              onClick={() => setShowAuth(false)}
            >
              Close
            </Button>

          </Paper>
        </Container>
      )}

      {/* Kullanıcı bilgileri */}
      {user && (
        <Container maxWidth="lg" sx={{ pt: 3 }}>

          <Paper sx={{ p: 2, borderRadius: 3 }}>

            <Typography fontWeight={800}>
              Welcome, {user.email}
            </Typography>

            <Typography color="text.secondary">
              Account type: {user.role}
            </Typography>

          </Paper>
        </Container>
      )}

      {/* Yönetici paneli */}
      {user?.role === "ADMIN" && showAdmin && (
        <Container maxWidth="lg">
          <AdminPanel />
        </Container>
      )}

     <Hero
  onExplore={() => {
    setSearch("");
    setCategory("Tümü");
    setEra("Tümü");
    scrollTo("products");
  }}
  onCategory={(value) => {
    setSearch("");
    setCategory("Tümü");
    setEra(value);
    scrollTo("products");
  }}
/>
      <Container maxWidth="lg" sx={{ py: 7 }}>

        {/* Ürünler */}
        <Box
          id="products"
          sx={{ scrollMarginTop: 120, mb: 6 }}
        >

          <Stack
            direction="row"
            sx={{
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
              mb: 2
            }}
          >

            <Box>
              <Typography
                variant="h4"
                fontWeight={900}
              >
                Our Products
              </Typography>

              <Typography color="text.secondary">
                Retro and modern gaming collection
              </Typography>
            </Box>

            <Button
              variant="outlined"
              onClick={loadProducts}
              disabled={productsLoading}
            >
              Refresh Products
            </Button>

          </Stack>

          {/* Arama ve filtreleme */}
          <Paper
            elevation={0}
            sx={{
              p: 2,
              mb: 3,
              border: "1px solid #292c3e",
              borderRadius: 3
            }}
          >

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, 1fr)",
                  md: "2fr 1fr 1fr 1fr"
                },
                gap: 2
              }}
            >

              <TextField
                size="small"
                label="Search products"
                placeholder="Nintendo, PlayStation..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />

              <TextField
                select
                size="small"
                label="Category"
                value={activeCategory}
                onChange={(event) =>
                  setCategory(event.target.value)
                }
              >

                <MenuItem value="Tümü">
                  All Categories
                </MenuItem>

                {categories.map((item) => (
                  <MenuItem key={item} value={item}>
                    {item}
                  </MenuItem>
                ))}

              </TextField>

              <TextField
                select
                size="small"
                label="Product Era"
                value={era}
                onChange={(event) =>
                  setEra(event.target.value)
                }
              >

                <MenuItem value="Tümü">
                  All
                </MenuItem>

                <MenuItem value="RETRO">
                  Retro
                </MenuItem>

                <MenuItem value="MODERN">
                  Modern
                </MenuItem>

              </TextField>

              <TextField
                select
                size="small"
                label="Sort by"
                value={sort}
                onChange={(event) =>
                  setSort(event.target.value)
                }
              >

                <MenuItem value="default">
                  Default
                </MenuItem>

                <MenuItem value="low">
                  Price: Low to High
                </MenuItem>

                <MenuItem value="high">
                  Price: High to Low
                </MenuItem>

              </TextField>

            </Box>
          </Paper>

          {/* Ürün yükleme durumu */}
          {productsLoading && (
            <Box
              sx={{
                textAlign: "center",
                py: 5
              }}
            >
              <CircularProgress />

              <Typography sx={{ mt: 2 }}>
                Loading products...
              </Typography>
            </Box>
          )}

          {productsError && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {productsError}
            </Alert>
          )}

          {!productsLoading &&
            !productsError &&
            visibleProducts.length === 0 && (

              <Alert severity="info">
                No matching products found.
              </Alert>
          )}

          {/* Gerçek ürün kartları */}
          {!productsLoading && (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, 1fr)",
                  lg: "repeat(4, 1fr)"
                },
                gap: 3
              }}
            >

              {visibleProducts.map((product) => (
  <ProductCard
    key={product.id}
    product={product}
    inCart={cart[product.id] || 0}
    onAdd={() => addProduct(product)}
    onQuestions={() => {
      setSelectedProductId(product.id);

      requestAnimationFrame(() =>
        scrollTo("questions")
      );
    }}
  />
))}

            </Box>
          )}
        </Box>

        {/* Soru-cevap ekranı */}
        {selectedProduct && (
          <Box
            id="questions"
            sx={{
              mb: 5,
              scrollMarginTop: 120
            }}
          >

            <Button
              variant="outlined"
              sx={{ mb: 2 }}
              onClick={() =>
                setSelectedProductId(null)
              }
            >
              Close Questions
            </Button>

            <ProductQuestions
              key={selectedProduct.id}
              product={selectedProduct}
              user={user}
            />

          </Box>
        )}

        <Cart
          user={user}
          cartItems={cartItems}
          cartSummary={cartSummary}
          productsLoading={productsLoading}
          productsError={productsError}
          dispatch={dispatch}
          onExplore={() => scrollTo("products")}
          onOrderSuccess={() => {
            dispatch({ type: "clear" });
            loadProducts();
          }}
        />

        {recommendation && recommendedConsole && cart[recommendedConsole.id] > 0 && (
          <ProductRecommendations
            key={recommendedConsole.id}
            product={recommendedConsole}
            recommendations={recommendationItems}
            cart={cart}
            disabled={productsLoading || Boolean(productsError)}
            onAdd={(item) => addProduct(item, false)}
            onClose={closeRecommendations}
            onCart={() => {
              closeRecommendations();
              requestAnimationFrame(() => scrollTo("cart"));
            }}
          />
        )}

        {/* Alt bilgi */}
        <Box
          sx={{
            mt: 5,
            textAlign: "center"
          }}
        >

          <Typography
            fontWeight={800}
            sx={{ color: "#a78bfa" }}
          >
            RetroVault 🎮
          </Typography>

          <Typography
            variant="caption"
            color="text.secondary"
          >
            The world of retro and modern gaming
          </Typography>

        </Box>
      </Container>
    </Box>
  );
}

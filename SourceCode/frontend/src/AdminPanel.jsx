import { useEffect, useState } from "react";
import { auth } from "./firebase";

import {
  Box,
  Button,
  Paper,
  Typography,
  TextField,
  Stack,
  Alert,
  Divider,
  MenuItem,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  CircularProgress,
  LinearProgress
} from "@mui/material";

const API = "http://localhost:8080/api";

const platforms = [
  ["PS5", "PlayStation 5"],
  ["PS1", "PlayStation 1"],
  ["PS2", "PlayStation 2"],
  ["XBOX_SERIES", "Xbox Series X"],
  ["SWITCH", "Nintendo Switch"],
  ["N64", "Nintendo 64"],
  ["GAME_BOY", "Game Boy"],
  ["GAMECUBE", "Nintendo GameCube"],
  ["MEGA_DRIVE", "Sega Mega Drive"],
  ["STEAM_DECK", "Steam Deck"]
];

const platformLabel = code => platforms.find(([value]) => value === code)?.[1] || code || "Not specified";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  stock: "",
  imageUrl: "",
  era: "RETRO",
  platform: "",
  categoryId: ""
};

// API request with Firebase token
async function adminRequest(path, options = {}) {
  if (!auth.currentUser) {
    throw new Error("You must log in.");
  }

  const token = await auth.currentUser.getIdToken();

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.body
        ? { "Content-Type": "application/json" }
        : {}),
      ...options.headers
    }
  });

  if (response.status === 401) {
    throw new Error("Session could not be verified.");
  }

  if (response.status === 403) {
    throw new Error("Admin access is required.");
  }

  if (!response.ok) {
    throw new Error(
      `Request failed. HTTP: ${response.status}`
    );
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export default function AdminPanel() {

  const [tab, setTab] = useState(0);

  // Product management
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ ...emptyForm });
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [deleteProduct, setDeleteProduct] = useState(null);
  const [stockDrafts, setStockDrafts] = useState({});

  // Customer questions
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});

  // Request states
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load products and categories
  async function loadProducts() {
    setLoading(true);
    setError("");

    try {
      const [productData, categoryData] =
        await Promise.all([
          adminRequest("/products"),
          adminRequest("/categories")
        ]);

      setProducts(productData);
      setStockDrafts({});
      setCategories(categoryData);

      setForm((previous) => ({
        ...previous,
        categoryId:
          previous.categoryId ||
          categoryData[0]?.id ||
          ""
      }));

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Load unanswered questions
  async function loadQuestions() {
    setLoading(true);
    setError("");

    try {
      const data = await adminRequest(
        "/admin/questions/unanswered"
      );

      setQuestions(data);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function changeTab(event, value) {
    setTab(value);
    setError("");
    setSuccess("");

    if (value === 0 || value === 1) {
      loadProducts();
    } else {
      loadQuestions();
    }
  }

  // Update form field
  function updateForm(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value
    }));
  }

  function resetForm() {
    setEditingId(null);

    setForm({
      ...emptyForm,
      categoryId: categories[0]?.id || ""
    });
  }

  // Add or edit a product
  async function saveProduct() {

    setError("");
    setSuccess("");

    if (saving) return;
    const price = Number(form.price);
    const stock = Number(form.stock);

    if (
      !form.name.trim() ||
      !form.description.trim() ||
      form.price === "" ||
      form.stock === "" ||
      !form.categoryId ||
      !form.platform
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError("Price must be greater than zero.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError("Stock must be a non-negative integer.");
      return;
    }

    if (!platforms.some(([code]) => code === form.platform)) {
      setError("Please select a valid platform.");
      return;
    }

    const productData = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: price,
      stock: stock,
      imageUrl: form.imageUrl.trim(),
      era: form.era,
      platform: form.platform,
      categoryId: Number(form.categoryId)
    };

    setSaving(true);

    try {
      const path = editingId !== null
        ? `/products/${editingId}`
        : "/products";

      const method = editingId !== null
        ? "PUT"
        : "POST";

      await adminRequest(path, {
        method,
        body: JSON.stringify(productData)
      });

      setSuccess(
        editingId !== null
          ? "Product updated successfully."
          : "New product added successfully."
      );

      resetForm();
      setFormOpen(false);
      await loadProducts();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // Populate the product form
  function editProduct(product) {

    setError("");
    setSuccess("");
    setEditingId(product.id);

    setForm({
      name: product.name,
      description: product.description || "",
      price: product.price,
      stock: product.stock,
      imageUrl: product.imageUrl || "",
      era: product.era,
      platform: product.platform || "",
      categoryId: product.categoryId
    });

    setFormOpen(true);
  }

  // Delete product
  async function confirmDelete() {

    if (!deleteProduct || saving) return;

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await adminRequest(
        `/products/${deleteProduct.id}`,
        { method: "DELETE" }
      );

      setSuccess("Product deleted successfully.");

      if (editingId === deleteProduct.id) {
        resetForm();
      }

      setDeleteProduct(null);

      await loadProducts();

    } catch (err) {
      setError(
        `${err.message} The product may have related orders or questions.`
      );

      setDeleteProduct(null);

    } finally {
      setSaving(false);
    }
  }

  // Update quantity from the stock tab
  async function saveStock(product) {
    if (saving || loading) return;
    setError("");
    setSuccess("");

    const raw = stockDrafts[product.id];
    const stock = Number(raw);
    if (raw == null || String(raw).trim() === "" ||
        !Number.isInteger(stock) || stock < 0 || stock > 2147483647) {
      setError("Stock must be a valid non-negative integer.");
      return;
    }

    setSaving(true);
    try {
      // Keep other product information as current as possible.
      const current = await adminRequest(`/products/${product.id}`);
      if (Number(current.stock) !== Number(product.stock)) {
        await loadProducts();
        setError("Stock has changed in another transaction. Check the current quantity and try again.");
        return;
      }
      await adminRequest(`/products/${product.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: current.name,
          description: current.description,
          price: current.price,
          stock,
          imageUrl: current.imageUrl,
          era: current.era,
          platform: current.platform,
          categoryId: current.categoryId
        })
      });
      setSuccess(`${current.name} stock quantity updated.`);
      await loadProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // Answer customer question
  async function answerQuestion(questionId) {

    setError("");
    setSuccess("");

    if (saving) return;
    const answer = answers[questionId]?.trim();

    if (!answer) {
      setError("The answer cannot be empty.");
      return;
    }

    setSaving(true);

    try {
      await adminRequest(
        `/admin/questions/${questionId}/answer`,
        {
          method: "PUT",
          body: JSON.stringify({ answer })
        }
      );

      setAnswers((previous) => {
        const updated = { ...previous };
        delete updated[questionId];
        return updated;
      });

      setSuccess("Question answered successfully.");

      await loadQuestions();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const stats = [
    ["Total Products", products.length, "📦"],
    ["Total Stock", products.reduce((sum, p) => sum + Number(p.stock), 0), "▤"],
    ["Retro Products", products.filter(p => p.era === "RETRO").length, "🎮"],
    ["Modern Products", products.filter(p => p.era === "MODERN").length, "◈"]
  ];
  const filtered = products.filter(p =>
    `${p.name} ${p.categoryName} ${p.era} ${p.platform || ""} ${platformLabel(p.platform)}`.toLocaleLowerCase("tr-TR")
      .includes(search.trim().toLocaleLowerCase("tr-TR"))
  );
  const money = value => Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2, maximumFractionDigits: 2
  }) + " TL";
  const categoryLabel = name => ({ Consoles: "Consoles", Games: "Games", Accessories: "Accessories" }[name] || name);

  function openNewProduct() {
    resetForm();
    setError("");
    setSuccess("");
    setFormOpen(true);
  }

  function closeForm() {
    if (saving) return;
    setFormOpen(false);
    setError("");
    resetForm();
  }

  return (
    <Box sx={{ py: 4, color: "#f5f3ff" }}>
      <Paper sx={{ p: { xs: 2, md: 4 }, mb: 3, borderRadius: 4,
        background: "linear-gradient(120deg, #171126, #10121f)", borderColor: "#49366e" }}>
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
          <Box>
            <Typography variant="overline" sx={{ color: "#a78bfa", letterSpacing: 3 }}>RETROVAULT / ADMIN</Typography>
            <Typography variant="h4" fontWeight={900}>Admin Dashboard</Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>Manage products, stock and customer questions from one dashboard.</Typography>
          </Box>
          <Chip label="ADMIN" sx={{ bgcolor: "#12352e", color: "#34d399" }} />
        </Stack>
      </Paper>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))" }, gap: 2, mb: 3 }}>
        {stats.map(([label, value, icon]) => (
          <Paper key={label} sx={{ p: { xs: 2, md: 3 }, borderRadius: 3, bgcolor: "#141624" }}>
            <Typography sx={{ fontSize: 24, color: "#a78bfa", mb: 1 }}>{icon}</Typography>
            <Typography variant="body2" color="text.secondary">{label}</Typography>
            <Typography variant="h4" fontWeight={900} sx={{ mt: 1 }}>{loading && tab !== 2 ? "…" : value}</Typography>
          </Paper>
        ))}
      </Box>

      <Paper sx={{ mb: 3, borderRadius: 3, overflow: "hidden" }}>
        <Tabs value={tab} onChange={changeTab} variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile>
          <Tab label="Product Management" disabled={saving || loading} />
          <Tab label="Stock Management" disabled={saving || loading} />
          <Tab label="Customer Questions" disabled={saving || loading} />
        </Tabs>
        {loading && <LinearProgress />}
      </Paper>
      {error && !formOpen && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      {tab === 0 && (
        <Paper sx={{ p: { xs: 2, md: 3 }, borderRadius: 4 }}>
          <Stack direction={{ xs: "column", sm: "row" }} sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, gap: 2, mb: 3 }}>
            <Box>
              <Typography variant="h5" fontWeight={900}>Product Catalog</Typography>
              <Typography variant="body2" color="text.secondary">{products.length} registered products</Typography>
            </Box>
            <Stack direction="row" spacing={1}>
              <Button variant="outlined" onClick={loadProducts} disabled={loading || saving}>Refresh</Button>
              <Button variant="contained" onClick={openNewProduct} disabled={loading || saving || !categories.length}>+ New Product</Button>
            </Stack>
          </Stack>
          <TextField fullWidth size="small" label="Search catalog (product, platform...)" value={search} onChange={e => setSearch(e.target.value)} sx={{ mb: 3 }} />
          {loading ? <Box sx={{ textAlign: "center", py: 4 }}><CircularProgress /></Box> :
            !filtered.length ? <Alert severity="info">{error ? "Product information could not be loaded or no records were found." : "No products found."}</Alert> : (
              <Stack spacing={2}>
                {filtered.map(product => (
                  <Paper key={product.id} sx={{ p: 2, bgcolor: "#10121f", borderRadius: 3 }}>
                    <Stack direction={{ xs: "column", sm: "row" }} sx={{ alignItems: { sm: "center" }, gap: 2 }}>
                      <Box sx={{ width: 84, height: 84, flexShrink: 0, borderRadius: 2, bgcolor: "#251d40", display: "grid", placeItems: "center", position: "relative", overflow: "hidden" }}>
                        <Typography sx={{ fontSize: 36 }}>🎮</Typography>
                        {product.imageUrl && <Box component="img" key={product.imageUrl} src={product.imageUrl} alt={product.name} onError={e => { e.currentTarget.style.display = "none"; }} sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", bgcolor: "#10121f" }} />}
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography fontWeight={800} sx={{ overflowWrap: "anywhere" }}>{product.name}</Typography>
                        <Typography variant="caption" color="text.secondary">#{product.id} · {categoryLabel(product.categoryName)} · {product.era}</Typography>
                        <Typography variant="body2" sx={{ color: "#a78bfa" }}>Platform: {platformLabel(product.platform)}</Typography>
                        <Typography fontWeight={800} sx={{ color: "#c4b5fd", mt: 0.5 }}>{money(product.price)}</Typography>
                      </Box>
                      <Chip size="small" label={product.stock <= 0 ? "Out of stock" : `Stock: ${product.stock}`} sx={{ alignSelf: { xs: "flex-start", sm: "center" }, bgcolor: product.stock <= 0 ? "#49202e" : product.stock <= 3 ? "#493a1b" : "#12352e", color: product.stock <= 0 ? "#fb7185" : product.stock <= 3 ? "#fbbf24" : "#34d399" }} />
                      <Stack direction="row" spacing={1}>
                        <Button variant="outlined" disabled={saving || loading} onClick={() => editProduct(product)}>Edit</Button>
                        <Button variant="outlined" color="error" disabled={saving || loading} onClick={() => setDeleteProduct(product)}>Delete</Button>
                      </Stack>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            )}
        </Paper>
      )}

      {tab === 1 && (
        <Paper sx={{ p: { xs: 2, md: 3 }, borderRadius: 4 }}>
          <Stack direction={{ xs: "column", sm: "row" }} sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, gap: 2, mb: 3 }}>
            <Box>
              <Typography variant="h5" fontWeight={900}>Stock Management</Typography>
              <Typography variant="body2" color="text.secondary">View current stock quantities and save updated amounts.</Typography>
            </Box>
            <Button variant="outlined" onClick={loadProducts} disabled={saving || loading}>Refresh</Button>
          </Stack>
          <TextField fullWidth size="small" label="Search stock" value={search} onChange={e => setSearch(e.target.value)} sx={{ mb: 3 }} />
          {loading ? <Box sx={{ textAlign: "center", py: 4 }}><CircularProgress /></Box> : !filtered.length ? (
            <Alert severity="info">No products found.</Alert>
          ) : (
            <Stack spacing={2}>
              {filtered.map(product => (
                <Paper key={product.id} sx={{ p: 2, bgcolor: "#10121f", borderRadius: 3 }}>
                  <Stack direction={{ xs: "column", md: "row" }} sx={{ gap: 2, alignItems: { md: "center" } }}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography fontWeight={800}>{product.name}</Typography>
                      <Typography variant="caption" color="text.secondary">#{product.id} · {platformLabel(product.platform)}</Typography>
                    </Box>
                    <Chip size="small" label={`Current stock: ${product.stock}`} sx={{ alignSelf: { xs: "flex-start", md: "center" }, bgcolor: product.stock <= 0 ? "#49202e" : product.stock <= 3 ? "#493a1b" : "#12352e", color: product.stock <= 0 ? "#fb7185" : product.stock <= 3 ? "#fbbf24" : "#34d399" }} />
                    <TextField size="small" label="New stock" type="number" value={stockDrafts[product.id] ?? product.stock} disabled={saving || loading} onChange={e => setStockDrafts(previous => ({ ...previous, [product.id]: e.target.value }))} slotProps={{ htmlInput: { min: 0, step: 1, max: 2147483647 } }} sx={{ width: { xs: "100%", md: 150 } }} />
                    <Button variant="contained" disabled={saving || loading || stockDrafts[product.id] == null || Number(stockDrafts[product.id]) === Number(product.stock)} onClick={() => saveStock(product)}>Update Stock</Button>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          )}
        </Paper>
      )}

      {tab === 2 && (
        <Paper sx={{ p: { xs: 2, md: 3 }, borderRadius: 4 }}>
          <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2, mb: 3 }}>
            <Box><Typography variant="h5" fontWeight={900}>Customer Questions</Typography><Typography color="text.secondary" variant="body2">Manage questions awaiting a response.</Typography></Box>
            <Button variant="outlined" onClick={loadQuestions} disabled={loading || saving}>Refresh Questions</Button>
          </Stack>
          {loading ? <CircularProgress /> : !questions.length ? (!error && <Alert severity="info">No unanswered customer questions.</Alert>) : (
            <Stack spacing={2}>
              {questions.map(question => (
                <Paper key={question.id} sx={{ p: 3, bgcolor: "#10121f", borderRadius: 3 }}>
                  <Stack spacing={2}>
                    <Stack direction="row" sx={{ justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
                      <Typography fontWeight={800}>Question #{question.id}</Typography>
                      <Chip size="small" label="Awaiting Answer" sx={{ bgcolor: "#493a1b", color: "#fbbf24" }} />
                    </Stack>
                    <Typography variant="body2" color="text.secondary">Product: {products.find(p => p.id === question.productId)?.name || `#${question.productId}`}</Typography>
                    <Typography sx={{ overflowWrap: "anywhere" }}>{question.question}</Typography>
                    <Divider />
                    <TextField label="Your Answer" multiline minRows={3} fullWidth disabled={saving} value={answers[question.id] || ""} onChange={e => setAnswers(previous => ({ ...previous, [question.id]: e.target.value }))} />
                    <Button variant="contained" disabled={saving || !answers[question.id]?.trim()} onClick={() => answerQuestion(question.id)}>Submit Answer</Button>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          )}
        </Paper>
      )}

      <Dialog open={formOpen} onClose={closeForm} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 900 }}>{editingId === null ? "Add New Product" : "Edit Product"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField label="Product Name" value={form.name} onChange={e => updateForm("name", e.target.value)} disabled={saving} fullWidth />
            <TextField label="Product Description" value={form.description} onChange={e => updateForm("description", e.target.value)} disabled={saving} multiline rows={3} fullWidth />
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
              <TextField label="Price (TL)" type="number" value={form.price} onChange={e => updateForm("price", e.target.value)} disabled={saving} />
              <TextField label="Stock Quantity" type="number" value={form.stock} onChange={e => updateForm("stock", e.target.value)} disabled={saving} />
              <TextField select label="Category" value={form.categoryId} onChange={e => updateForm("categoryId", e.target.value)} disabled={saving}>
                {!categories.length && <MenuItem value="">No categories found</MenuItem>}
                {categories.map(c => <MenuItem key={c.id} value={c.id}>{categoryLabel(c.name)}</MenuItem>)}
              </TextField>
              <TextField select label="Product Era" value={form.era} onChange={e => updateForm("era", e.target.value)} disabled={saving}>
                <MenuItem value="RETRO">Retro</MenuItem><MenuItem value="MODERN">Modern</MenuItem>
              </TextField>
            </Box>
            <TextField select required label="Compatible Platform" value={form.platform} onChange={e => updateForm("platform", e.target.value)} disabled={saving} fullWidth helperText="The recommendation system uses this platform information.">
              <MenuItem value="" disabled>Select a platform</MenuItem>
              {form.platform && !platforms.some(([code]) => code === form.platform) && <MenuItem value={form.platform} disabled>{form.platform} (invalid)</MenuItem>}
              {platforms.map(([code, label]) => <MenuItem key={code} value={code}>{label}</MenuItem>)}
            </TextField>
            <TextField label="Product Image URL" value={form.imageUrl} onChange={e => updateForm("imageUrl", e.target.value)} disabled={saving} placeholder="https://..." fullWidth />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={closeForm} disabled={saving}>Cancel</Button>
          <Button variant="contained" onClick={saveProduct} disabled={saving || loading || !categories.length}>{saving ? "Saving..." : editingId === null ? "Add Product" : "Save Changes"}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteProduct !== null} onClose={() => { if (!saving) setDeleteProduct(null); }}>
        <DialogTitle>Delete Product</DialogTitle>
        <DialogContent><Typography>Are you sure you want to delete {deleteProduct?.name}?</Typography></DialogContent>
        <DialogActions>
          <Button disabled={saving} onClick={() => setDeleteProduct(null)}>Cancel</Button>
          <Button color="error" variant="contained" disabled={saving} onClick={confirmDelete}>{saving ? "Deleting..." : "Delete Product"}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

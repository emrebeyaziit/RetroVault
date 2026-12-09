import { useState } from "react";
import { Box, Button, Paper, Stack, Typography, Alert, CircularProgress } from "@mui/material";
import OrderPanel from "./OrderPanel";

const TL = (value) => Number(value).toLocaleString("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
}) + " TL";

function CartImage({ item }) {
  const [failed, setFailed] = useState(false);
  return (
    <Box sx={{ width: 88, height: 88, flexShrink: 0, borderRadius: 2,
      bgcolor: "#251d40", display: "grid", placeItems: "center", overflow: "hidden" }}>
      {item.imageUrl && !failed ? (
        <Box component="img" src={item.imageUrl} alt={item.name}
          onError={() => setFailed(true)}
          sx={{ width: "100%", height: "100%", objectFit: "contain", p: 1 }} />
      ) : <Typography sx={{ fontSize: 36 }}>🎮</Typography>}
    </Box>
  );
}

export default function Cart({ user, cartItems, cartSummary, productsLoading,
  productsError, dispatch, onExplore, onOrderSuccess }) {
  const unavailable = productsLoading || Boolean(productsError);
  return (
    <Box id="cart" sx={{ scrollMarginTop: 120 }}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={900}>Shopping Cart</Typography>
          <Typography color="text.secondary">{cartSummary.quantity} items</Typography>
        </Box>
        {cartItems.length > 0 && <Button color="error" variant="outlined"
          onClick={() => dispatch({ type: "clear" })}>Clear Cart</Button>}
      </Stack>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1.5fr) minmax(0, 1fr)" }, gap: 3, alignItems: "start" }}>
        <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
          {productsLoading ? <Stack alignItems="center" spacing={2} sx={{ py: 4 }}><CircularProgress /><Typography>Loading cart...</Typography></Stack>
            : productsError ? <Alert severity="warning">Current stock and price information could not be retrieved. Please refresh the products.</Alert>
            : cartItems.length === 0 ? (
              <Stack alignItems="center" spacing={2} sx={{ py: 6 }}>
                <Typography sx={{ fontSize: 56 }}>🛒</Typography>
                <Typography variant="h6">Your cart is empty</Typography>
                <Typography color="text.secondary">Explore our collection.</Typography>
                <Button variant="contained" onClick={onExplore}>Continue Shopping</Button>
              </Stack>
            ) : <Stack spacing={2}>
              {cartItems.map(item => (
                <Paper key={item.id} variant="outlined" sx={{ p: 2, bgcolor: "#10121f", borderRadius: 3 }}>
                  <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
                    <CartImage key={item.imageUrl || item.id} item={item} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography fontWeight={800}>{item.name}</Typography>
                      <Typography variant="body2" color="text.secondary">Unit price: {TL(item.price)}</Typography>
                      <Typography fontWeight={900} sx={{ color: "#c4b5fd", mt: 1 }}>{TL(item.lineTotal)}</Typography>
                    </Box>
                  </Stack>
                  <Stack direction="row" spacing={1} sx={{ mt: 2, alignItems: "center", flexWrap: "wrap" }}>
                    <Button aria-label={`Decrease quantity of ${item.name}`} variant="outlined" sx={{ minWidth: 36, px: 1 }} onClick={() => dispatch({ type: "decrease", id: item.id })}>−</Button>
                    <Typography fontWeight={800} sx={{ minWidth: 24, textAlign: "center" }}>{item.quantity}</Typography>
                    <Button aria-label={`Increase quantity of ${item.name}`} variant="outlined" sx={{ minWidth: 36, px: 1 }} disabled={item.quantity >= item.stock} onClick={() => dispatch({ type: "add", id: item.id, stock: item.stock })}>+</Button>
                    <Box sx={{ flexGrow: 1 }} />
                    <Button color="error" onClick={() => dispatch({ type: "remove", id: item.id })}>Remove</Button>
                  </Stack>
                </Paper>
              ))}
            </Stack>}
        </Paper>
        <Box sx={{ minWidth: 0, "& > .MuiBox-root": { mt: 0 } }}>
          {user?.role !== "CUSTOMER" && !unavailable && (
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Typography color="text.secondary">Cart Total</Typography>
              <Typography variant="h4" sx={{ color: "#c4b5fd", fontWeight: 900 }}>{TL(cartSummary.total)}</Typography>
            </Paper>
          )}
          {unavailable && <Alert severity="info" sx={{ mb: 2 }}>Orders cannot be placed until product information is verified.</Alert>}
          <OrderPanel key={user?.uid || "guest"} user={user}
            cartItems={unavailable ? [] : cartItems} onOrderSuccess={onOrderSuccess} />
        </Box>
      </Box>
    </Box>
  );
}
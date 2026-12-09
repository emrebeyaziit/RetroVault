import { useState } from "react";
import {
  Box, Button, Chip, Dialog, DialogTitle, DialogContent,
  DialogActions, Typography, Stack, Paper
} from "@mui/material";

const TL = (number) => Number(number).toLocaleString("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
}) + " TL";

function RecommendationImage({ product }) {
  const [failed, setFailed] = useState(false);
  return (
    <Box sx={{ width: 80, height: 80, flexShrink: 0, p: 1,
      bgcolor: "#251d40", borderRadius: 2, display: "flex",
      alignItems: "center", justifyContent: "center" }}>
      {product.imageUrl && !failed ? (
        <Box component="img" src={product.imageUrl} alt={product.name}
          onError={() => setFailed(true)}
          sx={{ width: "100%", height: "100%", objectFit: "contain" }} />
      ) : <Typography fontSize={32}>🎮</Typography>}
    </Box>
  );
}

export default function ProductRecommendations({
  product, recommendations, cart, disabled, onAdd, onClose, onCart
}) {
  return (
    <Dialog open={Boolean(product)} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
          <Typography component="span" fontWeight={800} color="success.main">
            ✓ {product?.name} added to cart!
          </Typography>
          <Button onClick={onClose} aria-label="Close recommendations" sx={{ minWidth: 36 }}>✕</Button>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <Typography variant="h5" fontWeight={900} sx={{ mt: 1 }}>
          Complete Your Gaming Experience
        </Typography>
        <Typography color="text.secondary" variant="body2" sx={{ mt: 1, mb: 3 }}>
          Explore games and accessories compatible with {product?.name}.
        </Typography>
        <Stack spacing={2}>
          {recommendations.map((item) => (
            <Paper key={item.id} variant="outlined" sx={{ p: 2, bgcolor: "#10121f", borderRadius: 3 }}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ xs: "stretch", sm: "center" }}>
                <RecommendationImage product={item} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Chip size="small" label={item.categoryName === "Games" ? "Game" : "Accessory"} sx={{ mb: 1 }} />
                  <Typography fontWeight={800} sx={{ overflowWrap: "anywhere" }}>{item.name}</Typography>
                  <Typography color="primary.light" fontWeight={800}>{TL(item.price)}</Typography>
                </Box>
                <Button variant="outlined" disabled={disabled || Boolean(cart[item.id]) || item.stock <= 0}
                  onClick={() => onAdd(item)}>
                  {cart[item.id] ? "✓ Added" : "+ Add"}
                </Button>
              </Stack>
            </Paper>
          ))}
        </Stack>
        {recommendations.length === 0 && (
          <Typography color="text.secondary">No other compatible products are currently available.</Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 3, flexWrap: "wrap", gap: 1 }}>
        <Button onClick={onClose}>Continue Shopping</Button>
        <Button variant="contained" onClick={onCart}>View Cart</Button>
      </DialogActions>
    </Dialog>
  );
}
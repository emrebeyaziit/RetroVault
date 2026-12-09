import { useEffect, useState } from "react";

import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Typography,
  Stack
} from "@mui/material";

const TL = (price) =>
  Number(price).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }) + " TL";

export default function ProductCard({
  product,
  inCart,
  onAdd,
  onQuestions
}) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [product.imageUrl]);

  const soldOut = product.stock <= 0;
  const limitReached = inCart >= product.stock;

  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#141624",
        border: "1px solid #292c3e",
        borderRadius: "18px",
        overflow: "hidden",
        transition: "all 0.3s ease",

        "&:hover": {
          transform: "translateY(-6px)",
          borderColor: "#8b5cf6",
          boxShadow: "0 12px 40px #8b5cf620"
        }
      }}
    >

      {/* Product image */}
      <Box
        sx={{
          position: "relative",
          height: 230,
          p: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: `
            radial-gradient(
              circle at center,
              #8b5cf625,
              transparent 75%
            ),
            #10121f
          `,
          overflow: "hidden"
        }}
      >

        <Chip
          label={
            product.era === "RETRO"
              ? "RETRO"
              : "MODERN"
          }
          size="small"
          sx={{
            position: "absolute",
            top: 12,
            left: 12,
            bgcolor:
              product.era === "RETRO"
                ? "#382350"
                : "#123947",
            color:
              product.era === "RETRO"
                ? "#d8b4fe"
                : "#67e8f9",
            fontWeight: 800,
            letterSpacing: 1,
            zIndex: 1
          }}
        />

        {product.imageUrl && !imageError ? (
          <Box
            component="img"
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              transition: "transform 0.3s ease",

              "&:hover": {
                transform: "scale(1.08)"
              }
            }}
          />
        ) : (
          <Typography
            sx={{
              fontSize: 90,
              filter: "drop-shadow(0 0 20px #8b5cf640)"
            }}
          >
            🎮
          </Typography>
        )}

      </Box>

      {/* Product information */}
      <CardContent
        sx={{
          p: 2.5,
          flexGrow: 1,
          display: "flex",
          flexDirection: "column"
        }}
      >

        <Typography
          variant="caption"
          sx={{
            color: "#a78bfa",
            fontWeight: 800,
            letterSpacing: 1.5
          }}
        >
          {product.categoryName === "Consoles"
            ? "CONSOLES"
            : product.categoryName === "Games"
            ? "GAMES"
            : product.categoryName === "Accessories"
            ? "ACCESSORIES"
            : product.categoryName}
        </Typography>

        <Typography
          variant="h6"
          sx={{
            color: "#f5f3ff",
            fontWeight: 800,
            mt: 1,
            mb: 1
          }}
        >
          {product.name}
        </Typography>

        <Typography
          variant="body2"
          sx={{
            color: "#a1a1b5",
            lineHeight: 1.7,
            mb: 3,
            flexGrow: 1
          }}
        >
          {product.description}
        </Typography>

        <Typography
          sx={{
            color: "#c4b5fd",
            fontWeight: 900,
            fontSize: 24,
            mb: 1
          }}
        >
          {TL(product.price)}
        </Typography>

        {/* Stock information */}
        <Stack
          direction="row"
          spacing={1}
          sx={{
            alignItems: "center",
            mb: 3
          }}
        >

          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              bgcolor: soldOut
                ? "#fb7185"
                : product.stock <= 3
                ? "#fbbf24"
                : "#34d399"
            }}
          />

          <Typography
            variant="caption"
            sx={{
              color: soldOut
                ? "#fb7185"
                : product.stock <= 3
                ? "#fbbf24"
                : "#34d399"
            }}
          >
            {soldOut
              ? "Out of stock"
              : product.stock <= 3
              ? `Only ${product.stock} left`
              : `In stock (${product.stock})`}
          </Typography>

        </Stack>

        <Stack spacing={1.5}>

          <Button
            variant="contained"
            fullWidth
            disabled={soldOut || limitReached}
            onClick={onAdd}
            sx={{ py: 1.4 }}
          >
            {soldOut
              ? "Out of Stock"
              : limitReached
              ? "Stock Limit Reached"
              : "🛒 Add to Cart"}
          </Button>

          <Button
            variant="outlined"
            fullWidth
            onClick={onQuestions}
            sx={{
              color: "#c4b5fd",
              borderColor: "#49366e"
            }}
          >
            Questions & Answers
          </Button>

        </Stack>

      </CardContent>
    </Card>
  );
}
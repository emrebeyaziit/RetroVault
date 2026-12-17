
import { useEffect, useState, useRef } from "react";
import { auth } from "./firebase";


import {
  Box,
  Button,
  Paper,
  Typography,
  Stack,
  Alert,
  Divider,
  Chip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from "@mui/material";

import { API_URL, readErrorMessage } from "./api";

const API = `${API_URL}/orders`;


const TL = (number) =>
  Number(number).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }) + " TL";

export default function OrderPanel({
  user,
  cartItems,
  onOrderSuccess
}) {

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [success, setSuccess] = useState("");

  const orderLock = useRef(false);

  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const totalQuantity = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  // API request with Firebase token
  async function orderRequest(path, options = {}) {

    if (!auth.currentUser) {
      throw new Error("Please log in.");
    }

    const token = await auth.currentUser.getIdToken();

    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        ...(options.body
          ? { "Content-Type": "application/json" }
          : {})
      }
    });

    if (response.status === 401) {
      throw new Error("Session could not be verified.");
    }

    if (response.status === 403) {
      throw new Error("Customer access is required.");
    }

    if (response.status === 409) {
      throw new Error(
        "Stock or price information may have changed. Please refresh the products."
      );
    }

      if (!response.ok) {
      throw new Error(
        await readErrorMessage(
          response,
          `Request failed. HTTP: ${response.status}`
        )
      );
    }

    return response.json();
  }

  // Load order history
  async function loadOrders() {

    setLoading(true);
    setHistoryError("");

    try {
      const data = await orderRequest("/my");
      setOrders(data);

    } catch (err) {
      setHistoryError(err.message);

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (showHistory && user?.role === "CUSTOMER") {
      loadOrders();
    }
  }, [showHistory, user?.uid]);

  // Create a new order
  async function createOrder() {

    if (orderLock.current || cartItems.length === 0) {
      return;
    }

    orderLock.current = true;

    setOrdering(true);
    setError("");
    setSuccess("");

    try {

      const request = {
        items: cartItems.map((item) => ({
          productId: item.id,
          quantity: item.quantity
        }))
      };

      const order = await orderRequest("", {
        method: "POST",
        body: JSON.stringify(request)
      });

      setSuccess(
        `Your order was placed successfully! ` +
        `Order #${order.id} — ${TL(order.totalAmount)}`
      );

      setConfirmOpen(false);

      onOrderSuccess();

      if (showHistory) {
        await loadOrders();
      } else {
        setShowHistory(true);
      }

    } catch (err) {

      setError(err.message);
      setConfirmOpen(false);

    } finally {
      setOrdering(false);
      orderLock.current = false;
    }
  }

  // Login check
  if (!user) {
    return (
      <Paper
        sx={{
          mt: 3,
          p: 3,
          bgcolor: "#10121f",
          borderRadius: 3,
          textAlign: "center"
        }}
      >
        <Typography sx={{ fontSize: 36, mb: 1 }}>
          🔒
        </Typography>

        <Typography fontWeight={800}>
          Continue shopping
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 1 }}
        >
          Please log in to your account to place an order.
        </Typography>
      </Paper>
    );
  }

  if (user.role !== "CUSTOMER") {
    return (
      <Alert severity="info" sx={{ mt: 3 }}>
        Only customer accounts can place orders.
      </Alert>
    );
  }

  return (
    <Box sx={{ mt: 3 }}>

      <Stack spacing={2}>

        {error && (
          <Alert severity="error">
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success">
            {success}
          </Alert>
        )}

        {/* Order summary */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: 4,
            bgcolor: "#10121f",
            border: "1px solid #49366e"
          }}
        >

          <Stack spacing={2}>

            <Typography
              variant="h5"
              fontWeight={900}
              sx={{ color: "#f5f3ff" }}
            >
              Order Summary
            </Typography>

            <Typography
              variant="caption"
              sx={{
                color: "#a78bfa",
                letterSpacing: 2
              }}
            >
              RETROVAULT CHECKOUT
            </Typography>

            <Divider />

            <Stack
              direction="row"
              sx={{
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <Typography color="text.secondary">
                Total items
              </Typography>

              <Typography fontWeight={700}>
                {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
              </Typography>
            </Stack>

            <Stack
              direction="row"
              sx={{
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <Typography color="text.secondary">
                Subtotal
              </Typography>

              <Typography fontWeight={700}>
                {TL(total)}
              </Typography>
            </Stack>

            <Divider />

            <Typography color="text.secondary">
              Grand Total
            </Typography>

            <Typography
              sx={{
                fontSize: { xs: 28, sm: 38 },
                fontWeight: 900,
                color: "#c4b5fd"
              }}
            >
              {TL(total)}
            </Typography>

            <Button
              variant="contained"
              size="large"
              fullWidth
              disabled={
                ordering || cartItems.length === 0
              }
              onClick={() => {
                setError("");
                setConfirmOpen(true);
              }}
              sx={{
                fontWeight: 800,
                py: 1.8,
                fontSize: 16
              }}
            >
              {ordering
                ? "Placing order..."
                : "Confirm Order →"}
            </Button>

            <Typography
              variant="caption"
              sx={{
                color: "#a1a1b5",
                textAlign: "center"
              }}
            >
              🔒 Secure authentication and stock verification
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
              textAlign="center"
            >
              Demo shopping system — No real payment is collected.
            </Typography>

          </Stack>
        </Paper>

        <Button
          variant="outlined"
          size="large"
          fullWidth
          onClick={() => setShowHistory(!showHistory)}
          sx={{
            color: "#c4b5fd",
            py: 1.5
          }}
        >
          {showHistory
            ? "Hide My Orders ↑"
            : "📦 My Orders"}
        </Button>

      </Stack>

      {/* Order confirmation dialog */}
      <Dialog
        open={confirmOpen}
        onClose={() => {
          if (!ordering) setConfirmOpen(false);
        }}
        fullWidth
        maxWidth="sm"
      >

        <DialogTitle sx={{ fontWeight: 900, p: 3 }}>
          Confirm Your Order
        </DialogTitle>

        <DialogContent>

          <Stack spacing={2}>

            <Typography color="text.secondary">
              Please review your items before placing your order.
            </Typography>

            {cartItems.map((item) => (

              <Paper
                key={item.id}
                sx={{
                  p: 2,
                  bgcolor: "#10121f",
                  borderRadius: 3
                }}
              >

                <Stack
                  direction="row"
                  spacing={2}
                  sx={{ alignItems: "center" }}
                >

                  <Box
                    sx={{
                      width: 72,
                      height: 72,
                      flexShrink: 0,
                      borderRadius: 2,
                      bgcolor: "#1c1733",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden"
                    }}
                  >

                    {item.imageUrl ? (
                      <Box
                        component="img"
                        src={item.imageUrl}
                        alt={item.name}
                        sx={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain"
                        }}
                      />
                    ) : (
                      <Typography sx={{ fontSize: 32 }}>
                        🎮
                      </Typography>
                    )}

                  </Box>

                  <Box sx={{ flexGrow: 1 }}>

                    <Typography fontWeight={800}>
                      {item.name}
                    </Typography>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      {item.quantity} × {TL(item.price)}
                    </Typography>

                    <Typography
                      sx={{
                        color: "#c4b5fd",
                        fontWeight: 800,
                        mt: 1
                      }}
                    >
                      {TL(item.price * item.quantity)}
                    </Typography>

                  </Box>

                </Stack>
              </Paper>
            ))}

            <Divider />

            <Box
              sx={{
                p: 3,
                bgcolor: "#1c1733",
                borderRadius: 3
              }}
            >

              <Typography color="text.secondary">
                Estimated order total
              </Typography>

              <Typography
                variant="h4"
                fontWeight={900}
                sx={{ color: "#c4b5fd", mt: 1 }}
              >
                {TL(total)}
              </Typography>

            </Box>

            <Alert severity="info">
              This is a demo order for the course project. No real payment will be collected. The final amount is calculated by the backend.
            </Alert>

          </Stack>

        </DialogContent>

        <DialogActions sx={{ p: 3 }}>

          <Button
            disabled={ordering}
            onClick={() => setConfirmOpen(false)}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            disabled={ordering || cartItems.length === 0}
            onClick={createOrder}
          >
            {ordering ? (
              <CircularProgress
                size={22}
                color="inherit"
              />
            ) : (
              "Place Order"
            )}
          </Button>

        </DialogActions>

      </Dialog>

      {/* Order history */}
      {showHistory && (

        <Paper
          sx={{
            mt: 4,
            p: { xs: 2, sm: 3 },
            borderRadius: 4,
            bgcolor: "#141624"
          }}
        >

          <Stack
            direction="row"
            sx={{
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
              mb: 3
            }}
          >

            <Box>

              <Typography
                variant="h5"
                fontWeight={900}
              >
                📦 My Orders
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 1 }}
              >
                View your previous purchases.
              </Typography>

            </Box>

            <Button
              variant="outlined"
              onClick={loadOrders}
              disabled={loading}
            >
              Refresh
            </Button>

          </Stack>

          {loading ? (

            <Box sx={{ textAlign: "center", py: 4 }}>
              <CircularProgress size={32} />

              <Typography
                color="text.secondary"
                sx={{ mt: 2 }}
              >
                Loading orders...
              </Typography>
            </Box>

          ) : historyError ? (

            <Alert severity="error">
              {historyError}
            </Alert>

          ) : orders.length === 0 ? (

            <Box
              sx={{
                py: 5,
                textAlign: "center",
                bgcolor: "#10121f",
                borderRadius: 3
              }}
            >

              <Typography sx={{ fontSize: 58 }}>
                📦
              </Typography>

              <Typography fontWeight={800}>
                You have no orders yet.
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 1 }}
              >
                Your first order will appear here.
              </Typography>

            </Box>

          ) : (

            <Stack spacing={3}>

              {orders.map((order) => (

                <Paper
                  key={order.id}
                  sx={{
                    borderRadius: 3,
                    bgcolor: "#10121f",
                    overflow: "hidden"
                  }}
                >

                  {/* Order heading */}
                  <Box
                    sx={{
                      p: 2.5,
                      bgcolor: "#1c1733",
                      borderBottom: "1px solid #292c3e"
                    }}
                  >

                    <Stack
                      direction="row"
                      sx={{
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 1
                      }}
                    >

                      <Typography fontWeight={900}>
                        Order #{order.id}
                      </Typography>

                      <Chip
                        label={
                          order.status === "CONFIRMED"
                            ? "✓ Confirmed"
                            : order.status
                        }
                        size="small"
                        sx={{
                          bgcolor:
                            order.status === "CONFIRMED"
                              ? "#12352e"
                              : "#292c3e",
                          color:
                            order.status === "CONFIRMED"
                              ? "#34d399"
                              : "#c4b5fd",
                          fontWeight: 800
                        }}
                      />

                    </Stack>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: "block", mt: 1 }}
                    >
                      {new Date(order.createdAt)
                        .toLocaleString("en-US")}
                    </Typography>

                  </Box>

                  {/* Order items */}
                  <Box sx={{ p: 2.5 }}>

                    <Stack spacing={2}>

                      {order.items.map((item) => (

                        <Stack
                          key={item.productId}
                          direction="row"
                          spacing={2}
                          sx={{
                            alignItems: "center"
                          }}
                        >

                          <Box
                            sx={{
                              width: 52,
                              height: 52,
                              flexShrink: 0,
                              borderRadius: 2,
                              bgcolor: "#251d40",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: 26
                            }}
                          >
                            🎮
                          </Box>

                          <Box sx={{ flexGrow: 1 }}>

                            <Typography fontWeight={800}>
                              {item.productName}
                            </Typography>

                            <Typography
                              variant="body2"
                              color="text.secondary"
                            >
                              {item.quantity} ×
                              {" "}{TL(item.unitPrice)}
                            </Typography>

                            <Typography
                              sx={{
                                fontWeight: 700,
                                color: "#c4b5fd"
                              }}
                            >
                              {TL(item.lineTotal)}
                            </Typography>

                          </Box>

                        </Stack>

                      ))}

                      <Divider />

                      <Stack
                        direction="row"
                        sx={{
                          justifyContent: "space-between",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: 1
                        }}
                      >

                        <Typography color="text.secondary">
                          Order Total
                        </Typography>

                        <Typography
                          variant="h6"
                          fontWeight={900}
                          sx={{ color: "#c4b5fd" }}
                        >
                          {TL(order.totalAmount)}
                        </Typography>

                      </Stack>

                    </Stack>
                  </Box>

                </Paper>

              ))}

            </Stack>

          )}

        </Paper>

      )}

    </Box>
  );
}

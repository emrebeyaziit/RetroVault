import { useState } from "react";
import { auth } from "./firebase";
import { API_URL } from "./api";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "firebase/auth";

import {
  Box,
  Button,
  TextField,
  Typography,
  Stack,
  Tabs,
  Tab,
  Alert,
  InputAdornment,
  CircularProgress,
  Divider
} from "@mui/material";

const errorMessages = {
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/email-already-in-use": "This email address is already registered.",
  "auth/weak-password": "Please choose a stronger password.",
  "auth/invalid-credential": "Incorrect email or password.",
  "auth/wrong-password": "Incorrect email or password.",
  "auth/user-not-found": "Incorrect email or password.",
  "auth/too-many-requests": "Too many attempts. Please try again later.",
  "auth/network-request-failed": "Please check your internet connection."
};

export default function Auth({ onLogin }) {

  const [tab, setTab] = useState(0);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const register = tab === 1;

  async function handleAuth(event) {

    event.preventDefault();

    if (loading) return;

    setError("");

    if (!email.trim() || !password) {
      setError("Please fill in all fields.");
      return;
    }

    if (register && password.length < 8) {
      setError("Your password must be at least 8 characters long.");
      return;
    }

    setLoading(true);

    try {

      const result = register
        ? await createUserWithEmailAndPassword(
            auth,
            email.trim(),
            password
          )
        : await signInWithEmailAndPassword(
            auth,
            email.trim(),
            password
          );

      const token = await result.user.getIdToken();

      const response = await fetch(
                `${API_URL}/auth/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json"
          }
        }
      );

      if (!response.ok) {
        throw new Error("Backend connection failed.");
      }

      const user = await response.json();

      setPassword("");
      onLogin(user);

    } catch (err) {

      setError(
        errorMessages[err.code] ||
        err.message ||
        "An error occurred."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <Box
      sx={{
        p: { xs: 2, sm: 4 },
        bgcolor: "#141624",
        borderRadius: 4,
        color: "#f5f3ff"
      }}
    >

      {/* Logo and heading */}
      <Box
        sx={{
          textAlign: "center",
          mb: 4
        }}
      >

        <Box
          sx={{
            width: 80,
            height: 80,
            mx: "auto",
            mb: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "24px",
            background:
              "linear-gradient(135deg, #382350, #1c1733)",
            border: "1px solid #8b5cf650",
            boxShadow: "0 0 35px #8b5cf625"
          }}
        >
          <Typography sx={{ fontSize: 42 }}>
            🎮
          </Typography>
        </Box>

        <Typography
          variant="h4"
          fontWeight={900}
          sx={{ letterSpacing: "-1px" }}
        >
          RETRO
          <Box
            component="span"
            sx={{ color: "#a78bfa" }}
          >
            VAULT
          </Box>
        </Typography>

        <Typography
          variant="body2"
          sx={{
            color: "#a1a1b5",
            mt: 1
          }}
        >
          Welcome to the world of gaming.
        </Typography>

      </Box>

      {/* Login and registration tabs */}
      <Box
        sx={{
          bgcolor: "#10121f",
          border: "1px solid #292c3e",
          borderRadius: 3,
          p: 0.5,
          mb: 4
        }}
      >

        <Tabs
          value={tab}
          variant="fullWidth"
          onChange={(event, value) => {
            setTab(value);
            setError("");
            setPassword("");
            setShowPassword(false);
          }}
          sx={{
            "& .MuiTabs-indicator": {
              display: "none"
            },

            "& .MuiTab-root": {
              borderRadius: 2,
              minHeight: 45,
              color: "#a1a1b5"
            },

            "& .Mui-selected": {
              bgcolor: "#382350",
              color: "#d8b4fe !important"
            }
          }}
        >

          <Tab
            label="Log In"
            disabled={loading}
          />

          <Tab
            label="Sign Up"
            disabled={loading}
          />

        </Tabs>
      </Box>

      {/* Form heading */}
      <Typography
        variant="h5"
        fontWeight={800}
        sx={{ mb: 1 }}
      >
        {register
          ? "Create your new account"
          : "Welcome back"}
      </Typography>

      <Typography
        variant="body2"
        sx={{
          color: "#a1a1b5",
          mb: 3
        }}
      >
        {register
          ? "Start exploring the RetroVault collection."
          : "Log in to your account to continue."}
      </Typography>

      {/* Login and registration form */}
      <Box
        component="form"
        onSubmit={handleAuth}
      >

        <Stack spacing={2.5}>

          <TextField
            label="Email Address"
            placeholder="example@email.com"
            type="email"
            autoComplete="email"
            value={email}
            disabled={loading}
            required
            fullWidth
            onChange={(event) =>
              setEmail(event.target.value)
            }
          />

          <TextField
            label="Password"
            placeholder="Enter your password"
            type={showPassword ? "text" : "password"}
            autoComplete={
              register
                ? "new-password"
                : "current-password"
            }
            value={password}
            disabled={loading}
            required
            fullWidth
            onChange={(event) =>
              setPassword(event.target.value)
            }
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <Button
                      type="button"
                      size="small"
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                      sx={{
                        color: "#a78bfa",
                        minWidth: "auto"
                      }}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </Button>
                  </InputAdornment>
                )
              }
            }}
          />

          {register && (
            <Typography
              variant="caption"
              sx={{ color: "#a1a1b5" }}
            >
              Your password must be at least 8 characters long.
            </Typography>
          )}

          {error && (
            <Alert
              severity="error"
              sx={{ borderRadius: 2 }}
            >
              {error}
            </Alert>
          )}

          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            disabled={loading}
            sx={{
              py: 1.7,
              fontSize: 16,
              fontWeight: 800
            }}
          >

            {loading ? (
              <CircularProgress
                size={24}
                color="inherit"
              />
            ) : register ? (
              "Create Account →"
            ) : (
              "Log In →"
            )}

          </Button>

        </Stack>

      </Box>

      <Divider sx={{ my: 3 }} />

      {/* Switch between login and registration */}
      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          justifyContent: "center",
          flexWrap: "wrap"
        }}
      >

        <Typography
          variant="body2"
          sx={{ color: "#a1a1b5" }}
        >
          {register
            ? "Already have an account?"
            : "Don't have an account yet?"}
        </Typography>

        <Button
          disabled={loading}
          onClick={() => {
            setTab(register ? 0 : 1);
            setError("");
            setPassword("");
            setShowPassword(false);
          }}
          sx={{
            color: "#a78bfa",
            fontWeight: 800
          }}
        >
          {register ? "Log In" : "Sign Up"}
        </Button>

      </Stack>

      <Typography
        variant="caption"
        sx={{
          display: "block",
          textAlign: "center",
          color: "#a1a1b5",
          mt: 3
        }}
      >
        🔒 Secure authentication with Firebase
      </Typography>

    </Box>
  );
}
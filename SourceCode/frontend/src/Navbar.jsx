import {
  Box,
  Button,
  Chip,
  Container,
  Stack,
  Typography,
  CircularProgress
} from "@mui/material";

export default function Navbar({
  user,
  authLoading,
  showAdmin,
  cartQuantity,
  onAuth,
  onLogout,
  onAdmin,
  onCart,
  onExplore,
  onCategory,
  onProductCategory
}) {

  const menuItems = [
    {
      label: "All Products",
      action: onExplore
    },
    {
      label: "Retro",
      action: () => onCategory("RETRO")
    },
    {
      label: "Modern",
      action: () => onCategory("MODERN")
    },
    {
      label: "Consoles",
      action: () => onProductCategory("Consoles")
    },
    {
      label: "Games",
      action: () => onProductCategory("Games")
    },
    {
      label: "Accessories",
      action: () => onProductCategory("Accessories")
    }
  ];

  return (
    <Box
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 1000,
        bgcolor: "rgba(9, 11, 20, 0.95)",
        color: "#f5f3ff",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid #292c3e"
      }}
    >

      <Container maxWidth="xl">

        {/* Top navigation */}
        <Stack
          direction="row"
          sx={{
            py: 2,
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 2
          }}
        >

          {/* RetroVault logo */}
          <Box
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: "smooth"
              })
            }
            sx={{ cursor: "pointer" }}
          >

            <Typography
              variant="h5"
              fontWeight={900}
              sx={{ letterSpacing: "-1px" }}
            >
              🎮 RETRO
              <Box
                component="span"
                sx={{ color: "#a78bfa" }}
              >
                VAULT
              </Box>
            </Typography>

            <Typography
              variant="caption"
              sx={{
                color: "#a1a1b5",
                letterSpacing: 2,
                fontSize: 9
              }}
            >
              PLAY BEYOND GENERATIONS
            </Typography>

          </Box>

          {/* Account and cart actions */}
          <Stack
            direction="row"
            sx={{
              alignItems: "center",
              flexWrap: "wrap",
              gap: 1
            }}
          >

            {authLoading ? (

              <CircularProgress size={22} />

            ) : !user ? (

              <Button
                variant="outlined"
                onClick={onAuth}
              >
                My Account
              </Button>

            ) : (

              <>

                <Chip
                  label={
                    user.role === "ADMIN"
                      ? "Admin"
                      : "Customer"
                  }
                  size="small"
                  sx={{
                    bgcolor: "#251d40",
                    color: "#c4b5fd"
                  }}
                />

                {user.role === "ADMIN" && (
                  <Button
                    variant="outlined"
                    onClick={onAdmin}
                  >
                    {showAdmin
                      ? "Close Panel"
                      : "Admin Panel"}
                  </Button>
                )}

                <Button
                  color="inherit"
                  onClick={onLogout}
                >
                  Log Out
                </Button>

              </>

            )}

            <Button
              variant="contained"
              onClick={onCart}
              sx={{ fontWeight: 800 }}
            >
              🛒 Cart ({cartQuantity})
            </Button>

          </Stack>

        </Stack>

        {/* Category menu */}
        <Box
          sx={{
            borderTop: "1px solid #292c3e",
            overflowX: "auto",
            scrollbarWidth: "thin"
          }}
        >

          <Stack
            direction="row"
            spacing={1}
            sx={{
              py: 1,
              width: "max-content",
              minWidth: "100%",
              justifyContent: {
                xs: "flex-start",
                md: "center"
              }
            }}
          >

            {menuItems.map((item) => (

              <Button
                key={item.label}
                onClick={item.action}
                sx={{
                  px: { xs: 2, md: 3 },
                  py: 1.2,
                  color: "#f5f3ff",
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  borderRadius: 2,
                  transition: "0.2s",

                  "&:hover": {
                    bgcolor: "#251d40",
                    color: "#c4b5fd"
                  }
                }}
              >
                {item.label}
              </Button>

            ))}

          </Stack>

        </Box>

      </Container>

    </Box>
  );
}
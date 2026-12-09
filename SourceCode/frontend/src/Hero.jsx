import { Box, Button, Container, Typography, Stack, Chip } from "@mui/material";

export default function Hero({ onExplore, onCategory }) {
  return (
    <Box
      sx={{
        position: "relative",
        overflow: "hidden",
        background: `
          radial-gradient(ellipse at 85% 40%, #5221a655, transparent 55%),
          linear-gradient(120deg, #090b14, #17112b)
        `,
        borderBottom: "1px solid #292c3e",
        py: { xs: 7, md: 12 }
      }}
    >
      <Container maxWidth="xl">

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "1.2fr 1fr"
            },
            alignItems: "center",
            gap: 5
          }}
        >

          <Box>
            <Chip
              label="LEVEL UP YOUR GAME"
              sx={{
                color: "#c4b5fd",
                bgcolor: "#8b5cf620",
                border: "1px solid #8b5cf650",
                letterSpacing: 2,
                mb: 3
              }}
            />

            <Typography
              component="h1"
              sx={{
                fontSize: {
                  xs: 38,
                  sm: 52,
                  md: 68
                },
                fontWeight: 900,
                lineHeight: 1.1,
                letterSpacing: "-2px",
                color: "#f5f3ff",
                mb: 3
              }}
            >
              Legends of the past.

              <Box
                component="span"
                sx={{
                  display: "block",
                  color: "#a78bfa"
                }}
              >
                Games of the future.
              </Box>
            </Typography>

            <Typography
              sx={{
                color: "#b4b4c8",
                fontSize: { xs: 16, md: 19 },
                lineHeight: 1.8,
                maxWidth: 580,
                mb: 4
              }}
            >
              From legendary retro consoles to next-generation
              gaming technology. Explore every era of gaming
              with RetroVault.
            </Typography>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
            >
              <Button
                variant="contained"
                size="large"
                onClick={onExplore}
              >
                Explore Collection →
              </Button>

              <Button
                variant="outlined"
                size="large"
                onClick={() => onCategory("RETRO")}
              >
                Retro Collection
              </Button>
            </Stack>

            <Stack
              direction="row"
              sx={{
                flexWrap: "wrap",
                gap: 4,
                mt: 5
              }}
            >
              {[
                ["RETRO", "Classic Collection"],
                ["MODERN", "Next Generation"],
                ["24/7", "Online Store"]
              ].map(([title, description]) => (
                <Box key={title}>
                  <Typography
                    fontWeight={900}
                    sx={{ color: "#c4b5fd" }}
                  >
                    {title}
                  </Typography>

                  <Typography
                    variant="caption"
                    sx={{ color: "#a1a1b5" }}
                  >
                    {description}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Box>

          {/* Decorative gaming area */}
          <Box
            sx={{
              minHeight: { xs: 280, md: 440 },
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 5,
              background: `
                radial-gradient(circle, #8b5cf633, transparent 65%),
                #10121f
              `,
              border: "1px solid #8b5cf640",
              boxShadow: "0 0 70px #8b5cf618",
              overflow: "hidden"
            }}
          >
            <Box
              sx={{
                position: "absolute",
                width: "75%",
                aspectRatio: "1",
                border: "1px solid #8b5cf640",
                borderRadius: "50%"
              }}
            />

            <Box
              sx={{
                position: "absolute",
                width: "58%",
                aspectRatio: "1",
                border: "1px solid #8b5cf650",
                borderRadius: "50%"
              }}
            />

            <Box sx={{ textAlign: "center", zIndex: 1 }}>
              <Typography
                sx={{
                  fontSize: { xs: 100, md: 180 },
                  filter: "drop-shadow(0 0 30px #8b5cf680)"
                }}
              >
                🎮
              </Typography>

              <Typography
                variant="h5"
                fontWeight={900}
                sx={{
                  color: "#f5f3ff",
                  letterSpacing: 5
                }}
              >
                RETROVAULT
              </Typography>

              <Typography
                variant="caption"
                sx={{
                  color: "#a78bfa",
                  letterSpacing: 3
                }}
              >
                PLAY WITHOUT LIMITS
              </Typography>
            </Box>
          </Box>

        </Box>
      </Container>
    </Box>
  );
}
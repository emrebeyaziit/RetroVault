
import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "dark",

    primary: {
      main: "#8b5cf6",
      light: "#a78bfa",
      dark: "#6d28d9",
      contrastText: "#ffffff"
    },

    secondary: {
      main: "#22d3ee"
    },

    background: {
      default: "#090b14",
      paper: "#141624"
    },

    text: {
      primary: "#f5f3ff",
      secondary: "#a1a1b5"
    },

    success: {
      main: "#34d399"
    },

    error: {
      main: "#fb7185"
    },

    divider: "#292c3e"
  },

  typography: {
    fontFamily: '"Inter", "Segoe UI", Arial, sans-serif',

    h1: {
      fontWeight: 900,
      letterSpacing: "-0.04em"
    },

    h2: {
      fontWeight: 900,
      letterSpacing: "-0.03em"
    },

    h3: {
      fontWeight: 800
    },

    h4: {
      fontWeight: 800
    },

    h5: {
      fontWeight: 700
    },

    h6: {
      fontWeight: 700
    },

    button: {
      textTransform: "none",
      fontWeight: 700
    }
  },

  shape: {
    borderRadius: 12
  },

  components: {

    MuiCssBaseline: {
      styleOverrides: {
        body: {
          margin: 0,
          backgroundColor: "#090b14",
          scrollbarColor: "#55448a #090b14"
        },

        "*": {
          boxSizing: "border-box"
        },

        "::selection": {
          backgroundColor: "#8b5cf6",
          color: "#ffffff"
        }
      }
    },

    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: "10px 20px",
          boxShadow: "none",
          transition: "all 0.2s ease",

          "&:hover": {
            boxShadow: "none"
          }
        },

        containedPrimary: {
          background:
            "linear-gradient(135deg, #8b5cf6, #6d28d9)",

          "&:hover": {
            background:
              "linear-gradient(135deg, #a78bfa, #7c3aed)"
          }
        },

        outlined: {
          borderColor: "#62518f",

          "&:hover": {
            borderColor: "#a78bfa",
            backgroundColor: "#8b5cf614"
          }
        }
      }
    },

    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          border: "1px solid #292c3e"
        }
      }
    },

    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: "#141624",
          border: "1px solid #292c3e",
          borderRadius: 16,
          transition:
            "transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease",

          "&:hover": {
            transform: "translateY(-4px)",
            borderColor: "#8b5cf6",
            boxShadow: "0 12px 35px #8b5cf61a"
          }
        }
      }
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "#10121f",

          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#303348"
          },

          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#a78bfa"
          },

          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#8b5cf6"
          }
        }
      }
    },

    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 700
        }
      }
    },

    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: "#141624",
          borderRadius: 18
        }
      }
    },

    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 700
        }
      }
    }
  }
});

export default theme;

"use client";

import React from "react";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

const patchPulseTheme = createTheme({
  palette: {
    mode: "dark",
    background: {
      default: "#0d1016",
      paper: "#131720",
    },
    primary: {
      main: "#18c2b4",
      contrastText: "#0d1016",
    },
    secondary: {
      main: "#e7ad44",
      contrastText: "#0d1016",
    },
    success: {
      main: "#248046",
      contrastText: "#f2f3f5",
    },
    error: {
      main: "#da373c",
      contrastText: "#f2f3f5",
    },
    text: {
      primary: "#edf0f5",
      secondary: "#96a0b3",
      disabled: "#6c768b",
    },
    divider: "#1f2533",
  },
  shape: {
    borderRadius: 10,
  },
  typography: {
    fontFamily: 'var(--pp-font-sans), -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    button: {
      textTransform: "none",
      fontWeight: 500,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          scrollBehavior: "smooth",
        },
        body: {
          backgroundColor: "#0d1016",
          color: "#edf0f5",
          overflowX: "clip",
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 8,
          whiteSpace: "nowrap",
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontWeight: 500,
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: {
          minHeight: 32,
        },
        indicator: {
          display: "none",
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 30,
          minWidth: "auto",
          padding: "4px 10px",
          borderRadius: 6,
          fontSize: "0.75rem",
          color: "#8c95a8",
          "&.Mui-selected": {
            backgroundColor: "#2b303c",
            color: "#ffffff",
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: "#131720",
          border: "1px solid #2d3548",
          borderRadius: 12,
        },
      },
    },
    MuiAccordion: {
      defaultProps: {
        disableGutters: true,
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundColor: "transparent",
          "&::before": { display: "none" },
        },
      },
    },
  },
});

export function ThemeRegistry({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={patchPulseTheme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}

import { createTheme } from '@mui/material/styles'
import { esES } from '@mui/material/locale'

export const tema = createTheme(
  {
    palette: {
      primary: { main: '#234e70' },
      secondary: { main: '#3b82c4' },
      background: { default: '#f4f6f8' },
    },
    shape: { borderRadius: 8 },
    typography: {
      fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      h1: { fontSize: '1.6rem', fontWeight: 650 },
      h2: { fontSize: '1.3rem', fontWeight: 650 },
      h3: { fontSize: '1.05rem', fontWeight: 650 },
    },
    components: {
      MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } } },
      MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } } },
      MuiTextField: { defaultProps: { size: 'small' } },
      MuiPaper: { defaultProps: { variant: 'outlined' } },
      MuiTableCell: { styleOverrides: { head: { fontWeight: 600, color: '#5d6b7a', fontSize: '.78rem', textTransform: 'uppercase' } } },
    },
  },
  esES,
)

import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Tabs,
  Tab,
  Box,
  Paper,
  useTheme,
  useMediaQuery,
  Fade,
  CircularProgress
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Add as AddIcon,
  Assessment as ReportsIcon,
  AccountBalance as DebtIcon,
  Group as ChitFundIcon
} from '@mui/icons-material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Dashboard } from './components/Dashboard';
import { Expenses } from './components/Expenses';
import { Income } from './components/Income';
import { Debt } from './components/Debt';
import { ChitFundManager } from './components/ChitFundList';
import ChitFundDetails from './components/ChitFundDetails';
import './App.css';

const theme = createTheme({
  palette: {
    primary: {
      main: '#2196f3',
    },
    secondary: {
      main: '#f50057',
    },
    background: {
      default: '#fafafa',
      paper: '#ffffff',
    },
    text: {
      primary: '#1a1a1a',
      secondary: '#666666',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
    },
    h5: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 500,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          transition: 'box-shadow 0.3s ease',
          '&:hover': {
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
          fontWeight: 500,
        },
      },
    },
  },
});

function AppContent() {
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [transitioning, setTransitioning] = useState(false);
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'));
  const location = useLocation();
  const navigate = useNavigate();

  // Map routes to tab indices
  const routeToTabMap: { [key: string]: number } = {
    '/': 0,
    '/dashboard': 0,
    '/expenses': 1,
    '/income': 2,
    '/debt': 3,
    '/chit-fund': 4,
  };

  // Simulate loading to prevent glitches
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // Update active tab based on route - also handle detail pages
  useEffect(() => {
    const currentPath = location.pathname;
    let tabIndex = routeToTabMap[currentPath];
    
    // For detail pages, map to parent tab
    if (tabIndex === undefined) {
      if (currentPath.startsWith('/chit-fund/')) {
        tabIndex = 4; // ChitFund tab
      }
    }
    
    if (tabIndex !== undefined) {
      setActiveTab(tabIndex);
    }
  }, [location.pathname]);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    if (newValue !== activeTab) {
      setTransitioning(true);
      // Navigate to the corresponding route
      const routes = ['/', '/expenses', '/income', '/debt', '/chit-fund'];
      navigate(routes[newValue]);
      // Add a small delay to make transition feel smoother
      setTimeout(() => {
        setActiveTab(newValue);
        setTransitioning(false);
      }, 50);
    }
  };

  if (loading) {
    return (
      <Box 
        sx={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          minHeight: '100vh',
          bgcolor: 'background.default'
        }}
      >
        <CircularProgress size={40} />
      </Box>
    );
  }

  return (
    <Fade in={!loading} timeout={300}>
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        {/* Header */}
        <AppBar 
          position="sticky" 
          elevation={0}
          sx={{ 
            bgcolor: 'primary.main',
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Toolbar sx={{ px: { xs: 1, sm: 2 } }}>
            <Typography 
              variant={isMobile ? "h6" : "h5"} 
              component="h1" 
              sx={{ 
                flexGrow: 1, 
                fontWeight: 'bold',
                color: 'white',
                cursor: 'pointer'
              }}
              onClick={() => navigate('/')}
            >
              💰 Accounts Manager
            </Typography>
            {!isMobile && (
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                Manage your finances
              </Typography>
            )}
          </Toolbar>
        </AppBar>

        {/* Tab Navigation */}
        <Paper 
          elevation={0} 
          sx={{ 
            borderBottom: 1, 
            borderColor: 'divider',
            bgcolor: 'background.paper',
            position: 'sticky',
            top: isMobile ? 56 : 64,
            zIndex: 100
          }}
        >
          <Container maxWidth="lg" sx={{ px: { xs: 0, sm: 2 } }}>
            <Tabs 
              value={activeTab} 
              onChange={handleTabChange}
              variant={isMobile ? "scrollable" : "standard"}
              scrollButtons={isMobile ? "auto" : false}
              allowScrollButtonsMobile
              sx={{
                  '& .MuiTab-root': {
                    minHeight: { xs: 48, sm: 64 },
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    minWidth: { xs: 80, sm: 120 },
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      backgroundColor: 'rgba(33, 150, 243, 0.04)',
                      transform: 'translateY(-1px)',
                    },
                    '&.Mui-selected': {
                      transform: 'translateY(-1px)',
                      fontWeight: 600,
                    }
                  },
                  '& .MuiTabs-indicator': {
                    height: 3,
                    borderRadius: '3px 3px 0 0',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    background: 'linear-gradient(90deg, #2196f3, #1976d2)',
                  },
                  '& .MuiTabs-flexContainer': {
                    gap: { xs: 0, sm: 1 }
                  }
                }}
              >
                <Tab icon={<DashboardIcon />} label="Dashboard" />
                <Tab icon={<AddIcon />} label="Expenses" />
                <Tab icon={<ReportsIcon />} label="Income" />
                <Tab icon={<DebtIcon />} label="Debt" />
                <Tab icon={<ChitFundIcon />} label="Chit Fund" />
              </Tabs>
            </Container>
          </Paper>

        {/* Main Content */}
        <Container 
          maxWidth="lg" 
          sx={{ 
            py: { xs: 2, sm: 3 },
            px: { xs: 1, sm: 2 },
            minHeight: 'calc(100vh - 120px)',
            opacity: transitioning ? 0.7 : 1,
            transition: 'opacity 0.2s ease-in-out'
          }}
        >
          <Box 
            className="page-transition"
            sx={{
              transform: transitioning ? 'translateY(5px)' : 'translateY(0)',
              transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
          >
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/expenses" element={<Expenses />} />
              <Route path="/income" element={<Income />} />
              <Route path="/debt" element={<Debt />} />
              <Route path="/chit-fund" element={<ChitFundManager />} />
              <Route path="/chit-fund/:id" element={<ChitFundDetails />} />
            </Routes>
          </Box>
        </Container>
      </Box>
    </Fade>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AppContent />
      </Router>
    </ThemeProvider>
  );
}

export default App;

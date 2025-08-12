import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  Typography,
  Divider,
  Grid,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Box,
  Paper,
  Avatar,
  Alert,
  CircularProgress,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  useTheme,
  useMediaQuery,
  Skeleton,
} from '@mui/material';
import {
  Add as AddIcon,
  TrendingUp as IncomeIcon,
  MoreVert as MoreIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Today as TodayIcon,
} from '@mui/icons-material';
import { incomeApi } from '../services/incomeApi';
import type { Income } from '../services/incomeApi';

const categories = ["Salary", "Freelance", "Investment", "Business", "Rental", "Other"];

export function Income() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [loading, setLoading] = useState(true); // Start with true to prevent layout shift
  const [dataLoading, setDataLoading] = useState(true); // For backend data fetching
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState<Income | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedIncome, setSelectedIncome] = useState<Income | null>(null);
  const [mounted, setMounted] = useState(false);
  
  const [formData, setFormData] = useState({
    amount: "",
    category: "",
    description: "",
    date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    setMounted(true);
    loadIncomes();
  }, []);

  const loadIncomes = async () => {
    try {
      setDataLoading(true);
      const response = await incomeApi.getAllIncomes();
      if (response.success && response.data) {
        setIncomes(response.data);
      } else {
        setError(response.message || "Failed to load incomes");
      }
    } catch (err) {
      setError("Failed to load incomes");
    } finally {
      setLoading(false);
      setDataLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.amount || !formData.category || !formData.description) {
      setError("Please fill in all fields");
      return;
    }

    try {
      setLoading(true);
      setDataLoading(true);
      const incomeData = {
        amount: parseFloat(formData.amount),
        category: formData.category,
        description: formData.description,
        date: formData.date,
      };

      let response;
      if (editingIncome) {
        response = await incomeApi.updateIncome(editingIncome.id, incomeData);
      } else {
        response = await incomeApi.createIncome(incomeData);
      }

      if (response.success) {
        await loadIncomes();
        resetForm();
      } else {
        setError(response.message || "Failed to save income");
      }
    } catch (err) {
      setError("Failed to save income");
    } finally {
      setLoading(false);
      setDataLoading(false);
    }
  };

  const handleEdit = (income: Income) => {
    setEditingIncome(income);
    setFormData({
      amount: income.amount.toString(),
      category: income.category,
      description: income.description,
      date: income.date,
    });
    setDialogOpen(true);
    setAnchorEl(null);
  };

  const handleDelete = async (income: Income) => {
    if (window.confirm("Are you sure you want to delete this income record?")) {
      try {
        setLoading(true);
        setDataLoading(true);
        const response = await incomeApi.deleteIncome(income.id);
        if (response.success) {
          await loadIncomes();
        } else {
          setError(response.message || "Failed to delete income");
        }
      } catch (err) {
        setError("Failed to delete income");
      } finally {
        setLoading(false);
        setDataLoading(false);
      }
    }
    setAnchorEl(null);
  };

  const resetForm = () => {
    setFormData({
      amount: "",
      category: "",
      description: "",
      date: new Date().toISOString().split('T')[0],
    });
    setEditingIncome(null);
    setDialogOpen(false);
  };

  const totalIncome = incomes.reduce((sum, income) => sum + Number(income.amount), 0);
  const monthlyBreakdown = incomes.reduce((acc: any, income) => {
    const month = new Date(income.date).toLocaleString('default', { month: 'long' });
    acc[month] = (acc[month] || 0) + Number(income.amount);
    return acc;
  }, {});

  const categoryBreakdown = incomes.reduce((acc: any, income) => {
    acc[income.category] = (acc[income.category] || 0) + Number(income.amount);
    return acc;
  }, {});

  return (
    <Box className="page-container">
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        {!mounted || dataLoading ? (
          <Skeleton variant="text" width={250} height={48} />
        ) : (
          <Typography variant={isMobile ? "h5" : "h4"} fontWeight="bold">
            Income Management
          </Typography>
        )}
        {!mounted || dataLoading ? (
          <Skeleton variant="rectangular" width={120} height={36} />
        ) : (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setDialogOpen(true)}
            disabled={loading}
            size={isMobile ? "small" : "medium"}
          >
            Add Income
          </Button>
        )}
      </Box>

      {/* Total Income Card */}
      <Card elevation={0} className="professional-card" sx={{ mb: 3 }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            {!mounted || dataLoading ? (
              <>
                <Skeleton variant="circular" width={56} height={56} sx={{ mr: 2 }} />
                <Box sx={{ textAlign: 'center' }}>
                  <Skeleton variant="text" width={120} height={24} />
                  <Skeleton variant="text" width={180} height={48} />
                </Box>
              </>
            ) : (
              <>
                <Avatar sx={{ bgcolor: 'success.main', mr: 2, width: 56, height: 56 }}>
                  <IncomeIcon />
                </Avatar>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="body1" color="text.secondary">
                    Total Income
                  </Typography>
                  <Typography variant={isMobile ? "h4" : "h3"} fontWeight="bold" color="success.main">
                    ₹{totalIncome.toLocaleString()}
                  </Typography>
                </Box>
              </>
            )}
          </Box>
        </CardContent>
      </Card>

      <Grid container spacing={{ xs: 2, md: 3 }}>
        {/* Recent Income Records */}
        <Grid item xs={12} md={8}>
          <Card elevation={0} className="professional-card">
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              <Typography variant="h6" gutterBottom>
                Recent Income Records
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              {!mounted || dataLoading ? (
                // Loading skeleton
                <Box>
                  {[1, 2, 3, 4, 5].map((item) => (
                    <Box key={item} sx={{ mb: 2, p: 2, border: 1, borderColor: 'grey.200', borderRadius: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box sx={{ flex: 1 }}>
                          <Skeleton variant="text" width="70%" height={24} />
                          <Skeleton variant="text" width="40%" height={20} sx={{ mt: 0.5 }} />
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Skeleton variant="rectangular" width={60} height={24} sx={{ borderRadius: 1 }} />
                          <Skeleton variant="text" width={80} height={28} />
                          <Skeleton variant="circular" width={24} height={24} />
                        </Box>
                      </Box>
                    </Box>
                  ))}
                </Box>
              ) : incomes.length === 0 && !loading ? (
                <Paper sx={{ p: 4, textAlign: 'center' }}>
                  <IncomeIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No income records yet
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Add your first income record to get started
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setDialogOpen(true)}
                  >
                    Add Income
                  </Button>
                </Paper>
              ) : (
                <Box sx={{ 
                  maxHeight: { xs: 400, sm: 500 }, 
                  overflow: 'auto',
                  scrollbarWidth: 'none', // Firefox
                  '&::-webkit-scrollbar': { // Webkit browsers
                    display: 'none'
                  }
                }}>
                  {incomes.map((income) => (
                    <Card 
                      key={income.id}
                      variant="outlined"
                      className="transaction-card"
                      sx={{ 
                        mb: 2,
                        borderRadius: 2,
                        border: '1px solid rgba(76, 175, 80, 0.2)',
                        backgroundColor: 'rgba(76, 175, 80, 0.02)',
                        transition: 'all 0.2s ease-in-out',
                        '&:hover': {
                          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                          transform: 'translateY(-2px)',
                          borderColor: 'success.main',
                        },
                        '&:last-child': {
                          mb: 0
                        }
                      }}
                    >
                      <CardContent sx={{ p: { xs: 2, sm: 3 }, '&:last-child': { pb: { xs: 2, sm: 3 } } }}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                          {/* Icon */}
                          <Avatar 
                            className="transaction-avatar"
                            sx={{ 
                              bgcolor: 'success.main',
                              width: { xs: 40, sm: 48 },
                              height: { xs: 40, sm: 48 },
                              boxShadow: '0 4px 8px rgba(76, 175, 80, 0.3)',
                            }}
                          >
                            <IncomeIcon />
                          </Avatar>
                          
                          {/* Content */}
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            {/* Top Row - Description and Amount */}
                            <Box sx={{ 
                              display: 'flex', 
                              justifyContent: 'space-between', 
                              alignItems: 'flex-start',
                              mb: 1,
                              flexWrap: { xs: 'wrap', sm: 'nowrap' },
                              gap: { xs: 1, sm: 2 }
                            }}>
                              <Typography 
                                variant="h6" 
                                component="div"
                                sx={{ 
                                  fontWeight: 600,
                                  fontSize: { xs: '1rem', sm: '1.1rem' },
                                  color: 'text.primary',
                                  wordBreak: 'break-word',
                                  flex: { xs: '1 1 100%', sm: '1 1 auto' }
                                }}
                              >
                                {income.description}
                              </Typography>
                              <Box sx={{ 
                                display: 'flex', 
                                flexDirection: 'column', 
                                alignItems: { xs: 'flex-start', sm: 'flex-end' },
                                flex: { xs: '1 1 100%', sm: '0 0 auto' }
                              }}>
                                <Typography 
                                  variant="h5" 
                                  component="div"
                                  sx={{ 
                                    fontWeight: 700,
                                    color: 'success.main',
                                    fontSize: { xs: '1.2rem', sm: '1.4rem' },
                                    lineHeight: 1.2
                                  }}
                                >
                                  +₹{Number(income.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </Typography>
                              </Box>
                            </Box>
                            
                            {/* Bottom Row - Category, Date and Actions */}
                            <Box sx={{ 
                              display: 'flex', 
                              justifyContent: 'space-between', 
                              alignItems: 'center',
                              flexWrap: { xs: 'wrap', sm: 'nowrap' },
                              gap: { xs: 1, sm: 2 }
                            }}>
                              <Chip 
                                label={income.category} 
                                size="small" 
                                className="transaction-chip"
                                sx={{
                                  bgcolor: 'success.main',
                                  color: 'white',
                                  fontWeight: 500,
                                  fontSize: '0.75rem',
                                  '& .MuiChip-label': {
                                    px: 1.5
                                  }
                                }}
                              />
                              <Box sx={{ 
                                display: 'flex', 
                                alignItems: 'center',
                                gap: 1
                              }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  <TodayIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                                  <Typography component="span" variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                                    {new Date(income.date).toLocaleDateString('en-IN', { 
                                      day: '2-digit', 
                                      month: 'short', 
                                      year: 'numeric' 
                                    })}
                                  </Typography>
                                </Box>
                                <IconButton
                                  size={isMobile ? "small" : "medium"}
                                  onClick={(e) => {
                                    setAnchorEl(e.currentTarget);
                                    setSelectedIncome(income);
                                  }}
                                  sx={{ 
                                    bgcolor: 'rgba(76, 175, 80, 0.1)',
                                    '&:hover': { 
                                      bgcolor: 'rgba(76, 175, 80, 0.2)',
                                      transform: 'scale(1.1)'
                                    },
                                    transition: 'all 0.2s ease'
                                  }}
                                >
                                  <MoreIcon sx={{ color: 'success.main' }} />
                                </IconButton>
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Breakdown */}
        <Grid item xs={12} md={4}>
          <Grid container spacing={2}>
            {/* Monthly Breakdown */}
            <Grid item xs={12}>
              <Card elevation={0} className="professional-card">
                <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                  <Typography variant="h6" gutterBottom>
                    Monthly Breakdown
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  {!mounted || dataLoading ? (
                    <Box>
                      {[1, 2, 3, 4].map((item) => (
                        <Box key={item} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1 }}>
                          <Skeleton variant="text" width="60%" />
                          <Skeleton variant="text" width={60} />
                        </Box>
                      ))}
                    </Box>
                  ) : (
                    <Box>
                      {Object.entries(monthlyBreakdown).map(([month, amount]) => (
                        <Box key={month} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1 }}>
                          <Typography variant="body2">{month}</Typography>
                          <Typography fontWeight="medium">₹{(amount as number).toLocaleString()}</Typography>
                        </Box>
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Category Breakdown */}
            <Grid item xs={12}>
              <Card elevation={0} className="professional-card">
                <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                  <Typography variant="h6" gutterBottom>
                    Category Breakdown
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  {!mounted || dataLoading ? (
                    <Box>
                      {[1, 2, 3, 4].map((item) => (
                        <Box key={item} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1 }}>
                          <Skeleton variant="text" width="60%" />
                          <Skeleton variant="text" width={60} />
                        </Box>
                      ))}
                    </Box>
                  ) : (
                    <Box>
                      {Object.entries(categoryBreakdown).map(([category, amount]) => (
                        <Box key={category} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1 }}>
                          <Typography variant="body2">{category}</Typography>
                          <Typography fontWeight="medium">₹{(amount as number).toLocaleString()}</Typography>
                        </Box>
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      {/* Add/Edit Dialog */}
      <Dialog 
        open={dialogOpen} 
        onClose={resetForm} 
        maxWidth="sm" 
        fullWidth
        fullScreen={isMobile}
      >
        <DialogTitle>
          {editingIncome ? 'Edit Income' : 'Add New Income'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Amount"
              type="number"
              fullWidth
              size={isMobile ? "small" : "medium"}
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            />
            <TextField
              label="Category"
              select
              fullWidth
              size={isMobile ? "small" : "medium"}
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              {categories.map((category) => (
                <MenuItem key={category} value={category}>
                  {category}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Description"
              fullWidth
              size={isMobile ? "small" : "medium"}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <TextField
              label="Date"
              type="date"
              fullWidth
              size={isMobile ? "small" : "medium"}
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              InputLabelProps={{ shrink: true }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: { xs: 2, sm: 3 } }}>
          <Button onClick={resetForm} disabled={loading}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={20} /> : (editingIncome ? 'Update' : 'Add')} Income
          </Button>
        </DialogActions>
      </Dialog>

      {/* Actions Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem onClick={() => selectedIncome && handleEdit(selectedIncome)}>
          <EditIcon sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <MenuItem onClick={() => selectedIncome && handleDelete(selectedIncome)}>
          <DeleteIcon sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>
    </Box>
  );
}

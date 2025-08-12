import { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Box,
  Avatar,
  Typography,
  Divider,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  CircularProgress,
  ToggleButton,
  ToggleButtonGroup,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  AttachMoney as MoneyIcon,
  Today as TodayIcon,
  Receipt as ReceiptIcon,
  TrendingUp as IncomeIcon,
  TrendingDown as ExpenseIcon,
  FilterList as FilterIcon
} from '@mui/icons-material';
import { incomeApi } from '../services/incomeApi';
import { expenseApi } from '../services/expenseApi';
import type { Income } from '../services/incomeApi';
import type { Expense } from '../services/expenseApi';

export function Dashboard() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Filter states
  const [filterType, setFilterType] = useState<string>('all'); // 'all', 'income', 'expense'
  const [filterFromDate, setFilterFromDate] = useState<string>('');
  const [filterToDate, setFilterToDate] = useState<string>('');
  
  const [incomeForm, setIncomeForm] = useState({
    amount: '',
    category: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5) // HH:MM format
  });

  const [expenseForm, setExpenseForm] = useState({
    amount: '',
    category: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5) // HH:MM format
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [incomeResponse, expenseResponse] = await Promise.all([
        incomeApi.getAllIncomes(),
        expenseApi.getAllExpenses()
      ]);
      
      if (incomeResponse.success && incomeResponse.data) {
        setIncomes(incomeResponse.data);
      }
      
      if (expenseResponse.success && expenseResponse.data) {
        setExpenses(expenseResponse.data);
      }
    } catch (err) {
      setError("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleIncomeSubmit = async () => {
    if (!incomeForm.amount || !incomeForm.category || !incomeForm.description) {
      setError("Please fill in all income fields");
      return;
    }

    try {
      setLoading(true);
      // Combine date and time into a single datetime string
      const dateTimeString = `${incomeForm.date}T${incomeForm.time}:00.000Z`;
      
      const response = await incomeApi.createIncome({
        amount: parseFloat(incomeForm.amount),
        category: incomeForm.category,
        description: incomeForm.description,
        date: dateTimeString,
      });

      if (response.success) {
        setIncomeForm({
          amount: '',
          category: '',
          description: '',
          date: new Date().toISOString().split('T')[0],
          time: new Date().toTimeString().slice(0, 5)
        });
        await loadData();
      } else {
        setError(response.message || "Failed to add income");
      }
    } catch (err) {
      setError("Failed to add income");
    } finally {
      setLoading(false);
    }
  };

  const handleExpenseSubmit = async () => {
    if (!expenseForm.amount || !expenseForm.category || !expenseForm.description) {
      setError("Please fill in all expense fields");
      return;
    }

    try {
      setLoading(true);
      // Combine date and time into a single datetime string
      const dateTimeString = `${expenseForm.date}T${expenseForm.time}:00.000Z`;
      
      const response = await expenseApi.createExpense({
        amount: parseFloat(expenseForm.amount),
        category: expenseForm.category,
        description: expenseForm.description,
        date: dateTimeString,
      });

      if (response.success) {
        setExpenseForm({
          amount: '',
          category: '',
          description: '',
          date: new Date().toISOString().split('T')[0],
          time: new Date().toTimeString().slice(0, 5)
        });
        await loadData();
      } else {
        setError(response.message || "Failed to add expense");
      }
    } catch (err) {
      setError("Failed to add expense");
    } finally {
      setLoading(false);
    }
  };

  const handleIncomeChange = (field: string) => (event: any) => {
    setIncomeForm({
      ...incomeForm,
      [field]: event.target.value
    });
  };

  const handleExpenseChange = (field: string) => (event: any) => {
    setExpenseForm({
      ...expenseForm,
      [field]: event.target.value
    });
  };

  // Calculate totals
  const totalIncome = incomes.reduce((sum, income) => sum + Number(income.amount), 0);
  const totalExpenses = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const balance = totalIncome - totalExpenses;

  // Combine and sort transactions
  type Transaction = (Income | Expense) & { type: 'income' | 'expense' };
  
  const allTransactions: Transaction[] = [
    ...incomes.map(income => ({ ...income, type: 'income' as const })),
    ...expenses.map(expense => ({ ...expense, type: 'expense' as const }))
  ].sort((a, b) => {
    // Sort by createdAt timestamp (newest first) - this includes both date and time
    const createdAtA = new Date(a.createdAt || a.date).getTime();
    const createdAtB = new Date(b.createdAt || b.date).getTime();
    return createdAtB - createdAtA;
  });

  // Filter transactions
  const filterTransactionsByDate = (transactions: Transaction[]) => {
    return transactions.filter(transaction => {
      // Use createdAt for filtering if available, fallback to date
      const transactionDate = new Date(transaction.createdAt || transaction.date);
      
      // Apply from date filter
      if (filterFromDate) {
        const fromDate = new Date(filterFromDate);
        if (transactionDate < fromDate) return false;
      }
      
      // Apply to date filter
      if (filterToDate) {
        const toDate = new Date(filterToDate);
        // Set to end of day for to date
        toDate.setHours(23, 59, 59, 999);
        if (transactionDate > toDate) return false;
      }
      
      return true;
    });
  };

  const filteredTransactions = allTransactions
    .filter(transaction => {
      // Filter by type
      if (filterType !== 'all' && transaction.type !== filterType) return false;
      
      return true;
    })
    .filter(transaction => filterTransactionsByDate([transaction]).length > 0);

  // Get recent transactions (last 10)
  const recentTransactions = filteredTransactions.slice(0, 10);

  return (
    <Box>
      {/* Error Alert */}
      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Stats Cards */}
      <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: 3 }}>
        <Grid item xs={6} sm={6} md={3}>
          <Card 
            elevation={0} 
            className="professional-card"
            sx={{ 
              height: '100%',
              background: 'linear-gradient(135deg, #4caf50 0%, #45a049 100%)',
              color: 'white'
            }}
          >
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', flexDirection: { xs: 'column', sm: 'row' } }}>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', mr: { xs: 0, sm: 2 }, mb: { xs: 1, sm: 0 } }}>
                  <IncomeIcon />
                </Avatar>
                <Box sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
                  <Typography variant="body2" sx={{ opacity: 0.9, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    Total Income
                  </Typography>
                  <Typography variant={isMobile ? "h6" : "h5"} fontWeight="bold">
                    ₹{totalIncome.toLocaleString()}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={6} sm={6} md={3}>
          <Card 
            elevation={0} 
            className="professional-card"
            sx={{ 
              height: '100%',
              background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
              color: 'white'
            }}
          >
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', flexDirection: { xs: 'column', sm: 'row' } }}>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', mr: { xs: 0, sm: 2 }, mb: { xs: 1, sm: 0 } }}>
                  <MoneyIcon />
                </Avatar>
                <Box sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
                  <Typography variant="body2" sx={{ opacity: 0.9, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    Total Expenses
                  </Typography>
                  <Typography variant={isMobile ? "h6" : "h5"} fontWeight="bold">
                    ₹{totalExpenses.toLocaleString()}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={6} sm={6} md={3}>
          <Card 
            elevation={0} 
            className="professional-card"
            sx={{ 
              height: '100%',
              background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
              color: 'white'
            }}
          >
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', flexDirection: { xs: 'column', sm: 'row' } }}>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', mr: { xs: 0, sm: 2 }, mb: { xs: 1, sm: 0 } }}>
                  <TodayIcon />
                </Avatar>
                <Box sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
                  <Typography variant="body2" sx={{ opacity: 0.9, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    Net Balance
                  </Typography>
                  <Typography 
                    variant={isMobile ? "h6" : "h5"} 
                    fontWeight="bold"
                    color={balance >= 0 ? 'inherit' : 'error.light'}
                  >
                    ₹{balance.toLocaleString()}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={6} sm={6} md={3}>
          <Card 
            elevation={0} 
            className="professional-card"
            sx={{ 
              height: '100%',
              background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
              color: 'white'
            }}
          >
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', flexDirection: { xs: 'column', sm: 'row' } }}>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', mr: { xs: 0, sm: 2 }, mb: { xs: 1, sm: 0 } }}>
                  <ReceiptIcon />
                </Avatar>
                <Box sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
                  <Typography variant="body2" sx={{ opacity: 0.9, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    Transactions
                  </Typography>
                  <Typography variant={isMobile ? "h6" : "h5"} fontWeight="bold">
                    {filteredTransactions.length}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Income and Expense Forms */}
      <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: 3 }}>
        {/* Income Form */}
        <Grid item xs={12} lg={6}>
          <Card elevation={0} className="professional-card">
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'success.main', mr: 2, width: 32, height: 32 }}>
                  <IncomeIcon fontSize="small" />
                </Avatar>
                <Typography variant="h6">Add Income</Typography>
              </Box>
              <Divider sx={{ mb: 3 }} />
              <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  label="Amount"
                  type="number"
                  placeholder="0.00"
                  value={incomeForm.amount}
                  onChange={handleIncomeChange('amount')}
                  size="small"
                  fullWidth
                />
                
                <FormControl fullWidth size="small">
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={incomeForm.category}
                    onChange={handleIncomeChange('category')}
                    label="Category"
                  >
                    <MenuItem value="Salary">Salary</MenuItem>
                    <MenuItem value="Freelance">Freelance</MenuItem>
                    <MenuItem value="Business">Business</MenuItem>
                    <MenuItem value="Investment">Investment</MenuItem>
                    <MenuItem value="Rental">Rental</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </Select>
              </FormControl>
              
              <TextField
                label="Description"
                placeholder="Enter description..."
                value={incomeForm.description}
                onChange={handleIncomeChange('description')}
                size="small"
                fullWidth
              />
              
              <TextField
                label="Date"
                type="date"
                value={incomeForm.date}
                onChange={handleIncomeChange('date')}
                size="small"
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
              
              <TextField
                label="Time"
                type="time"
                value={incomeForm.time}
                onChange={handleIncomeChange('time')}
                size="small"
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
              
              <Button 
                variant="contained" 
                color="success" 
                fullWidth 
                onClick={handleIncomeSubmit} 
                disabled={loading}
                sx={{ mt: 1 }}
              >
                {loading ? <CircularProgress size={20} color="inherit" /> : 'Add Income'}
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Expense Form */}
      <Grid item xs={12} lg={6}>
        <Card elevation={0} className="professional-card">
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Avatar sx={{ bgcolor: 'error.main', mr: 2, width: 32, height: 32 }}>
                <ExpenseIcon fontSize="small" />
              </Avatar>
              <Typography variant="h6">Add Expense</Typography>
            </Box>
            <Divider sx={{ mb: 3 }} />
            <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                label="Amount"
                type="number"
                placeholder="0.00"
                value={expenseForm.amount}
                onChange={handleExpenseChange('amount')}
                size="small"
                fullWidth
              />
              
              <FormControl fullWidth size="small">
                <InputLabel>Category</InputLabel>
                <Select
                  value={expenseForm.category}
                  onChange={handleExpenseChange('category')}
                  label="Category"
                >
                  <MenuItem value="Food & Dining">Food & Dining</MenuItem>
                  <MenuItem value="Transportation">Transportation</MenuItem>
                  <MenuItem value="Shopping">Shopping</MenuItem>
                  <MenuItem value="Entertainment">Entertainment</MenuItem>
                  <MenuItem value="Bills">Bills</MenuItem>
                  <MenuItem value="Healthcare">Healthcare</MenuItem>
                  <MenuItem value="Education">Education</MenuItem>
                  <MenuItem value="Travel">Travel</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </Select>
              </FormControl>
              
              <TextField
                label="Description"
                placeholder="Enter description..."
                value={expenseForm.description}
                onChange={handleExpenseChange('description')}
                size="small"
                fullWidth
              />
              
              <TextField
                label="Date"
                type="date"
                value={expenseForm.date}
                onChange={handleExpenseChange('date')}
                size="small"
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
              
              <TextField
                label="Time"
                type="time"
                value={expenseForm.time}
                onChange={handleExpenseChange('time')}
                size="small"
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
              
              <Button 
                variant="contained" 
                color="error" 
                fullWidth 
                onClick={handleExpenseSubmit} 
                disabled={loading}
                sx={{ mt: 1 }}
              >
                {loading ? <CircularProgress size={20} color="inherit" /> : 'Add Expense'}
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Grid>
      </Grid>

      {/* Transactions with Filters */}
      <Grid container spacing={{ xs: 2, md: 3 }}>
        <Grid item xs={12}>
          <Card elevation={0} className="professional-card">
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              {/* Header */}
              <Typography variant="h6" sx={{ mb: 3, display: 'flex', alignItems: 'center' }}>
                <ReceiptIcon sx={{ mr: 1 }} />
                Transactions ({filteredTransactions.length})
              </Typography>
              
              {/* Filter Section */}
              <Box sx={{ mb: 3, p: 2, bgcolor: 'grey.50', borderRadius: 2, border: '1px solid', borderColor: 'grey.200' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <FilterIcon sx={{ mr: 1, fontSize: 20 }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    Filter & Actions
                  </Typography>
                </Box>
                
                <Grid container spacing={2} sx={{ alignItems: 'center' }}>
                  <Grid item xs={12} sm={6} md={3}>
                    <ToggleButtonGroup
                      value={filterType}
                      exclusive
                      onChange={(_, newFilter) => newFilter && setFilterType(newFilter)}
                      size="small"
                      fullWidth
                    >
                      <ToggleButton value="all">All</ToggleButton>
                      <ToggleButton value="income">Income</ToggleButton>
                      <ToggleButton value="expense">Expense</ToggleButton>
                    </ToggleButtonGroup>
                  </Grid>
                  
                  <Grid item xs={6} sm={3} md={2}>
                    <TextField
                      label="From Date"
                      type="date"
                      size="small"
                      fullWidth
                      value={filterFromDate}
                      onChange={(e) => setFilterFromDate(e.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  
                  <Grid item xs={6} sm={3} md={2}>
                    <TextField
                      label="To Date"
                      type="date"
                      size="small"
                      fullWidth
                      value={filterToDate}
                      onChange={(e) => setFilterToDate(e.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={12} md={5}>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                      <Button 
                        variant="outlined" 
                        size="small"
                        onClick={() => {
                          setFilterType('all');
                          setFilterFromDate('');
                          setFilterToDate('');
                        }}
                      >
                        Clear
                      </Button>
                      <Button 
                        variant="contained" 
                        size="small"
                        onClick={loadData}
                        disabled={loading}
                        startIcon={loading ? <CircularProgress size={16} /> : <ReceiptIcon />}
                      >
                        Refresh
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
              </Box>
              
              <Divider sx={{ mb: 3 }} />
              
              {recentTransactions.length === 0 ? (
                <Box sx={{ 
                  textAlign: 'center', 
                  py: 6,
                  px: 3,
                  background: 'linear-gradient(135deg, rgba(33, 150, 243, 0.05) 0%, rgba(33, 150, 243, 0.02) 100%)',
                  borderRadius: 2,
                  border: '1px dashed rgba(33, 150, 243, 0.2)'
                }}>
                  <Avatar sx={{ 
                    width: 64, 
                    height: 64, 
                    mx: 'auto', 
                    mb: 2,
                    bgcolor: 'rgba(33, 150, 243, 0.1)',
                    color: 'primary.main'
                  }}>
                    <ReceiptIcon sx={{ fontSize: 32 }} />
                  </Avatar>
                  <Typography variant="h6" color="text.primary" sx={{ mb: 1, fontWeight: 600 }}>
                    No transactions found
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Start by adding your first income or expense transaction
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Chip 
                      label="Add Income" 
                      size="small" 
                      color="success" 
                      variant="outlined"
                      sx={{ fontWeight: 500 }}
                    />
                    <Chip 
                      label="Add Expense" 
                      size="small" 
                      color="error" 
                      variant="outlined"
                      sx={{ fontWeight: 500 }}
                    />
                  </Box>
                </Box>
              ) : (
                <Box sx={{ 
                  maxHeight: { xs: 400, sm: 500 }, 
                  overflow: 'auto',
                  scrollbarWidth: 'none', // Firefox
                  '&::-webkit-scrollbar': { // Webkit browsers
                    display: 'none'
                  }
                }}>
                  {recentTransactions.map((transaction) => (
                    <Card 
                      key={`${transaction.type}-${transaction.id}`}
                      variant="outlined"
                      className="transaction-card"
                      sx={{ 
                        mb: 2,
                        borderRadius: 2,
                        border: `1px solid ${transaction.type === 'income' ? 'rgba(76, 175, 80, 0.2)' : 'rgba(244, 67, 54, 0.2)'}`,
                        backgroundColor: transaction.type === 'income' ? 'rgba(76, 175, 80, 0.02)' : 'rgba(244, 67, 54, 0.02)',
                        transition: 'all 0.2s ease-in-out',
                        '&:hover': {
                          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                          transform: 'translateY(-2px)',
                          borderColor: transaction.type === 'income' ? 'success.main' : 'error.main',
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
                              bgcolor: transaction.type === 'income' ? 'success.main' : 'error.main',
                              width: { xs: 40, sm: 48 },
                              height: { xs: 40, sm: 48 },
                              boxShadow: `0 4px 8px ${transaction.type === 'income' ? 'rgba(76, 175, 80, 0.3)' : 'rgba(244, 67, 54, 0.3)'}`,
                            }}
                          >
                            {transaction.type === 'income' ? <IncomeIcon /> : <ExpenseIcon />}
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
                                {transaction.description}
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
                                    color: transaction.type === 'income' ? 'success.main' : 'error.main',
                                    fontSize: { xs: '1.2rem', sm: '1.4rem' },
                                    lineHeight: 1.2
                                  }}
                                >
                                  {transaction.type === 'income' ? '+' : '-'}₹{Number(transaction.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </Typography>
                              </Box>
                            </Box>
                            
                            {/* Bottom Row - Category, Date and Time */}
                            <Box sx={{ 
                              display: 'flex', 
                              justifyContent: 'space-between', 
                              alignItems: 'center',
                              flexWrap: { xs: 'wrap', sm: 'nowrap' },
                              gap: { xs: 1, sm: 2 }
                            }}>
                              <Chip 
                                label={transaction.category} 
                                size="small" 
                                className="transaction-chip"
                                sx={{
                                  bgcolor: transaction.type === 'income' ? 'success.main' : 'error.main',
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
                                flexDirection: 'column', 
                                alignItems: { xs: 'flex-start', sm: 'flex-end' },
                                gap: 0.5
                              }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  <TodayIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                                  <Typography component="span" variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                                    {new Date(transaction.date).toLocaleDateString('en-IN', { 
                                      day: '2-digit', 
                                      month: 'short', 
                                      year: 'numeric' 
                                    })}
                                  </Typography>
                                </Box>
                                <Typography component="span" variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                                  {new Date(transaction.createdAt || transaction.date).toLocaleTimeString('en-IN', { 
                                    hour: '2-digit', 
                                    minute: '2-digit',
                                    hour12: true 
                                  })}
                                </Typography>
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
      </Grid>
    </Box>
  );
}


import { useState, useEffect } from "react";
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
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  useTheme,
  useMediaQuery,
  Skeleton,
  Collapse,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
} from "@mui/material";
import {
  AccountBalance as DebtIcon,
  Person as PersonIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  PersonAdd as PersonAddIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  TrendingUp as BorrowedIcon,
  TrendingDown as ReturnedIcon,
  History as HistoryIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import { debtApi } from "../services/debtApi";
import type { DebtRecord as ApiDebtRecord } from "../types/debt";

// Use API types instead of local interfaces
type DebtRecord = ApiDebtRecord;

export function Debt() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [addPersonDialog, setAddPersonDialog] = useState(false);
  const [newPersonName, setNewPersonName] = useState("");
  const [transactionDialog, setTransactionDialog] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<number | null>(null);
  const [transactionForm, setTransactionForm] = useState({
    amount: "",
    description: "",
    date: "",
    type: "borrowed" as "borrowed" | "returned",
  });
  const [loading, setLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(true); // For backend data fetching
  const [error, setError] = useState<string | null>(null);
  const [debts, setDebts] = useState<DebtRecord[]>([]);
  const [mounted, setMounted] = useState(false);
  const [expandedCards, setExpandedCards] = useState<Set<number>>(new Set());

  useEffect(() => {
    setMounted(true);
    loadDebtRecords();
  }, []);

  const loadDebtRecords = async () => {
    try {
      setDataLoading(true);
      const response = await debtApi.getAllDebtRecords();
      if (response.success && response.data) {
        setDebts(response.data);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError("Failed to load debt records");
    } finally {
      setLoading(false);
      setDataLoading(false);
    }
  };

  const handleAddPerson = async () => {
    if (newPersonName.trim()) {
      try {
        setLoading(true);
        setDataLoading(true);
        const response = await debtApi.createDebtRecord({
          personName: newPersonName.trim(),
        });

        if (response.success) {
          setNewPersonName("");
          setAddPersonDialog(false);
          await loadDebtRecords();
        } else {
          setError(response.message || "Failed to add person");
        }
      } catch (err) {
        setError("Failed to add person");
      } finally {
        setLoading(false);
        setDataLoading(false);
      }
    }
  };

  const handleAddTransaction = async () => {
    if (selectedPerson && transactionForm.amount && transactionForm.description) {
      try {
        setLoading(true);
        setDataLoading(true);
        const response = await debtApi.createDebtTransaction({
          debtRecordId: selectedPerson,
          amount: parseFloat(transactionForm.amount),
          description: transactionForm.description,
          type: transactionForm.type,
          date: transactionForm.date || new Date().toISOString().split("T")[0],
        });

        if (response.success) {
          setTransactionForm({
            amount: "",
            description: "",
            date: "",
            type: "borrowed",
          });
          setTransactionDialog(false);
          await loadDebtRecords();
        } else {
          setError(response.message || "Failed to add transaction");
        }
      } catch (err) {
        setError("Failed to add transaction");
      } finally {
        setLoading(false);
        setDataLoading(false);
      }
    }
  };

  const openTransactionDialog = (personId: number, type: "borrowed" | "returned") => {
    setSelectedPerson(personId);
    setTransactionForm({
      ...transactionForm,
      type,
      date: new Date().toISOString().split("T")[0],
    });
    setTransactionDialog(true);
  };

  const totalOutstandingDebt = debts.reduce(
    (sum, debt) => sum + Number(debt.remaining),
    0
  );

  const toggleCardExpansion = (debtId: number) => {
    const newExpanded = new Set(expandedCards);
    if (newExpanded.has(debtId)) {
      newExpanded.delete(debtId);
    } else {
      newExpanded.add(debtId);
    }
    setExpandedCards(newExpanded);
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }),
      time: date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      })
    };
  };

  const getTransactionIcon = (type: 'borrowed' | 'returned') => {
    return type === 'borrowed' ? <BorrowedIcon /> : <ReturnedIcon />;
  };

  const getTransactionColor = (type: 'borrowed' | 'returned') => {
    return type === 'borrowed' ? 'error' : 'success';
  };

  const handleDeletePerson = async (debtId: number, personName: string) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${personName} and all their transactions? This action cannot be undone.`
    );
    
    if (!confirmDelete) return;

    try {
      setLoading(true);
      const response = await debtApi.deleteDebtRecord(debtId);
      
      if (response.success) {
        // Remove the debt record from local state
        setDebts(prevDebts => prevDebts.filter(debt => debt.id !== debtId));
        // Remove from expanded cards if it was expanded
        const newExpanded = new Set(expandedCards);
        newExpanded.delete(debtId);
        setExpandedCards(newExpanded);
      } else {
        setError(response.message || 'Failed to delete person');
      }
    } catch (err) {
      setError('Failed to delete person');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="page-container">
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        {!mounted || dataLoading ? (
          <Skeleton variant="text" width={250} height={48} />
        ) : (
          <Typography variant={isMobile ? "h5" : "h4"} fontWeight="bold">
            Debt Management
          </Typography>
        )}
        {!mounted || dataLoading ? (
          <Skeleton variant="rectangular" width={120} height={36} />
        ) : (
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={() => setAddPersonDialog(true)}
            disabled={loading}
            size={isMobile ? "small" : "medium"}
          >
            Add Person
          </Button>
        )}
      </Box>

      <Card elevation={0} className="professional-card" sx={{ mb: 3 }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
            {!mounted || dataLoading ? (
              <>
                <Skeleton variant="circular" width={56} height={56} sx={{ mr: 2 }} />
                <Box sx={{ textAlign: "center" }}>
                  <Skeleton variant="text" width={150} height={24} />
                  <Skeleton variant="text" width={200} height={48} />
                </Box>
              </>
            ) : (
              <>
                <Avatar sx={{ bgcolor: "warning.main", mr: 2, width: 56, height: 56 }}>
                  <DebtIcon />
                </Avatar>
                <Box sx={{ textAlign: "center" }}>
                  <Typography variant="body1" color="text.secondary">
                    Total Outstanding Debt
                  </Typography>
                  <Typography variant={isMobile ? "h4" : "h3"} fontWeight="bold" color="warning.main">
                    ₹{totalOutstandingDebt.toLocaleString()}
                  </Typography>
                </Box>
              </>
            )}
          </Box>
        </CardContent>
      </Card>

      <Grid container spacing={{ xs: 2, md: 3 }}>
        {!mounted || dataLoading ? (
          [1, 2, 3].map((item) => (
            <Grid item xs={12} sm={6} lg={4} key={item}>
              <Card elevation={0} className="professional-card" sx={{ height: 'fit-content' }}>
                <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                  {/* Header skeleton */}
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                      <Skeleton variant="circular" width={40} height={40} sx={{ mr: 2 }} />
                      <Box>
                        <Skeleton variant="text" width={100} height={20} />
                        <Skeleton variant="text" width={80} height={14} />
                      </Box>
                    </Box>
                    <Skeleton variant="circular" width={32} height={32} />
                  </Box>
                  
                  {/* Remaining amount skeleton */}
                  <Skeleton variant="rectangular" height={60} sx={{ mb: 2, borderRadius: 1 }} />
                  
                  {/* Summary skeleton */}
                  <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
                    <Skeleton variant="rectangular" height={50} sx={{ flex: 1, borderRadius: 1 }} />
                    <Skeleton variant="rectangular" height={50} sx={{ flex: 1, borderRadius: 1 }} />
                  </Box>
                  
                  {/* Buttons skeleton */}
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Skeleton variant="rectangular" width="50%" height={32} />
                    <Skeleton variant="rectangular" width="50%" height={32} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))
        ) : debts.length === 0 ? (
          <Grid item xs={12}>
            <Paper sx={{ p: 4, textAlign: "center" }}>
              <PersonIcon sx={{ fontSize: 48, color: "text.secondary", mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No debt records yet
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Add people to track borrowing and lending
              </Typography>
              <Button
                variant="contained"
                startIcon={<PersonAddIcon />}
                onClick={() => setAddPersonDialog(true)}
              >
                Add Person
              </Button>
            </Paper>
          </Grid>
        ) : (
          debts.map((debt) => (
            <Grid item xs={12} sm={6} lg={4} key={debt.id}>
              <Card elevation={0} className="professional-card" sx={{ height: 'fit-content' }}>
                <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                  {/* Header with person info and expand button */}
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                      <Avatar sx={{ bgcolor: "primary.main", mr: 2, width: 40, height: 40 }}>
                        <PersonIcon />
                      </Avatar>
                      <Box>
                        <Typography variant="h6" fontWeight="bold" sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                          {debt.personName}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                          {debt.transactions.length} transaction{debt.transactions.length !== 1 ? 's' : ''}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <IconButton 
                        onClick={() => handleDeletePerson(debt.id, debt.personName)}
                        size="small"
                        sx={{ 
                          color: 'error.main', 
                          '&:hover': { 
                            bgcolor: 'error.50',
                            color: 'error.dark'
                          }
                        }}
                        title={`Delete ${debt.personName}`}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                      <IconButton 
                        onClick={() => toggleCardExpansion(debt.id)}
                        size="small"
                        sx={{ ml: 0.5 }}
                      >
                        {expandedCards.has(debt.id) ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                      </IconButton>
                    </Box>
                  </Box>

                  {/* Remaining amount - prominent display */}
                  <Box sx={{ textAlign: "center", mb: 2, p: 1.5, bgcolor: debt.remaining > 0 ? "error.50" : debt.remaining < 0 ? "success.50" : "grey.50", borderRadius: 1 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                      {debt.remaining > 0 ? "Amount Owed" : debt.remaining < 0 ? "They Owe You" : "Settled"}
                    </Typography>
                    <Typography variant="h5" fontWeight="bold" 
                      color={debt.remaining > 0 ? "error.main" : debt.remaining < 0 ? "success.main" : "text.primary"}>
                      ₹{Math.abs(Number(debt.remaining)).toLocaleString()}
                    </Typography>
                  </Box>

                  {/* Summary stats */}
                  <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
                    <Box sx={{ flex: 1, textAlign: "center", p: 1, bgcolor: "error.50", borderRadius: 1 }}>
                      <Typography variant="body2" color="error.main" fontWeight="medium" sx={{ fontSize: '0.7rem' }}>
                        Borrowed
                      </Typography>
                      <Typography variant="body1" color="error.main" fontWeight="bold" sx={{ fontSize: '0.9rem' }}>
                        ₹{Number(debt.totalBorrowed).toLocaleString()}
                      </Typography>
                    </Box>
                    <Box sx={{ flex: 1, textAlign: "center", p: 1, bgcolor: "success.50", borderRadius: 1 }}>
                      <Typography variant="body2" color="success.main" fontWeight="medium" sx={{ fontSize: '0.7rem' }}>
                        Returned
                      </Typography>
                      <Typography variant="body1" color="success.main" fontWeight="bold" sx={{ fontSize: '0.9rem' }}>
                        ₹{Number(debt.totalReturned).toLocaleString()}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Action buttons */}
                  <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<AddIcon />}
                      onClick={() => openTransactionDialog(debt.id, "borrowed")}
                      disabled={loading}
                      fullWidth
                      color="error"
                      sx={{ fontSize: '0.75rem' }}
                    >
                      Borrowed
                    </Button>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<RemoveIcon />}
                      onClick={() => openTransactionDialog(debt.id, "returned")}
                      disabled={loading}
                      fullWidth
                      color="success"
                      sx={{ fontSize: '0.75rem' }}
                    >
                      Returned
                    </Button>
                  </Box>

                  {/* Transaction History */}
                  <Collapse in={expandedCards.has(debt.id)}>
                    <Divider sx={{ mb: 2 }} />
                    <Box sx={{ 
                      display: "flex", 
                      alignItems: "center", 
                      justifyContent: "space-between",
                      mb: 2 
                    }}>
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        <HistoryIcon sx={{ mr: 1, color: "text.secondary", fontSize: '1rem' }} />
                        <Typography variant="body1" fontWeight="bold" sx={{ fontSize: '0.9rem' }}>
                          Transaction History
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.6rem' }}>
                        Newest first
                      </Typography>
                    </Box>
                    
                    {debt.transactions.length === 0 ? (
                      <Paper sx={{ p: 2, textAlign: "center", bgcolor: "grey.50" }}>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                          No transactions yet
                        </Typography>
                      </Paper>
                    ) : (
                      <List dense sx={{ 
                        bgcolor: "grey.50", 
                        borderRadius: 1, 
                        maxHeight: 250, 
                        overflow: "auto",
                        scrollbarWidth: 'none', // Firefox
                        '&::-webkit-scrollbar': { // Webkit browsers
                          display: 'none'
                        }
                      }}>
                        {debt.transactions
                          .sort((a, b) => {
                            // Sort by createdAt timestamp for accurate chronological order
                            const dateA = new Date(a.createdAt || a.date).getTime();
                            const dateB = new Date(b.createdAt || b.date).getTime();
                            return dateB - dateA; // Newest first
                          })
                          .map((transaction, index) => (
                          <ListItem key={transaction.id} 
                            sx={{ 
                              borderBottom: index < debt.transactions.length - 1 ? 1 : 0, 
                              borderColor: "grey.200",
                              py: 1 
                            }}>
                            <ListItemIcon sx={{ minWidth: 32 }}>
                              <Avatar sx={{ 
                                width: 24, 
                                height: 24, 
                                bgcolor: `${getTransactionColor(transaction.type)}.main` 
                              }}>
                                {getTransactionIcon(transaction.type)}
                              </Avatar>
                            </ListItemIcon>
                            <ListItemText 
                              primary={
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: 'wrap' }}>
                                  <Typography component="span" variant="body2" fontWeight="medium" sx={{ fontSize: '0.8rem', flex: 1, minWidth: 0 }}>
                                    {transaction.description}
                                  </Typography>
                                  <Chip 
                                    label={transaction.type} 
                                    size="small"
                                    color={getTransactionColor(transaction.type)}
                                    variant="outlined"
                                    sx={{ fontSize: '0.6rem', height: '20px' }}
                                  />
                                </Box>
                              }
                              secondary={
                                `${formatDateTime(transaction.createdAt || transaction.date).date} • ${formatDateTime(transaction.createdAt || transaction.date).time} • ₹${Number(transaction.amount).toLocaleString()}`
                              }
                            />
                          </ListItem>
                        ))}
                      </List>
                    )}
                  </Collapse>
                </CardContent>
              </Card>
            </Grid>
          ))
        )}
      </Grid>

      <Dialog 
        open={addPersonDialog} 
        onClose={() => setAddPersonDialog(false)}
        maxWidth="sm"
        fullWidth
        fullScreen={isMobile}
      >
        <DialogTitle>Add New Person</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Person Name"
            fullWidth
            size={isMobile ? "small" : "medium"}
            value={newPersonName}
            onChange={(e) => setNewPersonName(e.target.value)}
            variant="outlined"
          />
        </DialogContent>
        <DialogActions sx={{ p: { xs: 2, sm: 3 } }}>
          <Button onClick={() => setAddPersonDialog(false)} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleAddPerson} variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={20} /> : "Add Person"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog 
        open={transactionDialog} 
        onClose={() => setTransactionDialog(false)}
        maxWidth="sm"
        fullWidth
        fullScreen={isMobile}
      >
        <DialogTitle>
          Add {transactionForm.type === "borrowed" ? "Borrowed" : "Returned"} Transaction
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <TextField
              label="Amount"
              type="number"
              fullWidth
              size={isMobile ? "small" : "medium"}
              value={transactionForm.amount}
              onChange={(e) =>
                setTransactionForm({ ...transactionForm, amount: e.target.value })
              }
            />
            <TextField
              label="Description"
              fullWidth
              size={isMobile ? "small" : "medium"}
              value={transactionForm.description}
              onChange={(e) =>
                setTransactionForm({ ...transactionForm, description: e.target.value })
              }
            />
            <TextField
              label="Date"
              type="date"
              fullWidth
              size={isMobile ? "small" : "medium"}
              value={transactionForm.date}
              onChange={(e) =>
                setTransactionForm({ ...transactionForm, date: e.target.value })
              }
              InputLabelProps={{ shrink: true }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: { xs: 2, sm: 3 } }}>
          <Button onClick={() => setTransactionDialog(false)} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleAddTransaction} variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={20} /> : "Add Transaction"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
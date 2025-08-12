import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tabs,
  Tab,
  Card,
  CardContent,
  Checkbox,
  Divider,
  FormControlLabel,
} from '@mui/material';
import {
  Add as AddIcon,
  Group as GroupIcon,
  Payment as PaymentIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import type { ChitFund, ChitFundMember, ChitFundMonthlySession } from '../types';
import { chitFundApi, chitFundMemberApi, chitFundMonthlySessionApi } from '../services/api';

export const ChitFundDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [chitFund, setChitFund] = useState<ChitFund | null>(null);
  const [members, setMembers] = useState<ChitFundMember[]>([]);
  const [monthlySessions, setMonthlySessions] = useState<ChitFundMonthlySession[]>([]);
  const [pendingSession, setPendingSession] = useState<ChitFundMonthlySession | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  
  // Dialog states
  const [openMemberDialog, setOpenMemberDialog] = useState(false);
  const [openEditMemberDialog, setOpenEditMemberDialog] = useState(false);
  const [openMonthlyTransactionDialog, setOpenMonthlyTransactionDialog] = useState(false);
  const [openPaymentTrackingDialog, setOpenPaymentTrackingDialog] = useState(false);
  const [openCalculationDialog, setOpenCalculationDialog] = useState(false);
  const [selectedMonthData, setSelectedMonthData] = useState<any>(null);
  
  // Form states
  const [memberForm, setMemberForm] = useState({
    name: '',
    phoneNumber: '',
    joinDate: new Date().toISOString().split('T')[0],
  });

  const [editingMember, setEditingMember] = useState<ChitFundMember | null>(null);
  
  const [monthlyTransactionForm, setMonthlyTransactionForm] = useState({
    month: '',
    transactionDate: new Date().toISOString().split('T')[0],
    totalCollected: '',
    bidAmount: '',
    bidWinner: '',
    memberPayments: [] as { memberId: number; paid: boolean; amount: number }[],
  });



  // Helper function to get chit fund members
  const getChitFundMembers = (chitFundId: number) => {
    return members.filter(member => member.chitFundId === chitFundId);
  };

  // Helper function to calculate values for a specific monthly session (for historical data)
  const calculateValuesForSession = (session: ChitFundMonthlySession) => {
    if (!chitFund) return null;

    try {
      const members = getChitFundMembers(chitFund.id);
      const totalAmount = chitFund.totalAmount;
      const monthlyAmount = totalAmount / members.length;
      const commissionPercentage = chitFund.commissionPercentage || 2;
      
      // Use the actual bid amount from the session
      const currentBidAmount = session.bidAmount;
      
      // Commission is calculated on total amount, not bid amount
      const commissionAmount = (totalAmount * commissionPercentage) / 100;
      
      // Bonus is bid amount minus commission, distributed among all members
      const bonusAmount = currentBidAmount - commissionAmount;
      const bonusPerMember = bonusAmount / members.length;
      
      // Each member pays monthly amount minus their bonus share
      const eachMemberPays = monthlyAmount - bonusPerMember;
      
      // Winner receives = Total - Bid - Final payment per member
      const winnerGetsAmount = totalAmount - currentBidAmount - eachMemberPays;
      
      // Winner's net amount is same as winnerGetsAmount (already calculated correctly)
      const winnerNetAmount = winnerGetsAmount;

      return {
        members,
        totalAmount,
        monthlyAmount,
        commissionPercentage,
        currentBidAmount,
        commissionAmount,
        bonusAmount,
        bonusPerMember,
        eachMemberPays,
        winnerGetsAmount,
        winnerNetAmount,
      };
    } catch (error) {
      console.error('Error calculating values for session:', error);
      return null;
    }
  };

  // Computed values - calculate everything once and reuse (for form when creating new transaction)
  const computedValues = useMemo(() => {
    if (!chitFund) return null;

    try {
      const members = getChitFundMembers(chitFund.id);
      const totalAmount = chitFund.totalAmount;
      const monthlyAmount = totalAmount / members.length;
      const commissionPercentage = chitFund.commissionPercentage || 2; // Default to 2%
      
      // Current bid amount from the form or default to 10% of total amount
      const currentBidAmount = monthlyTransactionForm.bidAmount ? 
        parseFloat(monthlyTransactionForm.bidAmount) : 
        totalAmount * 0.1;
      
      // Commission is calculated on total amount, not bid amount
      const commissionAmount = (totalAmount * commissionPercentage) / 100;
      
      // Bonus is bid amount minus commission, distributed among all members
      const bonusAmount = currentBidAmount - commissionAmount;
      const bonusPerMember = bonusAmount / members.length;
      
      // Each member pays monthly amount minus their bonus share
      const eachMemberPays = monthlyAmount - bonusPerMember;
      
      // Winner receives = Total - Bid - Final payment per member
      const winnerGetsAmount = totalAmount - currentBidAmount - eachMemberPays;
      
      // Winner's net amount is same as winnerGetsAmount (already calculated correctly)
      const winnerNetAmount = winnerGetsAmount;

      return {
        members,
        totalAmount,
        monthlyAmount,
        commissionPercentage,
        currentBidAmount,
        commissionAmount,
        bonusAmount,
        bonusPerMember,
        eachMemberPays,
        winnerGetsAmount,
        winnerNetAmount,
      };
    } catch (error) {
      console.error('Error calculating computed values:', error);
      return null;
    }
  }, [chitFund, members, monthlyTransactionForm.bidAmount]);

  // Load data on component mount
  useEffect(() => {
    const loadData = async () => {
      if (!id) {
        navigate('/chit-fund');
        return;
      }

      try {
        setLoading(true);
        const chitFundId = parseInt(id);
        
        // Load chit fund details
        const chitFundData = await chitFundApi.getChitFundById(chitFundId);
        setChitFund(chitFundData);
        
        // Load members
        const membersData = await chitFundMemberApi.getMembersByChitFund(chitFundId);
        setMembers(membersData);
        
        // Load transactions (individual payments - currently not displayed)
        // const transactionsData = await chitFundTransactionApi.getTransactionsByChitFund(chitFundId);
        // setTransactions(transactionsData);
        
        // Load monthly sessions
        const monthlySessionsData = await chitFundMonthlySessionApi.getMonthlySessionsByChitFund(chitFundId);
        setMonthlySessions(monthlySessionsData);
        
        // Load pending session
        try {
          const pendingSessionData = await chitFundMonthlySessionApi.getPendingMonthlySession(chitFundId);
          setPendingSession(pendingSessionData || null);
        } catch (error) {
          console.error('Error loading pending session:', error);
        }
        
      } catch (error) {
        console.error('Error loading chit fund data:', error);
        navigate('/chit-fund');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, navigate]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  const handleAddMember = async () => {
    if (!chitFund) return;

    try {
      const newMember = await chitFundMemberApi.createMember({
        ...memberForm,
        chitFundId: chitFund.id,
        isActive: true,
      });
      if (newMember) {
        setMembers(prev => [...prev, newMember]);
        setMemberForm({
          name: '',
          phoneNumber: '',
          joinDate: new Date().toISOString().split('T')[0],
        });
        setOpenMemberDialog(false);
      }
    } catch (error) {
      console.error('Error adding member:', error);
    }
  };

  const handleEditMember = (member: ChitFundMember) => {
    setEditingMember(member);
    setOpenEditMemberDialog(true);
  };

  const handleUpdateMember = async () => {
    if (!editingMember || !chitFund) return;

    try {
      const updatedMember = await chitFundMemberApi.updateMember(editingMember.id, {
        name: editingMember.name,
        phoneNumber: editingMember.phoneNumber,
        joinDate: editingMember.joinDate,
        chitFundId: chitFund.id,
        isActive: editingMember.isActive,
      });
      if (updatedMember) {
        setMembers(prev => prev.map(member => 
          member.id === editingMember.id ? updatedMember : member
        ));
        setEditingMember(null);
        setOpenEditMemberDialog(false);
      }
    } catch (error) {
      console.error('Error updating member:', error);
    }
  };

  const handleDeleteMember = async (memberId: number) => {
    if (!chitFund) return;

    try {
      const success = await chitFundMemberApi.deleteMember(memberId);
      if (success) {
        setMembers(prev => prev.filter(member => member.id !== memberId));
      }
    } catch (error) {
      console.error('Error deleting member:', error);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Typography>Loading chit fund details...</Typography>
      </Box>
    );
  }

  if (!chitFund) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h6" color="error">
          Chit fund not found
        </Typography>
        <Button onClick={() => navigate('/chit-fund')} sx={{ mt: 2 }}>
          Back to Chit Funds
        </Button>
      </Box>
    );
  }

  const handleStartMonthlyTransaction = async () => {
    if (!chitFund) return;

    try {
      // Get next month number based on existing transactions
      const maxMonth = monthlySessions.length > 0 ? Math.max(...monthlySessions.map(s => s.month)) : 0;
      const nextMonth = maxMonth + 1;

      if (nextMonth > chitFund.duration) {
        alert('All months have been completed for this chit fund.');
        return;
      }

      setMonthlyTransactionForm(prev => ({
        ...prev,
        month: nextMonth.toString(),
        memberPayments: getChitFundMembers(chitFund.id).map(member => ({
          memberId: member.id,
          paid: false,
          amount: computedValues?.eachMemberPays || 0, // Use final payment amount after bonus
        }))
      }));

      setOpenMonthlyTransactionDialog(true);
    } catch (error) {
      console.error('Error starting monthly transaction:', error);
    }
  };

  const handleSubmitMonthlyTransaction = async () => {
    if (!chitFund || !computedValues) return;

    try {
      const bidAmount = parseFloat(monthlyTransactionForm.bidAmount) || 0;
      const bidWinnerId = parseInt(monthlyTransactionForm.bidWinner) || 0;

      // Create monthly session
      const sessionData = await chitFundMonthlySessionApi.createMonthlySession({
        chitFundId: chitFund.id,
        month: parseInt(monthlyTransactionForm.month),
        transactionDate: monthlyTransactionForm.transactionDate,
        bidAmount,
        bidWinnerId,
        status: 'pending',
        memberPayments: monthlyTransactionForm.memberPayments,
      });

      if (sessionData) {
        setPendingSession(sessionData);
        setOpenMonthlyTransactionDialog(false);
        // Reload data
        // const transactionsData = await chitFundTransactionApi.getTransactionsByChitFund(chitFund.id);
        // setTransactions(transactionsData);
        const monthlySessionsData = await chitFundMonthlySessionApi.getMonthlySessionsByChitFund(chitFund.id);
        setMonthlySessions(monthlySessionsData);
      }
    } catch (error) {
      console.error('Error submitting monthly transaction:', error);
    }
  };

  const handleTrackPayments = () => {
    if (!pendingSession) return;
    setOpenPaymentTrackingDialog(true);
  };

  const handleSavePaymentStatus = async () => {
    if (!pendingSession) return;

    try {
      // Update the monthly session with the new payment status
      const updatedSession = await chitFundMonthlySessionApi.updateMonthlySession(pendingSession.id, {
        chitFundId: pendingSession.chitFundId,
        month: pendingSession.month,
        transactionDate: pendingSession.transactionDate,
        bidAmount: pendingSession.bidAmount,
        bidWinnerId: pendingSession.bidWinnerId,
        status: pendingSession.status,
        memberPayments: pendingSession.memberPayments,
      });

      if (updatedSession) {
        setPendingSession(updatedSession);
        setOpenPaymentTrackingDialog(false);
        // Reload monthly sessions data
        const monthlySessionsData = await chitFundMonthlySessionApi.getMonthlySessionsByChitFund(chitFund!.id);
        setMonthlySessions(monthlySessionsData);
      }
    } catch (error) {
      console.error('Error saving payment status:', error);
    }
  };

  const handleFinalizeMonth = async () => {
    if (!pendingSession) return;

    try {
      // Update the monthly session status to 'finalized'
      const updatedSession = await chitFundMonthlySessionApi.updateMonthlySession(pendingSession.id, {
        chitFundId: pendingSession.chitFundId,
        month: pendingSession.month,
        transactionDate: pendingSession.transactionDate,
        bidAmount: pendingSession.bidAmount,
        bidWinnerId: pendingSession.bidWinnerId,
        status: 'finalized', // Change status to finalized
        memberPayments: pendingSession.memberPayments,
      });

      if (updatedSession) {
        setPendingSession(null); // Clear pending session since it's now finalized
        setOpenPaymentTrackingDialog(false);
        // Reload monthly sessions data
        const monthlySessionsData = await chitFundMonthlySessionApi.getMonthlySessionsByChitFund(chitFund!.id);
        setMonthlySessions(monthlySessionsData);
        
        // Show success message
        alert('Month has been successfully finalized!');
      }
    } catch (error) {
      console.error('Error finalizing month:', error);
      alert('Error finalizing month. Please try again.');
    }
  };

  const handleShowCalculations = (monthData: any) => {
    setSelectedMonthData(monthData);
    setOpenCalculationDialog(true);
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header with back button */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/chit-fund')} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          {chitFund.name} - Details
        </Typography>
      </Box>

      {/* Chit Fund Summary Card */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="body1" gutterBottom>
              <strong>Total Amount:</strong> {formatCurrency(chitFund.totalAmount)}
            </Typography>
            <Typography variant="body1" gutterBottom>
              <strong>Duration:</strong> {chitFund.duration} months
            </Typography>
            <Typography variant="body1" gutterBottom>
              <strong>Commission:</strong> {chitFund.commissionPercentage || 5}%
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="body1" gutterBottom>
              <strong>Start Date:</strong> {new Date(chitFund.startDate).toLocaleDateString()}
            </Typography>
            <Typography variant="body1" gutterBottom>
              <strong>Status:</strong> 
              <Chip
                label={chitFund.status}
                color={chitFund.status === 'active' ? 'success' : 'default'}
                size="small"
                sx={{ ml: 1 }}
              />
            </Typography>
            <Typography variant="body1" gutterBottom>
              <strong>Total Members:</strong> {getChitFundMembers(chitFund.id).length}
            </Typography>
          </Grid>
        </Grid>
      </Paper>
      
      <Tabs value={activeTab} onChange={(_, newValue) => setActiveTab(newValue)} sx={{ mb: 3 }}>
        <Tab icon={<GroupIcon />} label="Members" />
        <Tab icon={<PaymentIcon />} label="Transactions" />
      </Tabs>

      {/* Members Tab */}
      {activeTab === 0 && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">Members</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setOpenMemberDialog(true)}
            >
              Add Member
            </Button>
          </Box>
          
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Phone Number</TableCell>
                  <TableCell>Join Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {getChitFundMembers(chitFund.id).map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>{member.name}</TableCell>
                    <TableCell>{member.phoneNumber}</TableCell>
                    <TableCell>{new Date(member.joinDate).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Chip label="Active" color="success" size="small" />
                    </TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() => handleEditMember(member)}
                        sx={{ mr: 1 }}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteMember(member.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* Transactions Tab */}
      {activeTab === 1 && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">Monthly Transactions</Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              {pendingSession && (
                <Button
                  variant="outlined"
                  color="warning"
                  startIcon={<PaymentIcon />}
                  onClick={handleTrackPayments}
                >
                  Track Payments (Month {pendingSession.month})
                </Button>
              )}
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleStartMonthlyTransaction}
                disabled={!!pendingSession}
              >
                Start Monthly Transaction
              </Button>
            </Box>
          </Box>

          {/* Monthly Sessions Summary */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>Monthly Sessions</Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {Array.from({ length: chitFund.duration }, (_, index) => {
                const month = index + 1;
                const monthSession = monthlySessions.find(s => s.month === month);
                const isPending = pendingSession?.month === month;
                const isCompleted = monthSession && !isPending;
                
                let bgcolor = 'grey.200';
                let color = 'text.secondary';
                let cursor = 'default';
                
                if (isPending) {
                  bgcolor = 'warning.main';
                  color = 'white';
                } else if (isCompleted) {
                  bgcolor = 'success.main';
                  color = 'white';
                  cursor = 'pointer';
                }
                
                return (
                  <Box
                    key={month}
                    sx={{
                      width: 40,
                      height: 40,
                      bgcolor,
                      color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 1,
                      cursor,
                      fontWeight: 'bold',
                      fontSize: '0.9rem',
                      '&:hover': isCompleted ? { 
                        boxShadow: 2,
                        transform: 'scale(1.05)',
                        transition: 'all 0.2s'
                      } : {}
                    }}
                    onClick={() => isCompleted && handleShowCalculations({ month, transaction: monthSession })}
                    title={
                      isPending ? `Month ${month} - In Progress` :
                      isCompleted ? `Month ${month} - Completed (Click to view details)` :
                      `Month ${month} - Pending`
                    }
                  >
                    {month}
                  </Box>
                );
              })}
            </Box>
          </Box>
          
          {monthlySessions.length > 0 ? (
            <Paper sx={{ mt: 3 }}>
              <Box sx={{ p: 2, bgcolor: 'primary.50' }}>
                <Typography variant="h6" color="primary">
                  📋 Transaction History
                </Typography>
              </Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Month</strong></TableCell>
                      <TableCell><strong>Transaction Date</strong></TableCell>
                      <TableCell><strong>Winner</strong></TableCell>
                      <TableCell><strong>Bid Amount</strong></TableCell>
                      <TableCell><strong>Total Collected</strong></TableCell>
                      <TableCell><strong>Member Payment</strong></TableCell>
                      <TableCell><strong>Winner Received</strong></TableCell>
                      <TableCell><strong>Status</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {monthlySessions.map((session) => {
                      // Calculate values for this session using the real bid amount from backend
                      const bidAmount = session.bidAmount; // This comes from the backend
                      const totalMembers = getChitFundMembers(chitFund!.id).length;
                      const commission = (chitFund!.totalAmount * (chitFund!.commissionPercentage || 2)) / 100;
                      const bonusAmount = bidAmount - commission;
                      const bonusPerMember = bonusAmount / totalMembers;
                      const memberPayment = (chitFund!.totalAmount / totalMembers) - bonusPerMember;
                      const totalCollected = memberPayment * (totalMembers - 1); // All members except winner
                      const winnerReceived = chitFund!.totalAmount - bidAmount - memberPayment;
                      
                      return (
                        <TableRow key={session.id}>
                          <TableCell>
                            <Chip 
                              label={`Month ${session.month}`} 
                              color="primary" 
                              variant="outlined"
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{new Date(session.transactionDate).toLocaleDateString()}</TableCell>
                          <TableCell>
                            {getChitFundMembers(chitFund!.id).find(m => m.id === session.bidWinnerId)?.name || 'Unknown'}
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="error.main" fontWeight="bold">
                              {formatCurrency(bidAmount)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="info.main" fontWeight="bold">
                              {formatCurrency(totalCollected)}
                            </Typography>
                            <Typography variant="caption" display="block" color="text.secondary">
                              ({totalMembers - 1} members × {formatCurrency(memberPayment)})
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="success.main" fontWeight="bold">
                              {formatCurrency(memberPayment)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="primary.main" fontWeight="bold">
                              {formatCurrency(winnerReceived)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={session.status} 
                              color={session.status === 'finalized' ? 'success' : 'warning'} 
                              size="small"
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          ) : (
            <Paper sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="body1" color="text.secondary">
                No transactions yet. Start your first monthly transaction.
              </Typography>
            </Paper>
          )}
        </Box>
      )}

      {/* Add Member Dialog */}
      <Dialog open={openMemberDialog} onClose={() => setOpenMemberDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Member</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Name"
            value={memberForm.name}
            onChange={(e) => setMemberForm(prev => ({ ...prev, name: e.target.value }))}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Phone Number"
            value={memberForm.phoneNumber}
            onChange={(e) => setMemberForm(prev => ({ ...prev, phoneNumber: e.target.value }))}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Join Date"
            type="date"
            value={memberForm.joinDate}
            onChange={(e) => setMemberForm(prev => ({ ...prev, joinDate: e.target.value }))}
            margin="normal"
            InputLabelProps={{ shrink: true }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenMemberDialog(false)}>Cancel</Button>
          <Button onClick={handleAddMember} variant="contained">Add Member</Button>
        </DialogActions>
      </Dialog>

      {/* Edit Member Dialog */}
      <Dialog open={openEditMemberDialog} onClose={() => setOpenEditMemberDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Member</DialogTitle>
        <DialogContent>
          {editingMember && (
            <>
              <TextField
                fullWidth
                label="Name"
                value={editingMember.name}
                onChange={(e) => setEditingMember(prev => prev ? { ...prev, name: e.target.value } : null)}
                margin="normal"
              />
              <TextField
                fullWidth
                label="Phone Number"
                value={editingMember.phoneNumber}
                onChange={(e) => setEditingMember(prev => prev ? { ...prev, phoneNumber: e.target.value } : null)}
                margin="normal"
              />
              <TextField
                fullWidth
                label="Join Date"
                type="date"
                value={editingMember.joinDate}
                onChange={(e) => setEditingMember(prev => prev ? { ...prev, joinDate: e.target.value } : null)}
                margin="normal"
                InputLabelProps={{ shrink: true }}
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEditMemberDialog(false)}>Cancel</Button>
          <Button onClick={handleUpdateMember} variant="contained">Update Member</Button>
        </DialogActions>
      </Dialog>

      {/* Monthly Transaction Dialog */}
      <Dialog open={openMonthlyTransactionDialog} onClose={() => setOpenMonthlyTransactionDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Start Monthly Transaction - Month {monthlyTransactionForm.month}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Transaction Date"
                type="date"
                value={monthlyTransactionForm.transactionDate}
                onChange={(e) => setMonthlyTransactionForm(prev => ({ ...prev, transactionDate: e.target.value }))}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Bid Amount"
                type="number"
                value={monthlyTransactionForm.bidAmount}
                onChange={(e) => setMonthlyTransactionForm(prev => ({ ...prev, bidAmount: e.target.value }))}
                helperText="Amount bid by the winner"
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Bid Winner</InputLabel>
                <Select
                  value={monthlyTransactionForm.bidWinner}
                  onChange={(e) => setMonthlyTransactionForm(prev => ({ ...prev, bidWinner: e.target.value }))}
                  label="Bid Winner"
                >
                  {getChitFundMembers(chitFund?.id || 0).map((member) => (
                    <MenuItem key={member.id} value={member.id.toString()}>
                      {member.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          {/* Calculation Preview */}
          {computedValues && monthlyTransactionForm.bidAmount && (
            <Card sx={{ mt: 3, bgcolor: 'primary.50' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom color="primary">
                  💰 Transaction Calculation
                </Typography>
                <Divider sx={{ mb: 2 }} />
                
                {/* Basic Information */}
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" gutterBottom color="text.secondary">
                      📊 Basic Details
                    </Typography>
                    <Box sx={{ pl: 2 }}>
                      <Typography variant="body2" sx={{ mb: 0.5 }}>
                        <strong>Total Chit Amount:</strong> {formatCurrency(computedValues.totalAmount)}
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 0.5 }}>
                        <strong>Total Members:</strong> {computedValues.members.length}
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 0.5 }}>
                        <strong>Monthly Amount per Member:</strong> {formatCurrency(computedValues.monthlyAmount)}
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 0.5 }}>
                        <strong>Bid Amount:</strong> {formatCurrency(parseFloat(monthlyTransactionForm.bidAmount) || 0)}
                      </Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" gutterBottom color="text.secondary">
                      🎯 Winner & Collections
                    </Typography>
                    <Box sx={{ pl: 2 }}>
                      <Typography variant="body2" sx={{ mb: 0.5 }}>
                        <strong>Winner Gets:</strong> {formatCurrency(computedValues.winnerGetsAmount)} 
                        <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                          (Total - Bid - Payment)
                        </Typography>
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 0.5 }}>
                        <strong>Total Collected from Members:</strong> {formatCurrency(computedValues.eachMemberPays * (computedValues.members.length - 1))}
                        <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                          ({computedValues.members.length - 1} members × {formatCurrency(computedValues.eachMemberPays)})
                        </Typography>
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 0.5 }}>
                        <strong>Commission ({computedValues.commissionPercentage}% of total):</strong> {formatCurrency(computedValues.commissionAmount)}
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 0.5 }}>
                        <strong>Amount for Bonus:</strong> {formatCurrency(computedValues.bonusAmount)}
                      </Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="subtitle1" gutterBottom color="success.main">
                      💳 Member Payment Details
                    </Typography>
                    <Box sx={{ pl: 2, bgcolor: 'success.50', p: 2, borderRadius: 1 }}>
                      <Typography variant="body2" sx={{ mb: 0.5 }}>
                        <strong>Bonus per Member:</strong> {formatCurrency(computedValues.bonusPerMember)}
                      </Typography>
                      <Typography variant="body1" color="success.main" sx={{ fontWeight: 'bold' }}>
                        <strong>Each Member Pays:</strong> {formatCurrency(computedValues.eachMemberPays)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        (Monthly Amount - Bonus = {formatCurrency(computedValues.monthlyAmount)} - {formatCurrency(computedValues.bonusPerMember)})
                      </Typography>
                    </Box>
                  </Grid>
                  
                  {/* Calculation Example */}
                  {monthlyTransactionForm.bidAmount && (
                    <Grid item xs={12}>
                      <Divider sx={{ my: 1 }} />
                      <Typography variant="subtitle1" gutterBottom color="info.main">
                        🧮 Calculation Breakdown
                      </Typography>
                      <Box sx={{ pl: 2, bgcolor: 'info.50', p: 2, borderRadius: 1 }}>
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                          1. <strong>Winner receives:</strong> Total Amount - Bid Amount - Final Payment = {formatCurrency(computedValues.totalAmount)} - {formatCurrency(computedValues.currentBidAmount)} - {formatCurrency(computedValues.eachMemberPays)} = {formatCurrency(computedValues.winnerGetsAmount)}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                          2. <strong>Commission deducted:</strong> {computedValues.commissionPercentage}% of Total Amount = {formatCurrency(computedValues.commissionAmount)}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                          3. <strong>Bonus pool:</strong> Bid Amount - Commission = {formatCurrency(computedValues.currentBidAmount)} - {formatCurrency(computedValues.commissionAmount)} = {formatCurrency(computedValues.bonusAmount)}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                          4. <strong>Bonus per member:</strong> Bonus Pool ÷ {computedValues.members.length} members = {formatCurrency(computedValues.bonusPerMember)}
                        </Typography>
                        <Typography variant="body2" color="success.main" sx={{ fontWeight: 'bold' }}>
                          5. <strong>Final payment per member:</strong> {formatCurrency(computedValues.monthlyAmount)} - {formatCurrency(computedValues.bonusPerMember)} = {formatCurrency(computedValues.eachMemberPays)}
                        </Typography>
                      </Box>
                    </Grid>
                  )}
                </Grid>
              </CardContent>
            </Card>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenMonthlyTransactionDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleSubmitMonthlyTransaction} 
            variant="contained"
            disabled={!monthlyTransactionForm.bidAmount || !monthlyTransactionForm.bidWinner}
          >
            Start Transaction
          </Button>
        </DialogActions>
      </Dialog>

      {/* Payment Tracking Dialog */}
      <Dialog open={openPaymentTrackingDialog} onClose={() => setOpenPaymentTrackingDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Track Member Payments - Month {pendingSession?.month}</DialogTitle>
        <DialogContent>
          {pendingSession && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="h6" gutterBottom>
                Payment Status
              </Typography>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Member</TableCell>
                      <TableCell>Amount Due</TableCell>
                      <TableCell>Paid</TableCell>
                      <TableCell>Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pendingSession.memberPayments.map((payment) => {
                      const member = getChitFundMembers(chitFund?.id || 0).find(m => m.id === payment.memberId);
                      
                      // Calculate the correct amount for this session
                      const sessionValues = calculateValuesForSession(pendingSession);
                      const correctAmount = sessionValues?.eachMemberPays || payment.amount;
                      
                      return (
                        <TableRow key={payment.memberId}>
                          <TableCell>{member?.name || 'Unknown'}</TableCell>
                          <TableCell>{formatCurrency(correctAmount)}</TableCell>
                          <TableCell>
                            <Chip 
                              label={payment.paid ? 'Paid' : 'Pending'} 
                              color={payment.paid ? 'success' : 'warning'} 
                              size="small" 
                            />
                          </TableCell>
                          <TableCell>
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={payment.paid}
                                  onChange={(e) => {
                                    // Handle payment status change
                                    const updatedPayments = pendingSession.memberPayments.map(p =>
                                      p.memberId === payment.memberId ? { ...p, paid: e.target.checked } : p
                                    );
                                    setPendingSession({ ...pendingSession, memberPayments: updatedPayments });
                                  }}
                                />
                              }
                              label="Mark as Paid"
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenPaymentTrackingDialog(false)}>Close</Button>
          <Button variant="outlined" onClick={handleSavePaymentStatus}>
            Save Payment Status
          </Button>
          <Button variant="contained" color="success" onClick={handleFinalizeMonth}>
            Finalize Month
          </Button>
        </DialogActions>
      </Dialog>

      {/* Calculation Details Dialog */}
      <Dialog open={openCalculationDialog} onClose={() => setOpenCalculationDialog(false)} maxWidth="lg" fullWidth>
        <DialogTitle sx={{ bgcolor: 'gradient.main', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', textAlign: 'center', py: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
              📊 Month {selectedMonthData?.month} Calculation Breakdown
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ mt: 1, opacity: 0.9 }}>
            Transaction completed on {selectedMonthData?.transaction ? new Date(selectedMonthData.transaction.transactionDate).toLocaleDateString() : 'N/A'}
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ p: 0, bgcolor: 'grey.50' }}>
          {selectedMonthData && (() => {
            // Calculate values using the actual historical data
            const historicalValues = selectedMonthData.transaction ? 
              calculateValuesForSession(selectedMonthData.transaction) : null;
            
            const winnerName = getChitFundMembers(chitFund?.id || 0).find(m => m.id === selectedMonthData.transaction?.bidWinnerId)?.name || 'Unknown';
            
            return historicalValues && (
            <Box sx={{ p: 3 }}>
              {/* Winner Info */}
              <Box sx={{ textAlign: 'center', mb: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                <Typography variant="h6" color="primary.main" sx={{ fontWeight: 'bold' }}>
                  Winner: {winnerName}
                </Typography>
                <Typography variant="h4" color="success.main" sx={{ fontWeight: 'bold', mt: 1 }}>
                  Bid: ₹{historicalValues.currentBidAmount?.toLocaleString()}
                </Typography>
              </Box>

              {/* Main Calculation Flow */}
              <Grid container spacing={3}>
                {/* Step 1: Basic Information */}
                <Grid item xs={12} md={4}>
                  <Card sx={{ height: '100%', bgcolor: 'info.50', border: '2px solid', borderColor: 'info.200' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'info.main' }}>
                          � Basic Details
                        </Typography>
                      </Box>
                      <Box sx={{ space: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, p: 1, bgcolor: 'white', borderRadius: 1 }}>
                          <Typography variant="body1"><strong>Total Amount:</strong></Typography>
                          <Typography variant="body1" color="primary.main" fontWeight="bold">
                            ₹{historicalValues.totalAmount?.toLocaleString()}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, p: 1, bgcolor: 'white', borderRadius: 1 }}>
                          <Typography variant="body1"><strong>Total Members:</strong></Typography>
                          <Typography variant="body1" color="primary.main" fontWeight="bold">
                            {historicalValues.members.length}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, p: 1, bgcolor: 'white', borderRadius: 1 }}>
                          <Typography variant="body1"><strong>Monthly Amount:</strong></Typography>
                          <Typography variant="body1" color="primary.main" fontWeight="bold">
                            ₹{historicalValues.monthlyAmount?.toLocaleString()}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', p: 1, bgcolor: 'white', borderRadius: 1 }}>
                          <Typography variant="body1"><strong>Commission Rate:</strong></Typography>
                          <Typography variant="body1" color="warning.main" fontWeight="bold">
                            {historicalValues.commissionPercentage}%
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Step 2: Commission & Bonus Calculation */}
                <Grid item xs={12} md={4}>
                  <Card sx={{ height: '100%', bgcolor: 'warning.50', border: '2px solid', borderColor: 'warning.200' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'warning.main' }}>
                          � Commission & Bonus
                        </Typography>
                      </Box>
                      
                      {/* Commission Calculation */}
                      <Box sx={{ mb: 3 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          Commission = Total Amount × {historicalValues.commissionPercentage}%
                        </Typography>
                        <Box sx={{ p: 2, bgcolor: 'white', borderRadius: 1, textAlign: 'center' }}>
                          <Typography variant="body1" sx={{ mb: 1 }}>
                            ₹{historicalValues.totalAmount?.toLocaleString()} × {historicalValues.commissionPercentage}%
                          </Typography>
                          <Typography variant="h6" color="warning.main" fontWeight="bold">
                            = ₹{historicalValues.commissionAmount?.toLocaleString()}
                          </Typography>
                        </Box>
                      </Box>

                      {/* Bonus Pool Calculation */}
                      <Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          Bonus Pool = Bid Amount - Commission
                        </Typography>
                        <Box sx={{ p: 2, bgcolor: 'white', borderRadius: 1, textAlign: 'center' }}>
                          <Typography variant="body1" sx={{ mb: 1 }}>
                            ₹{historicalValues.currentBidAmount?.toLocaleString()} - ₹{historicalValues.commissionAmount?.toLocaleString()}
                          </Typography>
                          <Typography variant="h6" color="success.main" fontWeight="bold">
                            = ₹{historicalValues.bonusAmount?.toLocaleString()}
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Step 3: Final Amounts */}
                <Grid item xs={12} md={4}>
                  <Card sx={{ height: '100%', bgcolor: 'success.50', border: '2px solid', borderColor: 'success.200' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                          � Final Amounts
                        </Typography>
                      </Box>

                      {/* Bonus Per Member */}
                      <Box sx={{ mb: 3 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          Bonus Per Member = Bonus Pool ÷ Total Members
                        </Typography>
                        <Box sx={{ p: 2, bgcolor: 'white', borderRadius: 1, textAlign: 'center' }}>
                          <Typography variant="body1" sx={{ mb: 1 }}>
                            ₹{historicalValues.bonusAmount?.toLocaleString()} ÷ {historicalValues.members.length}
                          </Typography>
                          <Typography variant="h6" color="info.main" fontWeight="bold">
                            = ₹{historicalValues.bonusPerMember?.toLocaleString()}
                          </Typography>
                        </Box>
                      </Box>

                      {/* Member Payment */}
                      <Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          Each Member Pays = Monthly Amount - Bonus
                        </Typography>
                        <Box sx={{ p: 2, bgcolor: 'white', borderRadius: 1, textAlign: 'center' }}>
                          <Typography variant="body1" sx={{ mb: 1 }}>
                            ₹{historicalValues.monthlyAmount?.toLocaleString()} - ₹{historicalValues.bonusPerMember?.toLocaleString()}
                          </Typography>
                          <Typography variant="h6" color="success.main" fontWeight="bold">
                            = ₹{historicalValues.eachMemberPays?.toLocaleString()}
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              {/* Winner Summary */}
              <Card sx={{ mt: 3, bgcolor: 'primary.50', border: '2px solid', borderColor: 'primary.200' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                      🏆 Winner Summary
                    </Typography>
                  </Box>
                  <Grid container spacing={2} sx={{ textAlign: 'center' }}>
                    <Grid item xs={12} md={4}>
                      <Box sx={{ p: 3, bgcolor: 'white', borderRadius: 2, boxShadow: 1 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          Winner Receives
                        </Typography>
                        <Typography variant="body1" sx={{ mb: 1 }}>
                          Total - Bid - Final Payment
                        </Typography>
                        <Typography variant="body1" sx={{ mb: 1 }}>
                          ₹{historicalValues.totalAmount?.toLocaleString()} - ₹{historicalValues.currentBidAmount?.toLocaleString()} - ₹{historicalValues.eachMemberPays?.toLocaleString()}
                        </Typography>
                        <Typography variant="h5" color="primary.main" fontWeight="bold">
                          = ₹{historicalValues.winnerGetsAmount?.toLocaleString()}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Box sx={{ p: 3, bgcolor: 'success.50', borderRadius: 2, boxShadow: 1, border: '1px solid', borderColor: 'success.200' }}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          Winner's Payment Status
                        </Typography>
                        <Typography variant="body1" sx={{ mb: 1, color: 'success.main', fontWeight: 'bold' }}>
                          Already Included in Calculation
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          Winner's monthly payment of ₹{historicalValues.eachMemberPays?.toLocaleString()} is already deducted above
                        </Typography>
                        <Typography variant="h6" color="success.dark" fontWeight="bold">
                          No Additional Payment
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Box sx={{ p: 3, bgcolor: 'white', borderRadius: 2, boxShadow: 1 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          Each Other Member Pays
                        </Typography>
                        <Typography variant="body1" sx={{ mb: 1 }}>
                          After Bonus Deduction
                        </Typography>
                        <Typography variant="h5" color="success.main" fontWeight="bold">
                          ₹{historicalValues.eachMemberPays?.toLocaleString()}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          (Savings: ₹{historicalValues.bonusPerMember?.toLocaleString()} per member)
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Box>
            );
          })()}
        </DialogContent>
        <DialogActions sx={{ p: 2, justifyContent: 'center' }}>
          <Button 
            onClick={() => setOpenCalculationDialog(false)} 
            variant="contained"
            sx={{ minWidth: 100 }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ChitFundDetails;

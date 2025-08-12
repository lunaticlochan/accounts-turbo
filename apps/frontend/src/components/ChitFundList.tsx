import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Error Boundary Component
class ChitFundErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ChitFund Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="h6" color="error" gutterBottom>
            Something went wrong with the Chit Fund component
          </Typography>
          <Typography variant="body2" color="textSecondary" gutterBottom>
            {this.state.error?.message || 'Unknown error occurred'}
          </Typography>
          <Button 
            variant="contained" 
            onClick={() => this.setState({ hasError: false, error: null })}
            sx={{ mt: 2 }}
          >
            Try Again
          </Button>
        </Box>
      );
    }

    return this.props.children;
  }
}

import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  IconButton,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  AccountBalance as ChitIcon,
} from '@mui/icons-material';
import type { ChitFund, ChitFundMember, ChitFundMonthlySession } from '../types';
import { chitFundApi, chitFundMemberApi, chitFundMonthlySessionApi } from '../services/api';

export const ChitFundManager: React.FC = () => {
  const navigate = useNavigate();
  const [chitFunds, setChitFunds] = useState<ChitFund[]>([]);
  const [members, setMembers] = useState<ChitFundMember[]>([]);
  const [pendingSession, setPendingSession] = useState<ChitFundMonthlySession | null>(null);
  
  // Dialog states
  const [openChitFundDialog, setOpenChitFundDialog] = useState(false);
  
  // Form states
  const [chitFundForm, setChitFundForm] = useState({
    name: '',
    totalAmount: '',
    duration: '',
    commissionPercentage: '5.00', // Default 5% commission
    startDate: new Date().toISOString().split('T')[0],
    members: [{ name: '', phoneNumber: '' }], // Add members during creation
  });

  // Helper function to get chit fund members
  const getChitFundMembers = (chitFundId: number) => {
    return members.filter(member => member.chitFundId === chitFundId);
  };

  // Load data from API
  useEffect(() => {
    loadChitFunds();
    loadPendingSession();
  }, []);

  const loadChitFunds = async () => {
    try {
      const response = await chitFundApi.getAllChitFunds();
      setChitFunds(response);
      // Load members for the loaded chit funds
      if (response.length > 0) {
        loadMembers(response);
      }
    } catch (error) {
      console.error('Error loading chit funds:', error);
    }
  };

  const loadMembers = async (chitFundsList?: ChitFund[]) => {
    try {
      const fundsToUse = chitFundsList || chitFunds;
      if (fundsToUse.length === 0) return;
      
      // Get members for all chit funds
      const allMembers: ChitFundMember[] = [];
      for (const chitFund of fundsToUse) {
        const members = await chitFundMemberApi.getMembersByChitFund(chitFund.id);
        allMembers.push(...members);
      }
      setMembers(allMembers);
    } catch (error) {
      console.error('Error loading members:', error);
    }
  };

  const loadPendingSession = async () => {
    try {
      const response = await chitFundMonthlySessionApi.getAllMonthlySessions();
      const pending = response.find((session: ChitFundMonthlySession) => session.status === 'pending');
      setPendingSession(pending || null);
    } catch (error) {
      console.error('Error loading pending session:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  const handleCreateChitFund = async () => {
    try {
      const newChitFund = await chitFundApi.createChitFund({
        name: chitFundForm.name,
        totalAmount: parseFloat(chitFundForm.totalAmount),
        duration: parseInt(chitFundForm.duration),
        commissionPercentage: parseFloat(chitFundForm.commissionPercentage),
        startDate: chitFundForm.startDate,
        status: 'active',
      });

      if (newChitFund) {
        // Create initial members
        for (const memberData of chitFundForm.members) {
          if (memberData.name && memberData.phoneNumber) {
            await chitFundMemberApi.createMember({
              name: memberData.name,
              phoneNumber: memberData.phoneNumber,
              chitFundId: newChitFund.id,
              joinDate: chitFundForm.startDate,
              isActive: true,
            });
          }
        }

        setChitFunds(prev => [...prev, newChitFund]);
        setChitFundForm({
          name: '',
          totalAmount: '',
          duration: '',
          commissionPercentage: '5.00',
          startDate: new Date().toISOString().split('T')[0],
          members: [{ name: '', phoneNumber: '' }],
        });
        setOpenChitFundDialog(false);
        
        // Reload data to get updated members
        loadMembers();
      }
    } catch (error) {
      console.error('Error creating chit fund:', error);
    }
  };

  const handleDeleteChitFund = async (chitFundId: number) => {
    if (window.confirm('Are you sure you want to delete this chit fund?')) {
      try {
        const success = await chitFundApi.deleteChitFund(chitFundId);
        if (success) {
          setChitFunds(prev => prev.filter(fund => fund.id !== chitFundId));
        }
      } catch (error) {
        console.error('Error deleting chit fund:', error);
      }
    }
  };

  const handleAddMemberToForm = () => {
    setChitFundForm(prev => ({
      ...prev,
      members: [...prev.members, { name: '', phoneNumber: '' }]
    }));
  };

  const handleRemoveMemberFromForm = (index: number) => {
    setChitFundForm(prev => ({
      ...prev,
      members: prev.members.filter((_, i) => i !== index)
    }));
  };

  const handleMemberChange = (index: number, field: string, value: string) => {
    setChitFundForm(prev => ({
      ...prev,
      members: prev.members.map((member, i) => 
        i === index ? { ...member, [field]: value } : member
      )
    }));
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          Chit Fund Manager
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpenChitFundDialog(true)}
        >
          Create Chit Fund
        </Button>
      </Box>

      {/* Chit Funds Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {chitFunds.map((chitFund) => (
          <Grid item xs={12} md={6} lg={4} key={chitFund.id}>
            <Card sx={{ height: '100%', position: 'relative' }}>
              {/* Delete Button */}
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteChitFund(chitFund.id);
                }}
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  bgcolor: 'background.paper',
                  color: 'error.main',
                  '&:hover': {
                    bgcolor: 'error.50',
                  },
                  zIndex: 1,
                }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
              
              {/* Clickable Card Content */}
              <Box
                onClick={() => navigate(`/chit-fund/${chitFund.id}`)}
                sx={{ cursor: 'pointer', height: '100%', display: 'flex', flexDirection: 'column' }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <ChitIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" component="h2">
                      {chitFund.name}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Total Amount: {formatCurrency(chitFund.totalAmount)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Duration: {chitFund.duration} months
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Commission: {chitFund.commissionPercentage || 5}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Start Date: {new Date(chitFund.startDate).toLocaleDateString()}
                  </Typography>
                  <Chip
                    label={chitFund.status}
                    color={chitFund.status === 'active' ? 'success' : 'default'}
                    size="small"
                  />
                </CardContent>
                <CardActions>
                  <Typography variant="body2" color="text.secondary">
                    Members: {getChitFundMembers(chitFund.id).length}
                  </Typography>
                  {pendingSession && pendingSession.chitFundId === chitFund.id && (
                    <Chip 
                      label={`Month ${pendingSession.month} - Collecting Payments`} 
                      color="warning" 
                      size="small" 
                      sx={{ ml: 'auto' }}
                    />
                  )}
                </CardActions>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Create Chit Fund Dialog */}
      <Dialog open={openChitFundDialog} onClose={() => setOpenChitFundDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Create New Chit Fund</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Chit Fund Name"
                value={chitFundForm.name}
                onChange={(e) => setChitFundForm(prev => ({ ...prev, name: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Total Amount"
                type="number"
                value={chitFundForm.totalAmount}
                onChange={(e) => setChitFundForm(prev => ({ ...prev, totalAmount: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Duration (months)"
                type="number"
                value={chitFundForm.duration}
                onChange={(e) => setChitFundForm(prev => ({ ...prev, duration: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Commission (%)"
                type="number"
                value={chitFundForm.commissionPercentage}
                onChange={(e) => setChitFundForm(prev => ({ ...prev, commissionPercentage: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Start Date"
                type="date"
                value={chitFundForm.startDate}
                onChange={(e) => setChitFundForm(prev => ({ ...prev, startDate: e.target.value }))}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>

          {/* Members Section */}
          <Typography variant="h6" sx={{ mt: 3, mb: 2 }}>
            Initial Members
          </Typography>
          {chitFundForm.members.map((member, index) => (
            <Grid container spacing={2} key={index} sx={{ mb: 2 }}>
              <Grid item xs={5}>
                <TextField
                  fullWidth
                  label={`Member ${index + 1} Name`}
                  value={member.name}
                  onChange={(e) => handleMemberChange(index, 'name', e.target.value)}
                />
              </Grid>
              <Grid item xs={5}>
                <TextField
                  fullWidth
                  label={`Member ${index + 1} Phone`}
                  value={member.phoneNumber}
                  onChange={(e) => handleMemberChange(index, 'phoneNumber', e.target.value)}
                />
              </Grid>
              <Grid item xs={2}>
                <Button
                  variant="outlined"
                  color="error"
                  onClick={() => handleRemoveMemberFromForm(index)}
                  disabled={chitFundForm.members.length === 1}
                >
                  Remove
                </Button>
              </Grid>
            </Grid>
          ))}
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={handleAddMemberToForm}
            sx={{ mt: 1 }}
          >
            Add Another Member
          </Button>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenChitFundDialog(false)}>Cancel</Button>
          <Button onClick={handleCreateChitFund} variant="contained">Create Chit Fund</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// Wrapped component with error boundary
const ChitFundManagerWithErrorBoundary: React.FC = () => {
  return (
    <ChitFundErrorBoundary>
      <ChitFundManager />
    </ChitFundErrorBoundary>
  );
};

export default ChitFundManagerWithErrorBoundary;

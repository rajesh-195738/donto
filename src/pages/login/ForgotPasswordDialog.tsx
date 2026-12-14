import { useState } from 'react';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Button,
  Typography,
} from '@mui/material';
import axios from 'axios';
import Swal from 'sweetalert2';

export default function ForgotPasswordDialog() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1); // Step 1: Request OTP, Step 2: Enter OTP and reset password

  // Open the dialog
  const handleClickOpen = () => {
    setOpen(true);
  };

  // Close the dialog
  const handleClose = () => {
    setOpen(false);
    setStep(1); // Reset to the first step
  };

  // Request OTP to be sent to the user's email
  const handleRequestOtp = async () => {
    if (!email) {
      Swal.fire({
        icon: 'warning',
        title: 'Oops...',
        text: 'Please enter an email address.',
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post('https://dentalicons.in/forgot-password', { email });

      if (response.data.success) {
        Swal.fire({
          icon: 'success',
          title: 'OTP Sent',
          text: 'An OTP has been sent to your email address!',
        });
        setStep(2); // Move to OTP verification step
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to send OTP. Please try again later.',
        });
      }
    } catch (error) {
      console.error('Error sending OTP', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'There was an issue sending the OTP. Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Verify the OTP and allow the user to change the password
  const handleVerifyOtp = async () => {
    if (!otp) {
      Swal.fire({
        icon: 'warning',
        title: 'Oops...',
        text: 'Please enter the OTP.',
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post('https://dentalicons.in/verify-otp', { email, otp });

      if (response.data.success) {
        Swal.fire({
          icon: 'success',
          title: 'OTP Verified',
          text: 'OTP is verified. You can now reset your password.',
        });
        setStep(3); // Move to password change step
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Invalid OTP',
          text: 'The OTP you entered is incorrect. Please try again.',
        });
      }
    } catch (error) {
      console.error('Error verifying OTP', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'There was an issue verifying the OTP. Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle password change
  const handleChangePassword = async () => {
    if (!newPassword) {
      Swal.fire({
        icon: 'warning',
        title: 'Oops...',
        text: 'Please enter a new password.',
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post('https://dentalicons.in/reset-password', { email, newPassword });

      if (response.data.success) {
        Swal.fire({
          icon: 'success',
          title: 'Password Reset',
          text: 'Your password has been successfully reset!',
        });
        handleClose(); // Close the dialog after success
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to reset password. Please try again later.',
        });
      }
    } catch (error) {
      console.error('Error resetting password', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'There was an issue resetting your password. Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Link-styled button */}
      <Typography
        component="button"
        variant="body2"
        onClick={handleClickOpen}
        style={{
          background: 'none',
          border: 'none',
          color: '#1976d2',
          textDecoration: 'underline',
          cursor: 'pointer',
          padding: 0,
        }}
      >
        Forgot Password?
      </Typography>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
  <DialogTitle sx={{textAlign: 'center', fontSize: '1.2rem'}}>
    {step === 1
      ? 'Enter your email to receive OTP'
      : step === 2
      ? 'Enter OTP'
      : 'Reset Your Password'}
  </DialogTitle>
  <DialogContent>
    {/* Step 1: Email Input */}
    {step === 1 && (
      <TextField
        autoFocus
        margin="dense"
        label="Email Address"
        type="email"
        fullWidth
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        disabled={isLoading}
        sx={{
          '& .MuiInputBase-root': {
            borderRadius: '8px',
            backgroundColor: '#f5f5f5',
          },
          mb: 2, // margin-bottom
        }}
      />
    )}

    {/* Step 2: OTP Input */}
    {step === 2 && (
      <TextField
        autoFocus
        margin="dense"
        label="Enter OTP"
        type="text"
        fullWidth
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
        required
        disabled={isLoading}
        sx={{
          '& .MuiInputBase-root': {
            borderRadius: '8px',
            backgroundColor: '#f5f5f5',
          },
          mb: 2, // margin-bottom
        }}
      />
    )}

    {/* Step 3: New Password Input */}
    {step === 3 && (
      <TextField
        autoFocus
        margin="dense"
        label="New Password"
        type="password"
        fullWidth
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        required
        disabled={isLoading}
        sx={{
          '& .MuiInputBase-root': {
            borderRadius: '8px',
            backgroundColor: '#f5f5f5',
          },
          mb: 2, // margin-bottom
        }}
      />
    )}
  </DialogContent>
  <DialogActions sx={{ justifyContent: 'space-between' }}>
    <Button
      onClick={handleClose}
      color="primary"
      variant="contained"
      sx={{ textTransform: 'none', width: '48%', backgroundColor: '#6c757d',
        color: '#fff',
        '&:hover': {
          backgroundColor: '#343a40',
        }, }}
      disabled={isLoading}
    >
      Cancel
    </Button>

    {/* Step 1: Send OTP Button */}
    {step === 1 && (
      <Button
        onClick={handleRequestOtp}
        color="primary"
        variant="contained"
        sx={{ textTransform: 'none', width: '48%' , backgroundColor: '#6c757d',
            color: '#fff',
            '&:hover': {
              backgroundColor: '#343a40',
            }}}
        disabled={isLoading}
      >
        {isLoading ? 'Sending OTP...' : 'Send OTP'}
      </Button>
    )}

    {/* Step 2: Verify OTP Button */}
    {step === 2 && (
      <Button
        onClick={handleVerifyOtp}
        color="primary"
        variant="contained"
        sx={{ textTransform: 'none', width: '48%' , backgroundColor: '#6c757d',
            color: '#fff',
            '&:hover': {
              backgroundColor: '#343a40',
            }, }}
        disabled={isLoading}
      >
        {isLoading ? 'Verifying OTP...' : 'Verify OTP'}
      </Button>
    )}

    {/* Step 3: Reset Password Button */}
    {step === 3 && (
      <Button
        onClick={handleChangePassword}
        color="primary"
        variant="contained"
        sx={{ textTransform: 'none', width: '48%' , backgroundColor: '#6c757d',
            color: '#fff',
            '&:hover': {
              backgroundColor: '#343a40',
            }, }}
        disabled={isLoading}
      >
        {isLoading ? 'Resetting...' : 'Reset Password'}
      </Button>
    )}
  </DialogActions>
</Dialog>

    </>
  );
}

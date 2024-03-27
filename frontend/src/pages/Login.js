import React, { useState, useEffect } from 'react';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

export function Login({ onLogin, loginError, setLoginError }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleUsernameChange = (value) => {
        setUsername(value.target.value);
    };

    const handlePasswordChange = (value) => {
        setPassword(value.target.value);
    };

    const handleLoginClick = () => {
        onLogin(username, password);
    };

    const handleClose = (event, reason) => {
        if (reason === 'clickaway') {
          return;
        }
    
        setLoginError(null);
      };

    return (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="title" style={{ marginBottom: '2rem' }}>
                Login
            </div>
            <div className="login">
                <Paper elevation={2} sx={{ display: 'flex', flexDirection: 'column', padding: '2rem', width: 'fit-content' }}>
                    <TextField
                        required
                        id="username"
                        label="Nom d'utilisateur"
                        variant="standard"
                        InputLabelProps={{
                            shrink: true,
                        }}
                        sx={{ width: '15rem', marginBottom: '3rem' }}
                        value={username}
                        onChange={handleUsernameChange}
                    />
                    <TextField
                        required
                        id="password"
                        label="Mot de passe"
                        type="password"
                        variant="standard"
                        InputLabelProps={{
                            shrink: true,
                        }}
                        sx={{ width: '15rem', marginBottom: '2rem' }}
                        value={password}
                        onChange={handlePasswordChange}
                    />
                    <Button variant="outlined" sx={{ width: 'fit-content' }} onClick={handleLoginClick}>LOG IN</Button>
                </Paper>
                <Snackbar anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} open={loginError} autoHideDuration={3000} onClose={handleClose}>
                    <Alert
                        onClose={handleClose}
                        severity="error"
                        sx={{ width: '100%' }}
                    >
                        {loginError}
                    </Alert>
                </Snackbar>
            </div>
        </div>
    )
}
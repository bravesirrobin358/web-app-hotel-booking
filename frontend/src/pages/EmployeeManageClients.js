import React, { useEffect, useState } from 'react';
import axios from 'axios';
import dayjs from 'dayjs';

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import ModeEditIcon from '@mui/icons-material/ModeEdit';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import TextField from '@mui/material/TextField';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

export function EmployeeManageClients({ userNas }) {
    const [clients, setClients] = useState([]);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedClient, setSelectedClient] = useState({});
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [existingUsernames, setExistingUsernames] = useState([]);

    useEffect(() => {
        getClients();
        getExistingUsernames()
    }, []);

    // Get all clients in system
    async function getClients() {
        try {
            const response = await axios.get('/employe/tousclients', {});
            console.log(response.data)
            setClients(response.data);
        } catch (error) {
            console.error(error);
        }
    }

    async function updateClient() {
        console.log(existingUsernames);
        if (selectedClient.nomutilisateur !== selectedClient.originalUsername && existingUsernames.includes(selectedClient.nomutilisateur)) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Ce nom d\'utilisateur est déjà pris.");
            setSnackbarOpen(true);
        } else {
            try {
                await axios.put('/employe/miseajourclient', {
                    nas: selectedClient.nas,
                    prenom: selectedClient.prenom,
                    nomFamille: selectedClient.nomfamille,
                    adresse: selectedClient.adresse,
                    nomUtilisateur: selectedClient.nomutilisateur,
                    motDePasse: selectedClient.motdepasse
                });
    
                getClients();
                setSnackbarSeverity('success');
                setSnackbarMessage("Mise à jour réussie des infos client.");
                setSnackbarOpen(true)
                setDialogOpen(false);
            } catch (error) {
                console.error(error);
                setSnackbarSeverity('error');
                setSnackbarMessage("Erreur avec la mise à jour du client.");
                setSnackbarOpen(true)
            }
        }
    }

    async function deleteClient() {
        try {
            
        } catch (error) {
            console.error(error);
            setSnackbarSeverity('error');
            setSnackbarMessage("Erreur avec la suppression du client.");
            setSnackbarOpen(true)
        }
    }

    async function getExistingUsernames() {
        try {
            const response = await axios.get('/employe/nomutilisateurs', {});
            const usernames = response.data.map(item => item.nomutilisateur);
            setExistingUsernames(usernames);
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    const handlePencilClick = async (client) => {
        setSelectedClient({ ...client, originalUsername: client.nomutilisateur }); // Store the original username
        setDialogOpen(true);
    }

    const handleDialogClose = () => {
        setDialogOpen(false);
    }

    const handleCloseSnackbar = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }

        setSnackbarOpen(false);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="title" style={{ marginBottom: '1rem' }}>Gérer les clients</div>
            <div style={{
                marginBottom: '3rem',
                display: 'flex',
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'center'
            }}>
                {clients.map((client) => (
                    <Card
                        key={client.nas}
                        sx={{
                            margin: '1rem',
                            textAlign: 'start',
                            minWidth: '400px',
                            maxWidth: 'fit-content',
                            display: 'flex',
                            flexDirection: 'column'
                        }}

                    >
                        <CardActions sx={{ marginLeft: 'auto', marginBottom: '-3.5rem' }}>
                            <IconButton onClick={() => handlePencilClick(client)}>
                                <ModeEditIcon />
                            </IconButton>
                        </CardActions>
                        <CardContent>
                            <Typography>
                                NAS: {client.nas}
                            </Typography>
                            <Typography sx={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>
                                Nom: {client.prenom} {client.nomfamille}
                            </Typography>
                            <Typography>
                                Adresse: {client.adresse}
                            </Typography>
                            <Typography>
                                Nom utilisateur: {client.nomutilisateur}
                            </Typography>
                            <Typography>
                                Date d'enregistrement: {dayjs(client.dateenregistrement).format('YYYY-MM-DD')}
                            </Typography>
                        </CardContent>
                    </Card>
                ))}
            </div>
            <Dialog
                fullWidth
                maxWidth={"md"}
                open={dialogOpen}
                onClose={handleDialogClose}
                sx={{ display: 'flex', flexDirection: 'column' }}
            >
                <DialogContent
                    sx={{
                        margin: '1rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        padding: '2rem',
                    }}
                >
                    <Typography variant='h6' sx={{ marginBottom: '1.5rem' }}>
                        Modifier info client
                    </Typography>
                    <div>
                        <TextField
                            label="NAS"
                            variant="outlined"
                            disabled
                            value={selectedClient.nas}
                            sx={{ width: '8rem', margin: '0 1rem 1rem 0' }}
                        />
                        <TextField
                            label="Prénom"
                            variant="outlined"
                            value={selectedClient.prenom}
                            sx={{ width: '15rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedClient({ ...selectedClient, prenom: e.target.value })}
                        />
                        <TextField
                            label="Nom Famille"
                            variant="outlined"
                            value={selectedClient.nomfamille}
                            sx={{ width: '15rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedClient({ ...selectedClient, nomfamille: e.target.value })}
                        />
                        <TextField
                            label="Adresse"
                            variant="outlined"
                            value={selectedClient.adresse}
                            sx={{ width: '25rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedClient({ ...selectedClient, adresse: e.target.value })}
                        />
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker
                                label="Date d'enregistrement"
                                disabled
                                value={dayjs(selectedClient.dateenregistrement)}
                                sx={{ marginRight: '1rem', margin: '0 1rem 1rem 0' }}
                            />
                        </LocalizationProvider>
                    </div>
                    <div>
                        <TextField
                            label="Nom utilisateur"
                            variant="outlined"
                            value={selectedClient.nomutilisateur}
                            sx={{ width: '15rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedClient({ ...selectedClient, nomutilisateur: e.target.value })}
                        />
                        <TextField
                            label="Mot de passe"
                            variant="outlined"
                            type='password'
                            value={selectedClient.motdepasse}
                            sx={{ width: '15rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedClient({ ...selectedClient, motdepasse: e.target.value })}
                        />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'row', marginTop: '1rem' }}>
                        <Button color="error" variant="outlined" sx={{ marginRight: '1rem', fontSize: '1rem' }}>
                            supprimer
                        </Button>
                        <Button variant="contained" onClick={updateClient} sx={{ fontSize: '1rem' }}>
                            mettre à jour
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
            <Snackbar 
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} 
                open={snackbarOpen} 
                autoHideDuration={5000} 
                onClose={handleCloseSnackbar}
            >
                <Alert
                    onClose={handleCloseSnackbar}
                    severity={snackbarSeverity}
                    sx={{ width: '100%' }}
                >
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </div>
    )
}
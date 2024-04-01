import React, { useEffect, useState } from 'react';
import axios from 'axios';

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import CardActionArea from '@mui/material/CardActionArea';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import ModeEditIcon from '@mui/icons-material/ModeEdit';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import TextField from '@mui/material/TextField';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import CloseIcon from '@mui/icons-material/Close';

export function EmployeeManageChains({ userNas }) {

    const [chains, setChains] = useState([]);
    const [EditDialogOpen, setEditDialogOpen] = useState(false);
    const [CreationDialogOpen, setCreationDialogOpen] = useState(false);
    const [selectedChain, setSelectedChain] = useState({ emails: [], telephones: [] });
    const [newChain, setNewChain] = useState({ emails: [null], telephones: [null], nombrehotels: 0 });
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [existingChainNames, setExistingChainNames] = useState([]);

    useEffect(() => {
        getChains();
    }, []);

    // Get all existing chains & their associated emails/telephones in an array
    async function getChains() {
        try {
            const response = await axios.get('/employe/touteschaines');

            const existingNames = response.data.map(item => item.nomchaine);
            setExistingChainNames(existingNames);
            setChains(response.data);
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async function updateChain() {
        if (!validateEmails()) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Veuillez remplir tous les champs de courriels.");
            setSnackbarOpen(true);
        } else if (!validateTelephones()) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Veuillez remplir tous les champs de téléphones.");
            setSnackbarOpen(true);
        } else if (selectedChain.nomchaine !== selectedChain.originalChainName && existingChainNames.includes(selectedChain.nomchaine)) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Le nom de la chaîne est déjà pris.");
            setSnackbarOpen(true);
        } else {
            try {
                await axios.put('/employe/miseajourchaine', {
                    ancienNomChaine: selectedChain.originalChainName,
                    nomChaine: selectedChain.nomchaine,
                    adresseBureauxCentraux: selectedChain.adressebureauxcentraux,
                    courriels: selectedChain.emails,
                    telephones: selectedChain.telephones
                });

                getChains();
                setSnackbarSeverity('success');
                setSnackbarMessage("Mise à jour réussie de la chaîne.");
                setSnackbarOpen(true)
                setEditDialogOpen(false);
            } catch (error) {
                console.error(error);
                setSnackbarSeverity('error');
                setSnackbarMessage("Erreur avec la mise à jour de la chaîne.");
                setSnackbarOpen(true)
            }
        }
    }

    async function deleteChain() {
        try {
            await axios.delete('/employe/supprimerchaine', {
                data: {
                    nomChaine: selectedChain.nomchaine
                }
            });

            getChains();
            setSnackbarSeverity('success');
            setSnackbarMessage("Chaîne supprimée avec succès.");
            setSnackbarOpen(true)
            setEditDialogOpen(false);
        } catch (error) {
            console.error(error);
            setSnackbarSeverity('error');
            setSnackbarMessage("Erreur avec la suppression de la chaîne.");
            setSnackbarOpen(true)
        }
    }

    async function createChain() {
        if (!newChain.nomchaine || !newChain.adressebureauxcentraux || newChain.nombrehotels !== 0) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Veuillez remplir tous les champs.");
            setSnackbarOpen(true);
        } else if (existingChainNames.includes(newChain.nomchaine)) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Le nom de chaîne fourni existe déjà.");
            setSnackbarOpen(true);
        } else {
            try {
                await axios.post('/employe/nouvellechaine', {
                    nomChaine: newChain.nomchaine,
                    nombreHotels: newChain.nombrehotels,
                    adresseBureauxCentraux: newChain.adressebureauxcentraux,
                    courriels: newChain.emails,
                    telephones: newChain.telephones
                });

                setNewChain({ nomchaine: "", adressebureauxcentraux: "", emails: [null], telephones: [null], nombrehotels: 0 });
                setSnackbarSeverity('success');
                setSnackbarMessage("Chaîne créée avec succès.");
                setSnackbarOpen(true)
                setCreationDialogOpen(false);
                getChains();
            } catch (error) {
                console.error(error);
                setSnackbarSeverity('error');
                setSnackbarMessage("Erreur avec la création de la chaîne.");
                setSnackbarOpen(true)
            }
        }
    }

    const handlePencilClick = async (chain) => {
        setSelectedChain({
            ...chain,
            originalChainName: chain.nomchaine,
        }); // Store original values
        setEditDialogOpen(true);
    }

    const handleCreationClick = async () => {
        setCreationDialogOpen(true);
    }

    const handleEditDialogClose = () => {
        setEditDialogOpen(false);
    }

    const handleCreationDialogClose = () => {
        setCreationDialogOpen(false);
    }

    const handleCloseSnackbar = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }

        setSnackbarOpen(false);
    };

    // Emails
    const handleEmailChange = (value, index) => {
        const updatedEmails = [...selectedChain.emails];
        updatedEmails[index] = value;
        setSelectedChain((prevChain) => ({
            ...prevChain,
            emails: updatedEmails,
        }));
    };

    const handleAddEmail = () => {
        setSelectedChain((prevChain) => ({
            ...prevChain,
            emails: [...prevChain.emails, ""],
        }));
    };

    const handleDeleteEmail = (index) => {
        setSelectedChain((prevChain) => ({
            ...prevChain,
            emails: prevChain.emails.filter((_, i) => i !== index),
        }));
    };

    const validateEmails = () => {
        if (!selectedChain.emails || selectedChain.emails[0] === null) {
            return false;
        }

        return selectedChain.emails.every(email => email.trim() !== '');
    };

    // Telephones
    const handleTelephoneChange = (value, index) => {
        const updatedTelephones = [...selectedChain.telephones];
        updatedTelephones[index] = value;
        setSelectedChain((prevChain) => ({
            ...prevChain,
            telephones: updatedTelephones,
        }));
    };

    const handleAddTelephone = () => {
        setSelectedChain((prevChain) => ({
            ...prevChain,
            telephones: [...prevChain.telephones, ""],
        }));
    };

    const handleDeleteTelephone = (index) => {
        setSelectedChain((prevChain) => ({
            ...prevChain,
            telephones: prevChain.telephones.filter((_, i) => i !== index),
        }));
    };

    const validateTelephones = () => {
        if (!selectedChain.telephones || selectedChain.telephones[0] === null) {
            return false;
        }

        return selectedChain.telephones.every(telephone => telephone.trim() !== '');
    };

    // New chain emails
    const handleNewEmailChange = (value, index) => {
        const updatedEmails = [...newChain.emails];
        updatedEmails[index] = value;
        setNewChain((prevChain) => ({
            ...prevChain,
            emails: updatedEmails,
        }));
    };

    const handleAddNewEmail = () => {
        setNewChain((prevChain) => ({
            ...prevChain,
            emails: [...prevChain.emails, ""],
        }));
    };

    const handleDeleteNewEmail = (index) => {
        setNewChain((prevChain) => ({
            ...prevChain,
            emails: prevChain.emails.filter((_, i) => i !== index),
        }));
    };

    // New chain telephones
    const handleNewTelephoneChange = (value, index) => {
        const updatedTelephones = [...newChain.telephones];
        updatedTelephones[index] = value;
        setNewChain((prevChain) => ({
            ...prevChain,
            telephones: updatedTelephones,
        }));
    };

    const handleAddNewTelephone = () => {
        setNewChain((prevChain) => ({
            ...prevChain,
            telephones: [...prevChain.telephones, ""],
        }));
    };

    const handleDeleteNewTelephone = (index) => {
        setNewChain((prevChain) => ({
            ...prevChain,
            telephones: prevChain.telephones.filter((_, i) => i !== index),
        }));
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="title" style={{ marginBottom: '1rem' }}>Gérer les chaînes</div>
            <div style={{
                marginBottom: '3rem',
                display: 'flex',
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'center'
            }}>
                <Card
                    sx={{
                        margin: '1rem',
                        textAlign: 'start',
                        minWidth: '30rem',
                        maxWidth: 'fit-content',
                        backgroundColor: '#f0f0f0',
                        display: 'flex',
                        flexDirection: 'column'
                    }}
                >
                    <CardActionArea sx={{ width: 'auto', height: '100%' }} onClick={handleCreationClick}>
                        <CardContent>
                            <Typography style={{ color: '#888888', textAlign: 'center' }} variant='h2'>
                                +
                            </Typography>
                            <Typography style={{ color: '#888888', textAlign: 'center' }} variant='h6'>
                                Nouvel chaîne
                            </Typography>
                        </CardContent>
                    </CardActionArea>
                </Card>
                {chains.map((chain) => (
                    <Card
                        key={[chain.nomchaine]}
                        sx={{
                            margin: '1rem',
                            textAlign: 'start',
                            minWidth: '30rem',
                            maxWidth: 'fit-content',
                            display: 'flex',
                            flexDirection: 'column'
                        }}

                    >
                        <CardActions sx={{ marginLeft: 'auto', marginBottom: '-3.5rem' }}>
                            <IconButton onClick={() => handlePencilClick(chain)}>
                                <ModeEditIcon />
                            </IconButton>
                        </CardActions>
                        <CardContent>
                            <Typography sx={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>
                                Nom: {chain.nomchaine}
                            </Typography>
                            <Typography>
                                Nombre d'hôtels: {chain.nombrehotels}
                            </Typography>
                            <Typography>
                                Adresse des bureaux centraux:
                                <div>
                                    {chain.adressebureauxcentraux}
                                </div>
                            </Typography>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Dialog for updating chain details */}
            <Dialog
                fullWidth
                maxWidth={"md"}
                open={EditDialogOpen}
                onClose={handleEditDialogClose}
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
                        Modifier info chambre
                    </Typography>
                    <div>
                        <TextField
                            label="Nom du chaîne"
                            variant="outlined"
                            value={selectedChain.nomchaine}
                            sx={{ width: '30rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedChain({ ...selectedChain, nomchaine: e.target.value })}
                        />
                        <TextField
                            label="Nombre de chambres"
                            variant="outlined"
                            value={selectedChain.nombrehotels}
                            disabled
                            sx={{ width: '9rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedChain({ ...selectedChain, nombrehotels: e.target.value })}
                        >
                        </TextField>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'row' }}>
                        <TextField
                            label="Adresse des bureaux centraux"
                            variant="outlined"
                            SelectProps={{ native: true }}
                            value={selectedChain.adressebureauxcentraux}
                            sx={{ width: '40rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedChain({ ...selectedChain, adressebureauxcentraux: e.target.value })}
                        >
                        </TextField>
                    </div>
                    <div>
                        {/* Display existing emails */}
                        <Typography sx={{ margin: '1rem 0 0.5rem 0' }}>
                            Courriels
                        </Typography>
                        {selectedChain.emails.map((email, index) => (
                            <div>
                                <TextField
                                    key={index}
                                    variant="outlined"
                                    value={email}
                                    sx={{ width: '40rem', marginBottom: '0.5rem' }}
                                    onChange={(e) => handleEmailChange(e.target.value, index)}
                                />
                                <IconButton
                                    onClick={() => handleDeleteEmail(index)}
                                >
                                    <CloseIcon />
                                </IconButton>
                            </div>
                        ))}
                        <Button
                            onClick={handleAddEmail}
                            variant="outlined"
                            sx={{ marginBottom: '1rem' }}
                        >
                            Ajouter courriel
                        </Button>
                    </div>
                    <div>
                        {/* Display existing telephones */}
                        <Typography sx={{ margin: '1rem 0 0.5rem 0' }}>
                            Téléphones
                        </Typography>
                        {selectedChain.telephones.map((telephone, index) => (
                            <div>
                                <TextField
                                    key={index}
                                    variant="outlined"
                                    value={telephone}
                                    sx={{ width: '40rem', marginBottom: '0.5rem' }}
                                    onChange={(e) => handleTelephoneChange(e.target.value, index)}
                                />
                                <IconButton
                                    onClick={() => handleDeleteTelephone(index)}
                                >
                                    <CloseIcon />
                                </IconButton>
                            </div>
                        ))}
                        <Button
                            onClick={handleAddTelephone}
                            variant="outlined"
                            sx={{ marginBottom: '1rem' }}
                        >
                            Ajouter téléphone
                        </Button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'row', marginTop: '1rem' }}>
                        <Button
                            color="error"
                            onClick={deleteChain}
                            variant="outlined"
                            sx={{ marginRight: '1rem', fontSize: '1rem' }}
                        >
                            supprimer
                        </Button>
                        <Button
                            variant="contained"
                            onClick={updateChain}
                            sx={{ fontSize: '1rem' }}
                        >
                            mettre à jour
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Dialog for creating new chain */}
            <Dialog
                fullWidth
                maxWidth={"md"}
                open={CreationDialogOpen}
                onClose={handleCreationDialogClose}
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
                        Créer nouvel chambre
                    </Typography>
                    <div>
                        <TextField
                            label="Nom du chaîne"
                            variant="outlined"
                            value={newChain.nomchaine}
                            sx={{ width: '30rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setNewChain({ ...newChain, nomchaine: e.target.value })}
                        />
                        <TextField
                            label="Nombre de chambres"
                            variant="outlined"
                            value={newChain.nombrehotels}
                            disabled
                            sx={{ width: '9rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setNewChain({ ...newChain, nombrehotels: e.target.value })}
                        >
                        </TextField>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'row' }}>
                        <TextField
                            label="Adresse des bureaux centraux"
                            variant="outlined"
                            SelectProps={{ native: true }}
                            value={newChain.adressebureauxcentraux}
                            sx={{ width: '40rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setNewChain({ ...newChain, adressebureauxcentraux: e.target.value })}
                        >
                        </TextField>
                    </div>
                    <div>
                        {/* Emails */}
                        <Typography sx={{ margin: '1rem 0 0.5rem 0' }}>
                            Courriels
                        </Typography>
                        {newChain.emails.map((email, index) => (
                            <div>
                                <TextField
                                    key={index}
                                    variant="outlined"
                                    value={email}
                                    sx={{ width: '40rem', marginBottom: '0.5rem' }}
                                    onChange={(e) => handleNewEmailChange(e.target.value, index)}
                                />
                                <IconButton
                                    onClick={() => handleDeleteNewEmail(index)}
                                >
                                    <CloseIcon />
                                </IconButton>
                            </div>
                        ))}
                        <Button
                            onClick={handleAddNewEmail}
                            variant="outlined"
                            sx={{ marginBottom: '1rem' }}
                        >
                            Ajouter courriel
                        </Button>
                    </div>
                    <div>
                        {/* Telephones */}
                        <Typography sx={{ margin: '1rem 0 0.5rem 0' }}>
                            Téléphones
                        </Typography>
                        {newChain.telephones.map((telephone, index) => (
                            <div>
                                <TextField
                                    key={index}
                                    variant="outlined"
                                    value={telephone}
                                    sx={{ width: '40rem', marginBottom: '0.5rem' }}
                                    onChange={(e) => handleNewTelephoneChange(e.target.value, index)}
                                />
                                <IconButton
                                    onClick={() => handleDeleteNewTelephone(index)}
                                >
                                    <CloseIcon />
                                </IconButton>
                            </div>
                        ))}
                        <Button
                            onClick={handleAddNewTelephone}
                            variant="outlined"
                            sx={{ marginBottom: '1rem' }}
                        >
                            Ajouter téléphone
                        </Button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'row', marginTop: '1rem' }}>
                        <Button
                            variant="contained"
                            onClick={createChain}
                            sx={{ fontSize: '1rem' }}
                        >
                            CRÉER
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
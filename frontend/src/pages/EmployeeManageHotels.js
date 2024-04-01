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

export function EmployeeManageHotels({ userNas }) {
    const [hotels, setHotels] = useState([]);
    const [EditDialogOpen, setEditDialogOpen] = useState(false);
    const [CreationDialogOpen, setCreationDialogOpen] = useState(false);
    const [selectedHotel, setSelectedHotel] = useState({ numerostelephone: [] });
    const [newHotel, setNewHotel] = useState({ nombrechambres: 0, nasgestionnaire: '', nomchaine: '', numerostelephone: [null] });
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [nonManagerEmployees, setNonManagerEmployees] = useState([]);
    const [existingHotelNames, setExistingHotelNames] = useState([]);
    const [existingHotelEmails, setExistingHotelEmails] = useState([]);
    const [chains, setChains] = useState([]);

    useEffect(() => {
        getHotels();
        getNonManagerEmployees();
        getChains();
    }, []);

    useEffect(() => {
        if (chains.length > 0) {
            setNewHotel(prevHotel => ({
                ...prevHotel,
                nomchaine: chains[0].nomchaine
            }));
        }
    }, [chains]);

    useEffect(() => {
        if (nonManagerEmployees.length > 0) {
            setNewHotel(prevHotel => ({
                ...prevHotel,
                nasgestionnaire: nonManagerEmployees[0].nas
            }));
        }
    }, [nonManagerEmployees]);

    // Get all existing hotels
    async function getHotels() {
        try {
            const response = await axios.get('/employe/toushotels');
            setHotels(response.data);

            const hotelNames = response.data.map(hotel => hotel.nomhotel);
            setExistingHotelNames(hotelNames);

            const hotelEmails = response.data.map(hotel => hotel.courriel);
            setExistingHotelEmails(hotelEmails);
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    // Get all non-manager employees in system
    async function getNonManagerEmployees() {
        try {
            const response = await axios.get('/employe/tousemployes', {});
            const nonManagers = response.data.filter(employee => employee.poste !== 'gestionnaire');
            setNonManagerEmployees(nonManagers);
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    // Get all chains
    async function getChains() {
        try {
            const response = await axios.get('/chaines', {});
            setChains(response.data);
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async function updateHotel() {
        if (selectedHotel.nomhotel !== selectedHotel.originalHotelName && existingHotelNames.includes(selectedHotel.nomhotel)) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Ce nom d'hôtel est déjà pris.");
            setSnackbarOpen(true);
        } else if (selectedHotel.courriel !== selectedHotel.originalEmail && existingHotelEmails.includes(selectedHotel.courriel)) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Ce courriel est déjà pris.");
            setSnackbarOpen(true);
        } else if (!validateTelephones()) { 
            setSnackbarSeverity('error');
            setSnackbarMessage("Veuillez remplir tous les champs de téléphones.");
            setSnackbarOpen(true);
        } else {
            try {
                await axios.put('/employe/miseajourhotel', {
                    ancienNomHotel: selectedHotel.originalHotelName,
                    nomHotel: selectedHotel.nomhotel,
                    nomChaine: selectedHotel.nomchaine,
                    classification: selectedHotel.classification,
                    adresse: selectedHotel.adresse,
                    courriel: selectedHotel.courriel,
                    numerosTelephone: selectedHotel.numerostelephone
                });

                getHotels();

                setSnackbarSeverity('success');
                setSnackbarMessage("Mise à jour réussie de l'hôtel.");
                setSnackbarOpen(true)
                setEditDialogOpen(false);
            } catch (error) {
                console.error(error);
                setSnackbarSeverity('error');
                setSnackbarMessage("Erreur avec la mise à jour de l'hôtel.");
                setSnackbarOpen(true)
            }
        }
    }

    async function deleteHotel() {
        try {
            await axios.delete('/employe/supprimerhotel', {
                data: {
                    nomHotel: selectedHotel.nomhotel,
                    nasGestionnaire: selectedHotel.nasgestionnaire
                }
            });

            getHotels();
            getNonManagerEmployees();
            setSnackbarSeverity('success');
            setSnackbarMessage("Hôtel supprimé avec succès.");
            setSnackbarOpen(true)
            setEditDialogOpen(false);
        } catch (error) {
            console.error(error);
            setSnackbarSeverity('error');
            setSnackbarMessage("Erreur avec la suppression de l'hôtel.");
            setSnackbarOpen(true)
        }
    }

    async function createHotel() {
        if (!newHotel.nomhotel || !newHotel.nomchaine || !newHotel.classification || !newHotel.adresse ||
            !newHotel.courriel || newHotel.nombrechambres !== 0 || !newHotel.nasgestionnaire) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Veuillez remplir tous les champs.");
            setSnackbarOpen(true);
        } else if (existingHotelNames.includes(newHotel.nomhotel)) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Le nom d'hôtel fourni existe déjà.");
            setSnackbarOpen(true);
        } else if (existingHotelEmails.includes(newHotel.courriel)) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Le courriel fourni existe déjà.");
            setSnackbarOpen(true);
        } else if (!validateNewTelephones()) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Veuillez remplir tous les champs de téléphones.");
            setSnackbarOpen(true);
        } else {
            try {
                await axios.post('/employe/nouvelhotel', {
                    nomHotel: newHotel.nomhotel,
                    nomChaine: newHotel.nomchaine,
                    classification: newHotel.classification,
                    adresse: newHotel.adresse,
                    courriel: newHotel.courriel,
                    nombreChambres: 0,
                    nasGestionnaire: newHotel.nasgestionnaire, 
                    numerosTelephone: newHotel.numerostelephone
                });

                setNewHotel({ 
                    nomHotel: "",
                    nombrechambres: 0, 
                    nasgestionnaire: '', 
                    nomchaine: '', 
                    numerostelephone: [null] 
                });
                setSnackbarSeverity('success');
                setSnackbarMessage("Hôtel créé avec succès.");
                setSnackbarOpen(true)
                setCreationDialogOpen(false);
                getNonManagerEmployees();
                getHotels();
            } catch (error) {
                console.error(error);
                setSnackbarSeverity('error');
                setSnackbarMessage("Erreur avec la création de l'employé.");
                setSnackbarOpen(true)
            }
        }
    }

    const handlePencilClick = async (hotel) => {
        setSelectedHotel({
            ...hotel,
            originalHotelName: hotel.nomhotel,
            originalEmail: hotel.courriel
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

    // Telephones
    const handleTelephoneChange = (value, index) => {
        const updatedTelephones = [...selectedHotel.numerostelephone];
        updatedTelephones[index] = value;
        setSelectedHotel((prevHotel) => ({
            ...prevHotel,
            numerostelephone: updatedTelephones,
        }));
    };

    const handleAddTelephone = () => {
        setSelectedHotel((prevHotel) => ({
            ...prevHotel,
            numerostelephone: [...prevHotel.numerostelephone, ""],
        }));
    };

    const handleDeleteTelephone = (index) => {
        setSelectedHotel((prevHotel) => ({
            ...prevHotel,
            numerostelephone: prevHotel.numerostelephone.filter((_, i) => i !== index),
        }));
    };

    const validateTelephones = () => {
        if (!selectedHotel.numerostelephone || selectedHotel.numerostelephone[0] === null) {
            return false;
        }

        return selectedHotel.numerostelephone.every(telephone => telephone.trim() !== '');
    };

    // New Telephones
    const handleNewTelephoneChange = (value, index) => {
        const updatedTelephones = [...newHotel.numerostelephone];
        updatedTelephones[index] = value;
        setNewHotel((prevHotel) => ({
            ...prevHotel,
            numerostelephone: updatedTelephones,
        }));
    };

    const handleAddNewTelephone = () => {
        setNewHotel((prevHotel) => ({
            ...prevHotel,
            numerostelephone: [...prevHotel.numerostelephone, ""],
        }));
    };

    const handleDeleteNewTelephone = (index) => {
        setNewHotel((prevHotel) => ({
            ...prevHotel,
            numerostelephone: prevHotel.numerostelephone.filter((_, i) => i !== index),
        }));
    };

    const validateNewTelephones = () => {
        if (!newHotel.numerostelephone || newHotel.numerostelephone[0] === null) {
            return false;
        }

        return newHotel.numerostelephone.every(telephone => telephone.trim() !== '');
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="title" style={{ marginBottom: '1rem' }}>Gérer les hôtels</div>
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
                                Nouvel hôtel
                            </Typography>
                        </CardContent>
                    </CardActionArea>
                </Card>
                {hotels.map((hotel) => (
                    <Card
                        key={hotel.nomhotel}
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
                            <IconButton onClick={() => handlePencilClick(hotel)}>
                                <ModeEditIcon />
                            </IconButton>
                        </CardActions>
                        <CardContent>
                            <Typography>
                                Chaîne Hotelière: {hotel.nomchaine}
                            </Typography>
                            <Typography sx={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>
                                Nom: {hotel.nomhotel}
                            </Typography>
                            <Typography>
                                Classification: {hotel.classification}
                            </Typography>
                            <Typography>
                                Adresse: {hotel.adresse}
                            </Typography>
                            <Typography>
                                Courriel: {hotel.courriel}
                            </Typography>
                            <Typography>
                                Nombre de chambres: {hotel.nombrechambres}
                            </Typography>
                            <Typography>
                                Gestionnaire: {hotel.nasgestionnaire}
                            </Typography>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Dialog for updating hotel details */}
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
                        Modifier info hôtel
                    </Typography>
                    <div>
                        <TextField
                            label="Nom d'hôtel"
                            variant="outlined"
                            value={selectedHotel.nomhotel}
                            sx={{ width: '16rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedHotel({ ...selectedHotel, nomhotel: e.target.value })}
                        />
                        <TextField
                            select
                            label="Chaîne hôtelière"
                            variant="outlined"
                            value={selectedHotel.nomchaine}
                            SelectProps={{ native: true }}
                            sx={{ width: '15rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedHotel({ ...selectedHotel, nomchaine: e.target.value })}
                        >
                            {chains.map((option) => (
                                <option key={option.nomchaine} value={option.nomchaine}>
                                    {option.nomchaine}
                                </option>
                            ))}
                        </TextField>
                        <TextField
                            label="Classification"
                            variant="outlined"
                            type="number"
                            value={selectedHotel.classification}
                            inputProps={{ min: 1, max: 5 }}
                            sx={{ width: '7rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedHotel({ ...selectedHotel, classification: e.target.value })}
                        />
                        <TextField
                            label="Adresse"
                            variant="outlined"
                            value={selectedHotel.adresse}
                            sx={{ width: '40rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedHotel({ ...selectedHotel, adresse: e.target.value })}
                        />
                    </div>
                    <div>
                        <TextField
                            label="Courriel"
                            variant="outlined"
                            value={selectedHotel.courriel}
                            sx={{ width: '15rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedHotel({ ...selectedHotel, courriel: e.target.value })}
                        />
                        <TextField
                            label="Nombre de chambres"
                            variant="outlined"
                            disabled
                            value={selectedHotel.nombrechambres}
                            sx={{ width: '9rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedHotel({ ...selectedHotel, nombrechambres: e.target.value })}
                        />
                        <TextField
                            label="Gestionnaire"
                            variant="outlined"
                            disabled
                            value={selectedHotel.nasgestionnaire}
                            sx={{ width: '14rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedHotel({ ...selectedHotel, nasgestionnaire: e.target.value })}
                        />
                    </div>
                    <div>
                        {/* Display existing telephones */}
                        <Typography sx={{ margin: '1rem 0 0.5rem 0' }}>
                            Numéros Téléphones
                        </Typography>
                        {selectedHotel.numerostelephone.map((telephone, index) => (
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
                    <Typography>
                        Le nombre de chambres ne peut pas être modifié manuellement, seulement 
                        en ajoutant ou supprimant des chambres à l'hôtel.
                    </Typography>
                    <div style={{ display: 'flex', flexDirection: 'row', marginTop: '1rem' }}>
                        <Button
                            color="error"
                            onClick={deleteHotel}
                            variant="outlined"
                            sx={{ marginRight: '1rem', fontSize: '1rem' }}
                        >
                            supprimer
                        </Button>
                        <Button
                            variant="contained"
                            onClick={updateHotel}
                            sx={{ fontSize: '1rem' }}
                        >
                            mettre à jour
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Dialog for creating new hotel */}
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
                        Créer nouvel hôtel
                    </Typography>
                    <div>
                        <TextField
                            label="Nom hôtel"
                            variant="outlined"
                            value={newHotel.nomhotel}
                            sx={{ width: '20rem', margin: '0 1rem 1rem 0' }}
                            error={existingHotelNames.includes(newHotel.nomhotel)}
                            helperText={existingHotelNames.includes(newHotel.nomhotel) ? 'Ce nom est déjà pris.' : ''}
                            onChange={(e) => setNewHotel({ ...newHotel, nomhotel: e.target.value })}
                        />
                        <TextField
                            select
                            label="Chaîne"
                            variant="outlined"
                            value={newHotel.nomchaine}
                            SelectProps={{ native: true }}
                            sx={{ width: '19rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setNewHotel({ ...newHotel, nomchaine: e.target.value })}
                        >
                            {chains.map((option) => (
                                <option key={option.nomchaine} value={option.nomchaine}>
                                    {option.nomchaine}
                                </option>
                            ))}
                        </TextField>
                        <TextField
                            label="Adresse"
                            variant="outlined"
                            value={newHotel.adresse}
                            sx={{ width: '40rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setNewHotel({ ...newHotel, adresse: e.target.value })}
                        />
                    </div>
                    <div>
                        <TextField
                            label="Classification"
                            variant="outlined"
                            type="number"
                            value={newHotel.classification}
                            inputProps={{ min: 1, max: 5 }}
                            sx={{ width: '8rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setNewHotel({ ...newHotel, classification: e.target.value })}
                        />
                        <TextField
                            label="Courriel"
                            variant="outlined"
                            value={newHotel.courriel}
                            sx={{ width: '21rem', margin: '0 1rem 1rem 0' }}
                            error={newHotel.courriel && existingHotelEmails.includes(newHotel.courriel.toLowerCase())}
                            helperText={newHotel.courriel && existingHotelEmails.includes(newHotel.courriel.toLowerCase()) ? 'Ce courriel est déjà pris.' : ''}
                            onChange={(e) => setNewHotel({ ...newHotel, courriel: e.target.value })}
                        />
                        <TextField
                            label="Nombre de chambres"
                            variant="outlined"
                            value={newHotel.nombrechambres}
                            disabled
                            sx={{ width: '9rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setNewHotel({ ...newHotel, nombrechambres: e.target.value })}
                        />
                    </div>
                    <div>
                        <TextField
                            select
                            label="Gestionnaire"
                            variant="outlined"
                            value={newHotel.nasgestionnaire}
                            SelectProps={{ native: true }}
                            sx={{ width: '40rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setNewHotel({ ...newHotel, nasgestionnaire: e.target.value })}
                        >
                            {nonManagerEmployees
                                .map((option) => (
                                    <option key={option.nas} value={option.nas}>
                                        {option.nas} - {option.prenom} {option.nomfamille} ({option.poste}, {option.nomhotel ? option.nomhotel : "AUCUN"})
                                    </option>
                                ))}
                        </TextField>
                    </div>
                    <div>
                        {/* Display telephones */}
                        <Typography sx={{ margin: '1rem 0 0.5rem 0' }}>
                            Numéros Téléphones
                        </Typography>
                        {newHotel.numerostelephone.map((telephone, index) => (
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
                    <Typography>
                        Le nombre de chambres ne peut pas être modifié manuellement, seulement 
                        en ajoutant ou supprimant des chambres à l'hôtel après sa création.
                    </Typography>
                    <div style={{ display: 'flex', flexDirection: 'row', marginTop: '1rem' }}>
                        <Button
                            variant="contained"
                            onClick={createHotel}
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
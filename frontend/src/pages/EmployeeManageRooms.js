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
import Checkbox from '@mui/material/Checkbox';
import CloseIcon from '@mui/icons-material/Close';

export function EmployeeManageRooms({ userNas }) {
    const views = ['MONTAGNE', 'MER', 'AUCUN'];

    const [rooms, setRooms] = useState([]);
    const [EditDialogOpen, setEditDialogOpen] = useState(false);
    const [CreationDialogOpen, setCreationDialogOpen] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState({ commodities: [], problems: [] });
    const [newRoom, setNewRoom] = useState({ 
        peutetreetendue: false, commodities: [null], problems: [null], vue: 'MONTAGNE'
    });
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [existingHotelRoomNums, setExistingHotelRoomNums] = useState([]);
    const [hotels, setHotels] = useState([]);

    useEffect(() => {
        getRooms();
        getHotelNames();
    }, []);

    useEffect(() => {
        if (hotels.length > 0) {
            setNewRoom(prevRoom => ({
                ...prevRoom,
                nomhotel: hotels[0].nomhotel
            }));
        }
    }, [hotels]);

    // Get all existing rooms
    async function getRooms() {
        try {
            const response = await axios.get('/employe/touteschambres');
            setRooms(response.data);

        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async function getExistingHotelRoomNumbers() {
        console.log(newRoom.nomhotel)
        try {
            const response = await axios.get('/employe/numerosdhotel', {
                params: {
                    nomHotel: newRoom.nomhotel
                }
            });
            return response.data;

        } catch (error) {
            console.error(error);
            setSnackbarSeverity('error');
            setSnackbarMessage("Erreur avec l'obtention des numéros de chambres.");
            setSnackbarOpen(true)
        }
    }

    // Get all chains
    async function getHotelNames() {
        try {
            const response = await axios.get('/employe/toushotels', {});
            console.log(response.data)
            setHotels(response.data);
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async function updateRoom() {
        if (!validateCommodities()) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Veuillez remplir tous les champs de commodités.");
            setSnackbarOpen(true);
        } else if (!validateProblems()) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Veuillez remplir tous les champs de problème.");
            setSnackbarOpen(true);
        } else {
            try {
                await axios.put('/employe/miseajourchambre', {
                    numero: selectedRoom.numero,
                    nomHotel: selectedRoom.nomhotel,
                    prix: selectedRoom.prix,
                    capacite: selectedRoom.capacite,
                    vue: selectedRoom.vue,
                    peutEtreEtendue: selectedRoom.peutetreetendue,
                    commodites: selectedRoom.commodities,
                    problemes: selectedRoom.problems
                });
    
                getRooms();
    
                setSnackbarSeverity('success');
                setSnackbarMessage("Mise à jour réussie de la chambre.");
                setSnackbarOpen(true)
                setEditDialogOpen(false);
            } catch (error) {
                console.error(error);
                setSnackbarSeverity('error');
                setSnackbarMessage("Erreur avec la mise à jour de la chambre.");
                setSnackbarOpen(true)
            }
        }
    }

    async function deleteRoom() {
        try {
            await axios.delete('/employe/supprimerchambre', {
                data: {
                    numero: selectedRoom.numero,
                    nomHotel: selectedRoom.nomhotel
                }
            });

            getRooms();
            setSnackbarSeverity('success');
            setSnackbarMessage("Chambre supprimé avec succès.");
            setSnackbarOpen(true)
            setEditDialogOpen(false);
        } catch (error) {
            console.error(error);
            setSnackbarSeverity('error');
            setSnackbarMessage("Erreur avec la suppression de la chambre.");
            setSnackbarOpen(true)
        }
    }

    async function createRoom() {
        console.log(newRoom)

        const existingHotelRoomNumbers = await getExistingHotelRoomNumbers();
        const roomNumbers = existingHotelRoomNumbers.map(room => room.numero);
        console.log(roomNumbers);
        console.log(roomNumbers.includes(parseInt(newRoom.numero)))

        if (!newRoom.numero || !newRoom.nomhotel || !newRoom.prix || !newRoom.capacite ||
            !newRoom.vue) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Veuillez remplir tous les champs.");
            setSnackbarOpen(true);
        } else if (roomNumbers.includes(parseInt(newRoom.numero))) {
            console.log("roomNumbers.includes(parseInt(newRoom.numero))")
            setSnackbarSeverity('error');
            setSnackbarMessage("Le numéro de chambre fourni existe déjà.");
            setSnackbarOpen(true);
        } else {
            try {
                const hotel = await axios.post('/employe/nouvelchambre', {
                    numero: newRoom.numero,
                    nomHotel: newRoom.nomhotel,
                    prix: newRoom.prix,
                    capacite: newRoom.capacite,
                    vue: newRoom.vue,
                    peutEtreEtendue: newRoom.peutetreetendue,
                    commodites: newRoom.commodities,
                    problemes: newRoom.problems
                });

                setNewRoom({ numero: "", prix: "", capacite: "", peutetreetendue: false, commodities: [null], problems: [null], vue: 'MONTAGNE' });
                setSnackbarSeverity('success');
                setSnackbarMessage("Chambre créée avec succès.");
                setSnackbarOpen(true)
                setCreationDialogOpen(false);
                getRooms();
            } catch (error) {
                console.error(error);
                setSnackbarSeverity('error');
                setSnackbarMessage("Erreur avec la création de la chambre.");
                setSnackbarOpen(true)
            }
        }
    }

    const handlePencilClick = async (room) => {
        setSelectedRoom({
            ...room,
            originalRoomNumber: room.numero,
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

    // Commodities
    const handleCommodityChange = (value, index) => {
        const updatedCommodities = [...selectedRoom.commodities];
        updatedCommodities[index] = value;
        setSelectedRoom((prevRoom) => ({
            ...prevRoom,
            commodities: updatedCommodities,
        }));
    };

    const handleAddCommodity = () => {
        setSelectedRoom((prevRoom) => ({
            ...prevRoom,
            commodities: [...prevRoom.commodities, ""],
        }));
    };

    const handleDeleteCommodity = (index) => {
        setSelectedRoom((prevRoom) => ({
            ...prevRoom,
            commodities: prevRoom.commodities.filter((_, i) => i !== index),
        }));
    };

    const validateCommodities = () => {
        if (!selectedRoom.commodities || selectedRoom.commodities[0] === null) {
            return false;
        }

        return selectedRoom.commodities.every(commodity => commodity.trim() !== '');
    };

    // Problems
    const handleProblemChange = (value, index) => {
        const updatedProblems = [...selectedRoom.problems];
        updatedProblems[index] = value;
        setSelectedRoom((prevRoom) => ({
            ...prevRoom,
            problems: updatedProblems,
        }));
    };

    const handleAddProblem = () => {
        setSelectedRoom((prevRoom) => ({
            ...prevRoom,
            problems: [...prevRoom.problems, ""],
        }));
    };

    const handleDeleteProblem = (index) => {
        setSelectedRoom((prevRoom) => ({
            ...prevRoom,
            problems: prevRoom.problems.filter((_, i) => i !== index),
        }));
    };

    const validateProblems = () => {
        if (!selectedRoom.problems || selectedRoom.problems[0] === null) {
            return false;
        }

        return selectedRoom.problems.every(problem => problem.trim() !== '');
    };

    // New room commodities
const handleNewCommodityChange = (value, index) => {
    const updatedCommodities = [...newRoom.commodities];
    updatedCommodities[index] = value;
    setNewRoom((prevRoom) => ({
        ...prevRoom,
        commodities: updatedCommodities,
    }));
};

const handleAddNewCommodity = () => {
    setNewRoom((prevRoom) => ({
        ...prevRoom,
        commodities: [...prevRoom.commodities, ""],
    }));
};

const handleDeleteNewCommodity = (index) => {
    setNewRoom((prevRoom) => ({
        ...prevRoom,
        commodities: prevRoom.commodities.filter((_, i) => i !== index),
    }));
};

// New room problems
const handleNewProblemChange = (value, index) => {
    const updatedProblems = [...newRoom.problems];
    updatedProblems[index] = value;
    setNewRoom((prevRoom) => ({
        ...prevRoom,
        problems: updatedProblems,
    }));
};

const handleAddNewProblem = () => {
    setNewRoom((prevRoom) => ({
        ...prevRoom,
        problems: [...prevRoom.problems, ""],
    }));
};

const handleDeleteNewProblem = (index) => {
    setNewRoom((prevRoom) => ({
        ...prevRoom,
        problems: prevRoom.problems.filter((_, i) => i !== index),
    }));
};

    return (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="title" style={{ marginBottom: '1rem' }}>Gérer les chambres</div>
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
                                Nouvelle chambre
                            </Typography>
                        </CardContent>
                    </CardActionArea>
                </Card>
                {rooms.map((room) => (
                    <Card
                        key={[room.numero, room.nomhotel]}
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
                            <IconButton onClick={() => handlePencilClick(room)}>
                                <ModeEditIcon />
                            </IconButton>
                        </CardActions>
                        <CardContent>
                            <Typography>
                                Hotel: {room.nomhotel}
                            </Typography>
                            <Typography sx={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>
                                Numéro: {room.numero}
                            </Typography>
                            <Typography>
                                Prix: {room.prix}
                            </Typography>
                            <Typography>
                                Capacité: {room.capacite}
                            </Typography>
                            <Typography>
                                Peut être étendue: {room.peutetreetendue ? "OUI" : "NON"}
                            </Typography>
                            <Typography>
                                Vue: {room.vue}
                            </Typography>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Dialog for updating room details */}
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
                            label="Numéro"
                            variant="outlined"
                            value={selectedRoom.numero}
                            type='number'
                            sx={{ width: '8rem', margin: '0 1rem 1rem 0' }}
                            disabled
                            onChange={(e) => setSelectedRoom({ ...selectedRoom, numero: e.target.value })}
                        />
                        <TextField
                            label="Hotel"
                            variant="outlined"
                            value={selectedRoom.nomhotel}
                            disabled
                            sx={{ width: '15rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedRoom({ ...selectedRoom, nomhotel: e.target.value })}
                        >
                        </TextField>
                        <TextField
                            label="Prix"
                            variant="outlined"
                            type="number"
                            value={selectedRoom.prix}
                            inputProps={{ min: 0 }}
                            sx={{ width: '7rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedRoom({ ...selectedRoom, prix: e.target.value })}
                        />
                        <TextField
                            label="Capacité"
                            variant="outlined"
                            type="number"
                            value={selectedRoom.capacite}
                            inputProps={{ min: 1 }}
                            sx={{ width: '5rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedRoom({ ...selectedRoom, capacite: e.target.value })}
                        />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'row' }}>
                        <TextField
                            select
                            label="Vue"
                            variant="outlined"
                            SelectProps={{ native: true }}
                            value={selectedRoom.vue}
                            sx={{ width: '10rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedRoom({ ...selectedRoom, vue: e.target.value })}
                        >
                            {views.map((option) => (
                                <option key={option} value={option}>
                                    {option}
                                </option>
                            ))}
                        </TextField>
                        <div style={{ display: 'flex', flexDirection: 'row' }}>
                            <Checkbox
                                sx={{ paddingBottom: '1.5rem' }}
                                checked={selectedRoom.peutetreetendue}
                                onChange={(e) => setSelectedRoom({ ...selectedRoom, peutetreetendue: e.target.checked })}
                            />
                            <Typography sx={{ paddingTop: '1rem' }}>
                                Peut être étendue
                            </Typography>
                        </div>
                    </div>
                    <div>
                        {/* Display existing commodities */}
                        <Typography sx={{ margin: '1rem 0 0.5rem 0' }}>
                            Commodités
                        </Typography>
                        {selectedRoom.commodities.map((commodity, index) => (
                            <div>
                                <TextField
                                    key={index}
                                    variant="outlined"
                                    value={commodity}
                                    sx={{ width: '40rem', marginBottom: '0.5rem' }}
                                    onChange={(e) => handleCommodityChange(e.target.value, index)}
                                />
                                <IconButton 
                                    onClick={() => handleDeleteCommodity(index)}
                                >
                                    <CloseIcon />
                                </IconButton>
                            </div>
                        ))}
                        <Button 
                            onClick={handleAddCommodity}
                            variant="outlined"
                            sx={{ marginBottom: '1rem' }}
                        >
                            Ajouter commodité
                        </Button>
                    </div>
                    <div>
                        {/* Display existing problems */}
                        <Typography sx={{ margin: '1rem 0 0.5rem 0' }}>
                            Problèmes
                        </Typography>
                        {selectedRoom.problems.map((problem, index) => (
                            <div>
                                <TextField
                                    key={index}
                                    variant="outlined"
                                    value={problem}
                                    sx={{ width: '40rem', marginBottom: '0.5rem' }}
                                    onChange={(e) => handleProblemChange(e.target.value, index)}
                                />
                                <IconButton 
                                    onClick={() => handleDeleteProblem(index)}
                                >
                                    <CloseIcon />
                                </IconButton>
                            </div>
                        ))}
                        <Button 
                            onClick={handleAddProblem}
                            variant="outlined"
                            sx={{ marginBottom: '1rem' }}
                        >
                            Ajouter problème
                        </Button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'row', marginTop: '1rem' }}>
                        <Button
                            color="error"
                            onClick={deleteRoom}
                            variant="outlined"
                            sx={{ marginRight: '1rem', fontSize: '1rem' }}
                        >
                            supprimer
                        </Button>
                        <Button
                            variant="contained"
                            onClick={updateRoom}
                            sx={{ fontSize: '1rem' }}
                        >
                            mettre à jour
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Dialog for creating new room */}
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
                            label="Numéro"
                            variant="outlined"
                            value={newRoom.numero}
                            type='number'
                            inputProps={{ min: 1 }}
                            sx={{ width: '8rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setNewRoom({ ...newRoom, numero: e.target.value })}
                        />
                        <TextField
                            select
                            label="Hotel"
                            variant="outlined"
                            value={newRoom.nomhotel}
                            SelectProps={{ native: true }}
                            sx={{ width: '15rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setNewRoom({ ...newRoom, nomhotel: e.target.value })}
                        >
                            {hotels.map((option) => (
                                <option key={option.nomhotel} value={option.nomhotel}>
                                    {option.nomhotel}
                                </option>
                            ))}
                        </TextField>
                        <TextField
                            label="Prix"
                            variant="outlined"
                            type="number"
                            value={newRoom.prix}
                            inputProps={{ min: 0 }}
                            sx={{ width: '7rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setNewRoom({ ...newRoom, prix: e.target.value })}
                        />
                        <TextField
                            label="Capacité"
                            variant="outlined"
                            type="number"
                            value={newRoom.capacite}
                            inputProps={{ min: 1 }}
                            sx={{ width: '5rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setNewRoom({ ...newRoom, capacite: e.target.value })}
                        />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'row' }}>
                        <TextField
                            select
                            label="Vue"
                            variant="outlined"
                            SelectProps={{ native: true }}
                            value={newRoom.vue}
                            sx={{ width: '10rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setNewRoom({ ...newRoom, vue: e.target.value })}
                        >
                            {views.map((option) => (
                                <option key={option} value={option}>
                                    {option}
                                </option>
                            ))}
                        </TextField>
                        <div style={{ display: 'flex', flexDirection: 'row' }}>
                            <Checkbox
                                sx={{ paddingBottom: '1.5rem' }}
                                checked={newRoom.peutetreetendue}
                                onChange={(e) => setNewRoom({ ...newRoom, peutetreetendue: e.target.checked })}
                            />
                            <Typography sx={{ paddingTop: '1rem' }}>
                                Peut être étendue
                            </Typography>
                        </div>
                    </div>
                    <div>
                        {/* Commodities */}
                        <Typography sx={{ margin: '1rem 0 0.5rem 0' }}>
                            Commodités
                        </Typography>
                        {newRoom.commodities.map((commodity, index) => (
                            <div>
                                <TextField
                                    key={index}
                                    variant="outlined"
                                    value={commodity}
                                    sx={{ width: '40rem', marginBottom: '0.5rem' }}
                                    onChange={(e) => handleNewCommodityChange(e.target.value, index)}
                                />
                                <IconButton 
                                    onClick={() => handleDeleteNewCommodity(index)}
                                >
                                    <CloseIcon />
                                </IconButton>
                            </div>
                        ))}
                        <Button 
                            onClick={handleAddNewCommodity}
                            variant="outlined"
                            sx={{ marginBottom: '1rem' }}
                        >
                            Ajouter commodité
                        </Button>
                    </div>
                    <div>
                        {/* Problems */}
                        <Typography sx={{ margin: '1rem 0 0.5rem 0' }}>
                            Problèmes
                        </Typography>
                        {newRoom.problems.map((problem, index) => (
                            <div>
                                <TextField
                                    key={index}
                                    variant="outlined"
                                    value={problem}
                                    sx={{ width: '40rem', marginBottom: '0.5rem' }}
                                    onChange={(e) => handleNewProblemChange(e.target.value, index)}
                                />
                                <IconButton 
                                    onClick={() => handleDeleteNewProblem(index)}
                                >
                                    <CloseIcon />
                                </IconButton>
                            </div>
                        ))}
                        <Button 
                            onClick={handleAddNewProblem}
                            variant="outlined"
                            sx={{ marginBottom: '1rem' }}
                        >
                            Ajouter problème
                        </Button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'row', marginTop: '1rem' }}>
                        <Button
                            variant="contained"
                            onClick={createRoom}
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
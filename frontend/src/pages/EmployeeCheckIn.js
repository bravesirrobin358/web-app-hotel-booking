import React, { useEffect, useState } from 'react';
import axios from 'axios';
import dayjs from 'dayjs';
import { v4 as uuidv4 } from 'uuid';

import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Rating from '@mui/material/Rating';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import CardActionArea from '@mui/material/CardActionArea';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import TextField from '@mui/material/TextField';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

export function EmployeeCheckIn({ userNas }) {
    const [hotel, setHotel] = useState({ classification: 0 });
    const [hotelPhones, setHotelPhones] = useState([]);
    const [reservations, setReservations] = useState([]);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [rooms, setRooms] = useState([]);
    const [startDate, setStartDate] = useState(dayjs());
    const [endDate, setEndDate] = useState(dayjs());
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [clientNas, setClientNas] = useState('');
    const [userExists, setUserExists] = useState(false);
    const [userIsStaff, setUserIsStaff] = useState(false);
    const [clientFirstName, setClientFirstName] = useState('');
    const [clientLastName, setClientLastName] = useState('');
    const [clientUsername, setClientUsername] = useState('');
    const [clientPassword, setClientPassword] = useState('');
    const [clientAddress, setClientAddress] = useState('');
    const [clientSignUpDate, setClientSignUpDate] = useState(dayjs());
    const [existingUsernames, setExistingUsernames] = useState([]);

    useEffect(() => {
        getHotel();
        getReservations();
        getExistingUsernames();
    }, []);

    useEffect(() => {
        if (hotel.nomhotel) {
            getHotelPhones();
            getAvailableRooms();
        }
    }, [hotel]);

    // Get info about hotel that employee works at
    async function getHotel() {
        try {
            const response = await axios.get('/employe/hotel', {
                params: {
                    employeeNas: userNas
                }
            });

            if (response.data && response.data.length > 0) {
                setHotel(response.data[0]);
            }
        } catch (error) {
            console.error(error);
        }
    }

    async function getHotelPhones() {
        try {
            const response = await axios.get('/hotel/telephones', {
                params: {
                    nomHotel: hotel.nomhotel,
                }
            });
            setHotelPhones(response.data);
        } catch (error) {
            console.error(error);
        }
    }

    // Get all reservations at the hotel that employee works at
    async function getReservations() {
        try {
            const response = await axios.get('/employe/reservations', {
                params: {
                    employeeNas: userNas
                }
            });
            setReservations(response.data);
        } catch (error) {
            console.error(error);
        }
    }

    // Request to get available rooms
    async function getAvailableRooms() {
        try {
            const response = await axios.get('/employe/chambresdisponibles', {
                params: {
                    nomHotel: hotel.nomhotel,
                    dateDebut: startDate.format("YYYY-MM-DD"),
                    dateFin: endDate.format("YYYY-MM-DD")
                }
            });
            setRooms(response.data);
        } catch (error) {
            console.error(error);
        }
    }

    async function getNasProfile(clientNas) {
        console.log("getNasProfile working");

        try {
            const response = await axios.get("/employe/clientprofil", {
                params: {
                    clientNas: clientNas
                }
            });

            console.log(response.data)
            if (!response.data) {
                console.log("no response.data")
                setUserExists(false);
                setUserIsStaff(false);
                clearUserDetails();
            } else {
                console.log("yes response.data")
                setUserExists(true);
                setUserDetails(response.data);
                console.log("Date enregistrement:", response.data.dateenregistrement);
                if (!response.data.dateenregistrement) {
                    setUserIsStaff(true);
                } else {
                    setUserIsStaff(false);
                }
            }
        } catch (error) {
            console.error(error);
        }
    }

    async function checkIn(reservation, userNas) {
        console.log("CheckIn");
        console.log("reservation:")
        console.log(reservation);
        console.log(userNas);
        try {
            await axios.put('/employe/checkin', {
                id: reservation.id,
                nasEmploye: userNas
            });

        } catch (error) {
            console.error(error);
            throw error;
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

    async function createNewUser() {
        console.log("Creating new user");

        try {
            const newUser = await axios.post('/employe/nouveauclient', {
                nas: clientNas,
                adresse: clientAddress,
                prenom: clientFirstName,
                nomFamille: clientLastName,
                nomUtilisateur: clientUsername,
                motDePasse: clientPassword,
                dateEnregistrement: clientSignUpDate.format('YYYY-MM-DD')
            });

            console.log(newUser.data);
            getExistingUsernames();
            setSnackbarSeverity('success');
            setSnackbarMessage('Utilisateur client créé.');
            setSnackbarOpen(true);
            setUserExists(true);
        } catch (error) {
            console.log(error);
            setSnackbarSeverity('error');
            setSnackbarMessage('La création d\'un client a échoué. Veuillez réessayer.');
            setSnackbarOpen(true);
        }
    }

    async function onSiteReserve() {
        console.log("onSiteReserve")

        const reservationId = uuidv4();

        try {
            const location = await axios.post('/employe/nouvellelocation', {
                id: reservationId,
                dateDebut: startDate.format('YYYY-MM-DD'),
                dateFin: endDate.format('YYYY-MM-DD'),
                dateReserve: dayjs().format('YYYY-MM-DD'),
                nasClient: clientNas,
                numero: selectedRoom,
                nomHotel: hotel.nomhotel,
                nasEmploye: userNas,
                estEnregistre: true
            });

            console.log(location);
            setSnackbarSeverity('success');
            setSnackbarMessage('Location créée.');
            setSnackbarOpen(true);
            setDialogOpen(false);
            getAvailableRooms();
            getReservations();
        } catch (error) {
            console.log(error);
            setSnackbarSeverity('error');
            setSnackbarMessage('La création de la location a échoué. Veuillez réessayer.');
            setSnackbarOpen(true);
        }
    }

    const setUserDetails = (user) => {
        setClientFirstName(user.prenom);
        setClientLastName(user.nomfamille);
        setClientUsername(user.nomutilisateur);
        setClientPassword(user.motdepasse);
        setClientAddress(user.adresse);
    }

    const clearUserDetails = () => {
        setClientFirstName('');
        setClientLastName('');
        setClientUsername('');
        setClientPassword('');
        setClientAddress('');
    }

    const handleNewReservation = async () => {
        console.log("handleNewReservation");
        console.log(userNas);
        setDialogOpen(true);
    }

    const handleDialogClose = () => {
        setDialogOpen(false);
    }

    const handleStartDateChange = (newValue) => {
        setStartDate(newValue);
        getAvailableRooms();
    }
    const handleEndDateChange = (newValue) => {
        setEndDate(newValue);
        getAvailableRooms();
    }

    const handleRoomSelection = (numero) => {
        setSelectedRoom(numero);
    }

    const handleClientNasChange = (newNas) => {
        setClientNas(newNas);
        if (isValidNas(newNas)) {
            getNasProfile(newNas);
        }
    }

    const isValidNas = (nas) => {
        const nasRegex = /^\d{9}$/; // Regex to match 9 digits
        return nasRegex.test(nas);
    }

    const handleCheckIn = async (reservation) => {
        console.log("handleCheckIn")
        try {
            await checkIn(reservation, userNas);
            setSnackbarSeverity('success');
            setSnackbarMessage('Réservation enregistrée!');
            setSnackbarOpen(true);
            getReservations();
        } catch (error) {
            setSnackbarSeverity('error');
            setSnackbarMessage('L\'enregistrement a échoué. Veuillez réessayer.');
            setSnackbarOpen(true);
        }
    }

    const handleCloseSnackbar = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }

        setSnackbarOpen(false);
    };

    const handleOnSiteReservation = async () => {
        console.log(isValidNas(clientNas));
        if (!selectedRoom || !clientNas || !clientFirstName || !clientLastName || !clientUsername ||
            !clientPassword || !clientAddress) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Il manque des informations nécessaires à l'enregistrement.");
            setSnackbarOpen(true);
        } else if (!isValidNas(clientNas)) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Le NAS doit comporter 9 chiffres.");
            setSnackbarOpen(true);
        } else if (existingUsernames.includes(clientUsername) && !userExists) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Le nom d'utilisateur est déjà pris.");
            setSnackbarOpen(true);
        } else if (userIsStaff) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Les employés du système ne peuvent pas être des clients.");
            setSnackbarOpen(true);
        } else {
            if (!userExists) {
                await createNewUser();
            }

            await onSiteReserve();
        }
    }

    function formatPhoneNumer(phoneNumber) {
        const splitNumber = phoneNumber.match(/^(\d{3})(\d{3})(\d{4})$/);
        return '(' + splitNumber[1] + ')-' + splitNumber[2] + '-' + splitNumber[3];
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
            {hotel.nomhotel ? (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <div className="title" style={{ marginBottom: '1rem' }}>Enregistrement des clients</div>
                    <Paper elevation={2} sx={{ display: 'flex', flexDirection: 'column', padding: '2rem', width: 'fit-content', textAlign: 'start', alignSelf: 'center' }}>
                        <Typography variant="h6" sx={{ marginBottom: '1rem' }}>
                            HOTEL
                        </Typography>
                        <Typography sx={{ marginBottom: '0.5rem' }}>
                            Nom: {hotel.nomhotel}
                        </Typography>
                        <Typography sx={{ marginBottom: '0.5rem', alignItems: 'center', display: 'flex' }}>
                            Classification: <Rating
                                readOnly
                                size="small"
                                value={hotel.classification}
                                sx={{ margin: '0 0 0.25rem 0.5rem' }}
                            />
                        </Typography>
                        <Typography sx={{ marginBottom: '0.5rem' }}>
                            Adresse: {hotel.adresse}
                        </Typography>
                        <Typography sx={{ marginBottom: '0.5rem' }}>
                            Courriel: {hotel.courriel}
                        </Typography>
                        <Typography sx={{ display: 'flex', flexDirection: 'row' }}>
                            Téléphone(s):
                            <div style={{ marginLeft: '0.5rem' }}>
                                {hotelPhones.map((hotelPhone, index) => (
                                    <div key={index}> {formatPhoneNumer(hotelPhone.numerotelephone)}</div>
                                ))}
                            </div>
                        </Typography>
                    </Paper>
                    <div style={{
                        margin: '2rem 0 3rem 0',
                        display: 'flex',
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        justifyContent: 'center'
                    }}
                    >
                        <Card
                            key='directReservation'
                            sx={{
                                textAlign: 'center',
                                width: '330px',
                                height: '325px',
                                margin: '1rem 1rem 1rem 1rem',
                                flexDirection: 'row',
                                backgroundColor: '#f0f0f0',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'center'
                            }}
                        >
                            <CardActionArea sx={{ width: 'auto', height: '100%' }} onClick={handleNewReservation}>
                                <CardContent>
                                    <Typography style={{ color: '#888888' }} variant='h2'>
                                        +
                                    </Typography>
                                    <Typography style={{ color: '#888888' }} variant='h6'>
                                        Nouvelle location
                                    </Typography>
                                </CardContent>
                            </CardActionArea>
                        </Card>
                        {reservations.map((reservation, index) => (
                            <Card
                                key={index}
                                sx={{
                                    textAlign: 'left',
                                    minWidth: '325px',
                                    maxWidth: 'fit-content',
                                    margin: '1rem 1rem 1rem 1rem',
                                    flexDirection: 'row',
                                    backgroundColor: reservation.estenregistre ? '#f0f0f0' : 'inherit', // Grey out card if reservation is checked in
                                    pointerEvents: reservation.estenregistre ? 'none' : 'auto', // Disable pointer events if reservation is checked in
                                }}>
                                <CardContent>
                                    <Typography color="text.secondary" sx={{ fontSize: '0.9rem', mb: 1 }}>
                                        ID: {reservation.id}
                                    </Typography>
                                    <Typography sx={{ mb: 1 }} variant="h5" component="div">
                                        Chambre {reservation.numero}
                                    </Typography>
                                    <Typography sx={{ mb: '0.4rem' }} variant="h7" component="div">
                                        Nom: {reservation.clientprenom && reservation.clientnomfamille ? `${reservation.clientprenom} ${reservation.clientnomfamille}` : "SUPPRIMÉ"}
                                    </Typography>
                                    <Typography sx={{ mb: '0.5rem' }} variant="h7" component="div">
                                        NAS: {reservation.nasclient ? reservation.nasclient : "SUPPRIMÉ"}
                                    </Typography>
                                    <Typography color="text.secondary">
                                        Date début: {dayjs(reservation.datedebut).format('YYYY-MM-DD')}
                                    </Typography>
                                    <Typography color="text.secondary">
                                        Date fin: {dayjs(reservation.datefin).format('YYYY-MM-DD')}
                                    </Typography>
                                    <Typography color="text.secondary">
                                        Date de réservation: {dayjs(reservation.datereserve).format('YYYY-MM-DD')}
                                    </Typography>
                                    {reservation.estenregistre && (
                                        <Typography color="text.secondary">
                                            Employé: {reservation.employeprenom && reservation.employenomfamille ? `${reservation.employeprenom} ${reservation.employenomfamille}` : "SUPPRIMÉ"}
                                        </Typography>
                                    )}
                                </CardContent>
                                <CardActions className="room-card-button">
                                    <Button
                                        className="room-card-link"
                                        disabled={reservation.estenregistre}
                                        onClick={() => handleCheckIn(reservation)}
                                    >
                                        ENREGISTRER
                                    </Button>
                                </CardActions>
                            </Card>
                        ))}
                        <Snackbar anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} open={snackbarOpen} autoHideDuration={5000} onClose={handleCloseSnackbar}>
                            <Alert
                                onClose={handleCloseSnackbar}
                                severity={snackbarSeverity}
                                sx={{ width: '100%' }}
                            >
                                {snackbarMessage}
                            </Alert>
                        </Snackbar>
                    </div>
                    <Dialog
                        fullWidth
                        maxWidth={"lg"}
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
                            <Typography variant='h5' sx={{ marginBottom: '1rem' }}>
                                Nouvelle Location
                            </Typography>
                            <div style={{ margin: '1rem 0 1rem 0' }}>
                                <LocalizationProvider dateAdapter={AdapterDayjs}>
                                    <DatePicker
                                        label="Date début"
                                        value={startDate}
                                        minDate={dayjs()}
                                        sx={{ marginRight: '1rem' }}
                                        onChange={(newValue) => handleStartDateChange(newValue)}
                                    />
                                    <DatePicker
                                        label="Date fin"
                                        value={endDate}
                                        minDate={startDate}
                                        onChange={(newValue) => handleEndDateChange(newValue)}
                                    />
                                </LocalizationProvider>
                            </div>
                            <Typography variant="h5" sx={{ fontSize: '1.2rem', marginTop: '1rem' }}>
                                Chambre:
                            </Typography>
                            <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'start' }}>
                                {rooms.map(room => (
                                    <Card
                                        key={[room.numero, room.nomhotel]}
                                        sx={{
                                            textAlign: 'left',
                                            margin: '1rem',
                                            flexDirection: 'row',
                                            maxWidth: 'fit-content',
                                            backgroundColor: room.numero === selectedRoom ? '#e9e9e9' : 'inherit'
                                        }}
                                    >
                                        <CardActionArea sx={{ width: 'auto', height: '100%' }} onClick={() => handleRoomSelection(room.numero)}>
                                            <CardContent>
                                                <Typography sx={{ mb: 1.5 }} variant="h5" component="div">
                                                    Chambre {room.numero}
                                                </Typography>
                                                <Typography color="text.secondary">
                                                    Capacité: {room.capacite} personne(s)
                                                </Typography>
                                                <Typography sx={{ mb: 1 }} color="text.secondary">
                                                    Prix: ${room.prix} / nuit
                                                </Typography>
                                                <Typography color="text.secondary">
                                                    Vue: {room.vue}
                                                </Typography>
                                                <Typography color="text.secondary">
                                                    Peut être étendue: {room.peutetreetendue ? "OUI" : "NON"}
                                                </Typography>
                                            </CardContent>
                                        </CardActionArea>
                                    </Card>
                                ))}
                                {rooms.length === 0 && (
                                    <Typography color="text.secondary" sx={{ marginTop: '0.5rem' }}>
                                        Aucune chambre disponible pour cette période!
                                    </Typography>
                                )}
                            </div>
                            <Typography variant="h5" sx={{ fontSize: '1.2rem', marginTop: '2rem' }}>
                                Info client:
                            </Typography>
                            <div style={{ display: 'flex', flexDirection: 'row' }}>
                                <TextField
                                    label="Client NAS"
                                    variant="outlined"
                                    sx={{ width: '10rem', margin: '1rem 0 1rem 0' }}
                                    onChange={(event) => handleClientNasChange(event.target.value)}
                                    error={clientNas.trim() !== '' && !isValidNas(clientNas)}
                                    helperText={clientNas.trim() !== '' && !isValidNas(clientNas) ? 'Format NAS invalide' : ''}
                                />
                                <Typography color={'#888888'} sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', marginLeft: '1rem' }}>
                                    {userExists ? "Utilisateur existant" : "Nouvel utilisateur"}
                                </Typography>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap' }}>
                                <TextField
                                    label="Prénom"
                                    variant="outlined"
                                    value={clientFirstName}
                                    disabled={userExists}
                                    sx={{ margin: '0 1rem 1rem 0', width: '10rem' }}
                                    onChange={(event) => setClientFirstName(event.target.value)}
                                />
                                <TextField
                                    label="Nom famille"
                                    variant="outlined"
                                    value={clientLastName}
                                    disabled={userExists}
                                    sx={{ margin: '0 1rem 1rem 0', width: '10rem' }}
                                    onChange={(event) => setClientLastName(event.target.value)}
                                />
                                <TextField
                                    label="Nom utilisateur"
                                    variant="outlined"
                                    value={clientUsername}
                                    sx={{ margin: '0 1rem 1rem 0' }}
                                    disabled={userExists}
                                    error={existingUsernames.includes(clientUsername) && !userExists}
                                    helperText={existingUsernames.includes(clientUsername) && !userExists ? 'Ce nom d\'utilisateur est déjà pris.' : ''}
                                    onChange={(event) => setClientUsername(event.target.value)}
                                />
                                <TextField
                                    label="Mot de passe"
                                    variant="outlined"
                                    value={clientPassword}
                                    disabled={userExists}
                                    type='password'
                                    sx={{ margin: '0 1rem 1rem 0', width: '8rem' }}
                                    onChange={(event) => setClientPassword(event.target.value)}
                                />
                                <TextField
                                    label="Adresse"
                                    variant="outlined"
                                    disabled={userExists}
                                    value={clientAddress}
                                    sx={{ marginRight: '1rem', width: '22rem' }}
                                    onChange={(event) => setClientAddress(event.target.value)}
                                />
                            </div>
                            <Button sx={{ margin: '1rem 0 0 auto' }} onClick={handleOnSiteReservation}>
                                ENREGISTRER
                            </Button>
                        </DialogContent>
                    </Dialog>
                </div>
            ) : (
                <Typography variant="h6">Cet employé ne travaille pas pour un hôtel</Typography>
            )}
        </div >
    )
}
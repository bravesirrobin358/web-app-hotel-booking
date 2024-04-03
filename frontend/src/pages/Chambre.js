import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { useParams, Link } from 'react-router-dom';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Rating from '@mui/material/Rating';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import dayjs from 'dayjs';

export function Chambre({ userNas }) {
    const { nomhotel, numero } = useParams();

    const [room, setRoom] = useState({ classification: 0 });
    const [hotelPhones, setHotelPhones] = useState([]);
    const [chainEmails, setChainEmails] = useState([]);
    const [chainPhones, setChainPhones] = useState([]);
    const [roomCommodities, setRoomCommodities] = useState([]);
    const [roomProblems, setRoomProblems] = useState([]);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [existingReservations, setExistingReservations] = useState([]);
    const [isRangeValid, setIsRangeValid] = useState(true);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');
    const [snackbarMessage, setSnackbarMessage] = useState('');

    const handleStartDateChange = (newValue) => {
        setStartDate(newValue);
    }
    const handleEndDateChange = (newValue) => {
        setEndDate(newValue);
    }

    useEffect(() => {
        getRoom();
        getRoomCommodities();
        getRoomProblems();
        getHotelPhones();
        getReservations();
    }, []);

    useEffect(() => {
        if (room.nomchaine) {
            getChainPhones();
            getChainEmails();
        }
    }, [room]);

    useEffect(() => {
        if (startDate && endDate) {
            const isRangeConflicting = existingReservations.some((reservation) => {
                const reservationStart = dayjs(reservation.datedebut);
                const reservationEnd = dayjs(reservation.datefin);

                return startDate.isBetween(reservationStart, reservationEnd, null, '[]') || // '[]' includes both start & end dates
                    endDate.isBetween(reservationStart, reservationEnd, null, '[]') ||
                    (startDate.isBefore(reservationStart) && endDate.isAfter(reservationEnd));
            });
            setIsRangeValid(!isRangeConflicting);
        }
    }, [startDate, endDate, existingReservations]);

    async function getRoom() {
        try {
            const response = await axios.get('/chambre', {
                params: {
                    nomHotel: nomhotel,
                    numero: numero
                }
            });
            setRoom(response.data[0]);
        } catch (error) {
            console.error(error);
        }
    }

    async function getRoomCommodities() {
        try {
            const response = await axios.get('/chambre/commodites', {
                params: {
                    nomHotel: nomhotel,
                    numero: numero
                }
            });
            setRoomCommodities(response.data);
        } catch (error) {
            console.error(error);
        }
    }

    async function getRoomProblems() {
        try {
            const response = await axios.get('/chambre/problemes', {
                params: {
                    nomHotel: nomhotel,
                    numero: numero
                }
            });
            setRoomProblems(response.data);
        } catch (error) {
            console.error(error);
        }
    }

    async function getHotelPhones() {
        try {
            const response = await axios.get('/hotel/telephones', {
                params: {
                    nomHotel: nomhotel,
                }
            });
            setHotelPhones(response.data);
        } catch (error) {
            console.error(error);
        }
    }

    async function getChainPhones() {
        try {
            const response = await axios.get('/chain/telephones', {
                params: {
                    nomChaine: room.nomchaine,
                }
            });
            setChainPhones(response.data);
        } catch (error) {
            console.error(error);
        }
    }

    async function getChainEmails() {
        try {
            const response = await axios.get('/chain/courriels', {
                params: {
                    nomChaine: room.nomchaine,
                }
            });
            setChainEmails(response.data);
        } catch (error) {
            console.error(error);
        }
    }

    async function getReservations() {
        try {
            const response = await axios.get('/chambre/locations', {
                params: {
                    nomHotel: nomhotel,
                    numero: numero
                }
            })
            setExistingReservations(response.data);
        } catch (error) {
            console.error(error)
        }
    }

    function formatPhoneNumer(phoneNumber) {
        const splitNumber = phoneNumber.match(/^(\d{3})(\d{3})(\d{4})$/);
        return '(' + splitNumber[1] + ')-' + splitNumber[2] + '-' + splitNumber[3];
    }

    function disableExistingReservations(date) {
        return existingReservations.some((reservation) => {
            const startDate = dayjs(reservation.datedebut);
            const endDate = dayjs(reservation.datefin);
            return date.isBetween(startDate, endDate, null, '[]'); // '[]' includes both start and end dates
        });
    }

    const handleReservation = async () => {
        try {
            await reserveRoom(userNas);
            setSnackbarSeverity('success');
            setSnackbarMessage('Réservation acceptée!');
            setSnackbarOpen(true);
            getReservations();
            setStartDate(null);
            setEndDate(null);
        } catch (error) {
            setSnackbarSeverity('error');
            setSnackbarMessage('La réservation a échoué. Veuillez réessayer.');
            setSnackbarOpen(true);
        }
    };

    async function reserveRoom(userNas) {

        if (startDate.isAfter(endDate)) {
            setSnackbarSeverity('error');
            setSnackbarMessage('La date de début ne peut pas être après la date de fin.');
            setSnackbarOpen(true);
        } else {
            try {
                const reservationId = uuidv4();
    
                const response = await axios({
                    method: 'post',
                    url: '/chambre/reserver',
                    data: {
                        id: reservationId,
                        userNas: userNas,
                        roomNumber: room.numero,
                        hotelName: room.nomhotel,
                        startDate: startDate.format("YYYY-MM-DD"),
                        endDate: endDate.format("YYYY-MM-DD"),
                        reservationDate: dayjs().format("YYYY-MM-DD")
                    }
                });
            } catch (error) {
                console.error(error);
            }
        }
    }

    const handleCloseSnackbar = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }

        setSnackbarOpen(false);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="title" style={{ marginBottom: '2rem' }}>
                Chambre
            </div>
            <div className="reservation">
                <Paper elevation={2} sx={{ display: 'flex', flexDirection: 'column', padding: '2rem', width: 'fit-content' }}>
                    <div style={{ display: 'flex', flexDirection: 'row', marginBottom: '3rem' }}>
                        <div className="room-info-chambre">
                            <Typography variant="h6" sx={{ marginBottom: '1rem' }}>
                                CHAMBRE
                            </Typography>
                            <Typography sx={{ marginBottom: '0.5rem' }}>
                                Numéro chambre: {room.numero}
                            </Typography>
                            <Typography sx={{ marginBottom: '0.5rem' }}>
                                Capacité: {room.capacite}
                            </Typography>
                            <Typography sx={{ marginBottom: '0.5rem' }}>
                                Prix: ${room.prix} / nuit
                            </Typography>
                            <Typography sx={{ marginBottom: '0.5rem' }}>
                                Vue: {room.vue}
                            </Typography>
                            <Typography sx={{ marginBottom: '0.5rem' }}>
                                Peut être étendue: {room.peutetreetendue ? "OUI" : "NON"}
                            </Typography>
                            <Typography sx={{ display: 'flex', flexDirection: 'row', marginBottom: '0.5rem' }}>
                                Commodités:
                                <div style={{ marginLeft: '0.5rem' }}>
                                    {roomCommodities.map((roomCommodity, index) => (
                                        <div key={index}> {roomCommodity.commodite}</div>
                                    ))}
                                </div>
                            </Typography>
                            <Typography sx={{ display: 'flex', flexDirection: 'row' }}>
                                {roomProblems.length > 0 ? (
                                    <>
                                        Problèmes:
                                        <div style={{ marginLeft: '0.5rem' }}>
                                            {roomProblems.map((roomProblem, index) => (
                                                <div key={index}> {roomProblem.probleme}</div>
                                            ))}
                                        </div>
                                    </>
                                ) : (
                                    "Problems: N/A"
                                )}
                            </Typography>
                        </div>
                        <div className="room-info-hotel">
                            <Typography variant="h6" sx={{ marginBottom: '1rem' }}>
                                HOTEL
                            </Typography>
                            <Typography sx={{ marginBottom: '0.5rem' }}>
                                Nom: {room.nomhotel}
                            </Typography>
                            <Typography sx={{ marginBottom: '0.5rem', alignItems: 'center', display: 'flex' }}>
                                Classification: <Rating
                                    readOnly
                                    size="small"
                                    value={room.classification}
                                    sx={{ margin: '0 0 0.25rem 0.5rem' }}
                                />
                            </Typography>
                            <Typography sx={{ marginBottom: '0.5rem' }}>
                                Adresse:
                                <div>
                                    {room.adresse}
                                </div>
                            </Typography>
                            <Typography sx={{ marginBottom: '0.5rem' }}>
                                Courriel: {room.courriel}
                            </Typography>
                            <Typography sx={{ display: 'flex', flexDirection: 'row' }}>
                                Téléphone(s):
                                <div style={{ marginLeft: '0.5rem' }}>
                                    {hotelPhones.map((hotelPhone, index) => (
                                        <div key={index}> {formatPhoneNumer(hotelPhone.numerotelephone)}</div>
                                    ))}
                                </div>
                            </Typography>
                        </div>
                        <div className="room-info-chaine">
                            <Typography variant="h6" sx={{ marginBottom: '1rem' }}>
                                CHAÎNE HOTELIÈRE
                            </Typography>
                            <Typography sx={{ marginBottom: '0.5rem' }}>
                                Nombres d'hôtels: {room.nombrehotels}
                            </Typography>
                            <Typography sx={{ marginBottom: '0.5rem' }}>
                                Adresse bureaux centraux:
                                <div>{room.adressebureauxcentraux}</div>
                            </Typography>
                            <Typography sx={{ display: 'flex', flexDirection: 'row', marginBottom: '0.5rem' }}>
                                Courriel(s):
                                <div style={{ marginLeft: '0.5rem' }}>
                                    {chainEmails.map((chainEmail, index) => (
                                        <div key={index}> {chainEmail.courriel}</div>
                                    ))}
                                </div>
                            </Typography>
                            <Typography sx={{ display: 'flex', flexDirection: 'row' }}>
                                Téléphone(s):
                                <div style={{ marginLeft: '0.5rem' }}>
                                    {chainPhones.map((chainPhone, index) => (
                                        <div key={index}> {formatPhoneNumer(chainPhone.numerotelephone)}</div>
                                    ))}
                                </div>
                            </Typography>
                        </div>
                    </div>
                    <div className="room-reservation" style={{ textAlign: 'start', display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="h6" sx={{ marginBottom: '1rem' }}>
                            RÉSERVER
                        </Typography>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <div style={{ display: 'flex', flexDirection: 'row', marginRight: 'auto' }}>
                                    <DatePicker
                                        label="Date début"
                                        value={startDate}
                                        minDate={dayjs()}
                                        maxDate={endDate}
                                        sx={{ margin: '0 1rem 1rem 0' }}
                                        onChange={(newValue) => handleStartDateChange(newValue)}
                                        shouldDisableDate={disableExistingReservations}
                                    />
                                    <DatePicker
                                        label="Date fin"
                                        value={endDate}
                                        minDate={startDate}
                                        disabled={!startDate}
                                        sx={{ margin: '0 0 0 0' }}
                                        onChange={(newValue) => handleEndDateChange(newValue)}
                                        shouldDisableDate={disableExistingReservations}
                                        slotProps={{
                                            textField: {
                                                error: !isRangeValid,
                                                helperText: !isRangeValid ? "Période invalide" : null,
                                            }
                                        }}
                                    />
                                </div>
                            </LocalizationProvider>
                            <div style={{ display: 'flex', flexDirection: 'row' }}>
                                <Button
                                    variant="contained"
                                    component={Link}
                                    to={`/chambres`}
                                    sx={{
                                        width: 'fit-content', marginRight: '1rem', fontSize: '1rem',
                                        backgroundColor: '#adadad', color: 'white', '&:hover': { backgroundColor: 'grey' }
                                    }}
                                >
                                    ANNULER
                                </Button>
                                <Button
                                    variant="contained"
                                    onClick={handleReservation}
                                    disabled={!startDate || !endDate || !isRangeValid}
                                    sx={{ width: 'fit-content', marginRight: '1rem', fontSize: '1rem' }}
                                >
                                    RÉSERVER
                                </Button>
                            </div>
                        </div>
                    </div>
                </Paper>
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
        </div>
    )
}
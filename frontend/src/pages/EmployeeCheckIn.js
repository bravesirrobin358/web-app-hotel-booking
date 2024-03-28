import React, { useEffect, useState } from 'react';
import axios from 'axios';
import dayjs from 'dayjs';

import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Rating from '@mui/material/Rating';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

export function EmployeeCheckIn({ userNas }) {
    const [hotel, setHotel] = useState({ classification: 0 });
    const [hotelPhones, setHotelPhones] = useState([]);
    const [reservations, setReservations] = useState([]);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');
    const [snackbarMessage, setSnackbarMessage] = useState('');

    useEffect(() => {
        getHotel();
        getReservations();
    }, []);

    useEffect(() => {
        if (hotel.nomhotel) {
            getHotelPhones();
        }
    }, [hotel]);

    function formatPhoneNumer(phoneNumber) {
        const splitNumber = phoneNumber.match(/^(\d{3})(\d{3})(\d{4})$/);
        return '(' + splitNumber[1] + ')-' + splitNumber[2] + '-' + splitNumber[3];
    }

    // Get info about hotel that employee works at
    async function getHotel() {
        try {
            const response = await axios.get('/employee/hotel', {
                params: {
                    employeeNas: userNas
                }
            });
            setHotel(response.data[0]);
            console.log(response.data[0]);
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
            const response = await axios.get('/employee/reservations', {
                params: {
                    employeeNas: userNas
                }
            });
            setReservations(response.data);
        } catch (error) {
            console.error(error);
        }
    }

    const handleCheckIn = async (reservation) => {
        console.log("handleCheckIn")
        try {
            await checkIn(reservation, userNas);
            setSnackbarSeverity('success');
            setSnackbarMessage('Réservation acceptée!');
            setSnackbarOpen(true);
            getReservations();
        } catch (error) {
            setSnackbarSeverity('error');
            setSnackbarMessage('L\'enregistrement a échoué. Veuillez réessayer.');
            setSnackbarOpen(true);
        }
    }

    async function checkIn(reservation, userNas) {
        console.log("CheckIn");
        console.log("reservation:")
        console.log(reservation);
        console.log(userNas);
        try {
            const response = await axios.put('/employee/checkin', {
                dateDebut: dayjs(reservation.datedebut).format("YYYY-MM-DD"),
                numero: reservation.numero,
                nomHotel: reservation.nomhotel,
                nasEmploye: userNas
            });

        } catch (error) {
            console.error(error);
            throw error;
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
            <div style={{ margin: '2rem 0 3rem 0', display: 'flex', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>
                {reservations.map((reservation, index) => (
                    <Card
                        key={index}
                        sx={{
                            textAlign: 'left',
                            minWidth: '275px',
                            maxWidth: 'fit-content',
                            margin: '1rem 1rem 1rem 1rem',
                            flexDirection: 'row',
                            backgroundColor: reservation.estenregistre ? '#E0E0E0' : 'inherit', // Grey out card if reservation is checked in
                            pointerEvents: reservation.estenregistre ? 'none' : 'auto', // Disable pointer events if reservation is checked in
                        }}>
                        <CardContent>
                            <Typography sx={{ mb: 1 }} variant="h5" component="div">
                                Chambre {reservation.numero}
                            </Typography>
                            <Typography sx={{ mb: '0.4rem' }} variant="h7" component="div">
                                Nom: {reservation.clientprenom} {reservation.clientnomfamille}
                            </Typography>
                            <Typography sx={{ mb: '0.5rem' }} variant="h7" component="div">
                                NAS: {reservation.nasclient}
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
                                    Employé: {reservation.employeprenom} {reservation.employenomfamille}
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
        </div>
    )
}
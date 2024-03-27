import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Rating from '@mui/material/Rating';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AccordionDetails from '@mui/material/AccordionDetails';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';

axios.defaults.baseURL = 'http://localhost:8080';

const capacities = [{ value: null, label: '' }, { value: 1, label: '1' }, { value: 2, label: '2' }, { value: 3, label: '3' }, { value: 4, label: '4' }];

export function Chambres() {
    const [startDate, setStartDate] = useState(dayjs());
    const [endDate, setEndDate] = useState(dayjs());
    const [rooms, setRooms] = useState([]);
    const [capacity, setCapacity] = useState(null);
    const [maxPrice, setMaxPrice] = useState(null);
    const [minHotelRating, setMinHotelRating] = useState(null);
    const [vue, setVue] = useState(null);
    const [chains, setChains] = useState([]);
    const [chain, setChain] = useState(null);
    const [hotelRoomNum, setHotelRoomNum] = useState(null);

    const handleStartDateChange = (newValue) => {
        setStartDate(newValue);
    }
    const handleEndDateChange = (newValue) => {
        setEndDate(newValue);
    }
    const handleCapacityChange = (value) => {
        setCapacity(value.target.value);
    }
    const handleMaxPriceChange = (value) => {
        setMaxPrice(value.target.value);
    }
    const handleMinHotelRatingChange = (newValue) => {
        setMinHotelRating(newValue);
    }
    const handleVueChange = (newValue) => {
        setVue(newValue);
    }
    const handleChainChange = (value) => {
        setChain(value.target.value);
    }
    const handleHotelRoomNumChange = (value) => {
        setHotelRoomNum(value.target.value);
    }

    useEffect(() => {
        getAllRooms();
        getAllChains();
    }, []);

    useEffect(() => {
        getAllRooms();
    }, [startDate, endDate, capacity, maxPrice, vue, minHotelRating, chain, hotelRoomNum]);

    // Request to get room info
    async function getAllRooms() {
        try {
            const response = await axios.get('/chambres', {
                params: {
                    dateDebut: startDate.format("YYYY-MM-DD"),
                    dateFin: endDate.format("YYYY-MM-DD"),
                    capacite: capacity,
                    prixMax: maxPrice,
                    vue: vue,
                    minHotelRating: minHotelRating,
                    nomChaine: chain,
                    hotelNombreChambres: hotelRoomNum
                }
            });
            setRooms(response.data);
        } catch (error) {
            console.error(error);
        }
    }

    // Get hotel chains
    async function getAllChains() {
        try {
            const response = await axios.get('/chaines');
            setChains(response.data);
        } catch (error) {
            console.error(error);
        }
    }

    return (
        <div>
            <div className="title">
                Chambres
            </div>
            <div className="filters">
                <Accordion defaultExpanded sx={{ width: 'fit-content', margin: 'auto', textAlign: 'start' }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Typography variant="h3" sx={{ fontSize: '1.2rem', marginLeft: '0.5rem' }}>Filtres</Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={{ display: 'flex', flexDirection: 'column' }}>
                        {/* Date filter */}
                        <Typography sx={{ fontSize: '1rem', margin: '0 0 0.75rem 1rem' }}>
                            DISPONIBILITÉ
                        </Typography>
                        <div className='filters-date'>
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
                        {/* Room filters */}
                        <Typography sx={{ fontSize: '1rem', margin: '0 0 0.5rem 1rem' }}>
                            CHAMBRE
                        </Typography>
                        <div className='filters-room'>
                            {/* Maximum room capacity */}
                            <TextField id="capacity-filter"
                                InputLabelProps={{ shrink: true }}
                                label="Capacité"
                                inputProps={{ style: { fontSize: '1.15rem' }, min: 1 }}
                                type="number"
                                variant="standard"
                                value={capacity}
                                onChange={handleCapacityChange}
                                sx={{ width: '5rem', margin: '0 3rem 0 0', "& label": { fontSize: 20 } }}
                            />
                            {/* Maximum room rate (per night) */}
                            <TextField id="maxPrice-filter"
                                InputProps={{
                                    startAdornment: <InputAdornment position="start">$</InputAdornment>,
                                }}
                                label="Prix max"
                                inputProps={{ style: { fontSize: 18 }, min: 0, step: 50 }}
                                type="number"
                                variant="standard"
                                value={maxPrice}
                                onChange={handleMaxPriceChange}
                                sx={{ width: '5rem', margin: '0 3rem 0 0', "& label": { fontSize: 20 } }}
                            />
                            {/* Room views (MER, MONTAGNE, AUCUN) */}
                            <div>
                                <Typography sx={{ fontSize: 15, margin: '-0.1rem 0 -0.3rem 0', color: 'rgba(0, 0, 0, 0.6)' }}>Vue</Typography>
                                <RadioGroup
                                    row sx={{ color: 'rgba(0, 0, 0, 0.6)' }}
                                    name="vues-radio-buttons-group" value={vue}
                                    onChange={(event, newValue) => handleVueChange(newValue)}
                                >
                                    <FormControlLabel value="AUCUN" control={<Radio />} label="AUCUN" sx={{ marginRight: '1.5rem' }} />
                                    <FormControlLabel value="MER" control={<Radio />} label="MER" sx={{ marginRight: '1.5rem' }} />
                                    <FormControlLabel value="MONTAGNE" control={<Radio />} label="MONTAGNE" sx={{ marginRight: '1.5rem' }} />
                                </RadioGroup>
                            </div>
                        </div>
                        {/* Hotel filters */}
                        <Typography sx={{ fontSize: '1rem', margin: '0 0 0.5rem 1rem' }}>
                            HÔTEL
                        </Typography>
                        <div className='filters-hotel'>
                            {/* Minimum hotel rating */}
                            <div>
                                <Typography sx={{ fontSize: 15, margin: '-0.1rem 0 0 0', color: 'rgba(0, 0, 0, 0.6)' }}>Classification min</Typography>
                                <Rating size="large" sx={{ margin: '0 3rem 0 0' }} value={minHotelRating} onChange={(event, newValue) => handleMinHotelRatingChange(newValue)} />
                            </div>
                            {/* Hotel chain */}
                            <TextField id="capacity-filter"
                                select label="Chaîne"
                                inputProps={{ style: { fontSize: 18 } }}
                                InputLabelProps={{ shrink: true }}
                                SelectProps={{ native: true }}
                                variant="standard"
                                value={chain}
                                onChange={handleChainChange}
                                sx={{ width: '10rem', margin: '0 3rem 0 0', "& label": { fontSize: 20 } }}
                            >
                                <option value={null} />
                                {chains.map((option) => (
                                    <option key={option.nomchaine} value={option.nomchaine}>
                                        {option.nomchaine}
                                    </option>
                                ))}
                            </TextField>
                            {/* Total number of rooms in hotel */}
                            <TextField id="capacity-filter"
                                InputLabelProps={{ shrink: true }}
                                label="Chambres totale"
                                inputProps={{ style: { fontSize: 18 }, min: 1 }}
                                type="number"
                                variant="standard"
                                value={hotelRoomNum}
                                onChange={handleHotelRoomNumChange}
                                sx={{ width: '7.5rem', margin: '0 4rem 0 0', "& label": { fontSize: 20 } }}
                            />
                        </div>
                    </AccordionDetails>
                </Accordion>
            </div>
            <div className="rooms-container">
                {rooms.map(room => (
                    <Card key={[room.numero, room.nomhotel]} className="room-card">
                        <CardContent>
                            <Typography sx={{ display: 'flex', alignItems: 'center', fontSize: 16 }} color="text.secondary" gutterBottom>
                                {room.nomhotel} <Rating
                                    value={room.classification}
                                    sx={{ margin: '0 0 0.1rem 0.25rem', textAlign: 'center' }}
                                    size="small" readOnly
                                />
                            </Typography>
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
                        <CardActions className="room-card-button">
                            <Button component={Link} to={`/hotels/${room.nomhotel}/chambres/${room.numero}`} className="room-card-link">
                                RÉSERVER
                            </Button>
                        </CardActions>
                    </Card>
                ))}
            </div>
        </div>
    )
}
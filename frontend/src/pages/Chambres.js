import React, { useEffect, useState } from 'react';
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

axios.defaults.baseURL = 'http://localhost:8080';

const capacities = [{ value: 1, label: '1' }, { value: 2, label: '2' }, { value: 3, label: '3' }, { value: 4, label: '4' }];

export function Chambres() {
    const [startDate, setStartDate] = useState();
    const [endDate, setEndDate] = useState();
    const [rooms, setRooms] = useState([]);
    const [capacity, setCapacity] = useState(1);
    const [maxPrice, setMaxPrice] = useState(300);
    const [minHotelRating, setMinHotelRating] = useState(1);
    const [vue, setVue] = useState("AUCUN");
    const [chains, setChains] = useState([]);
    const [chain, setChain] = useState("Chaine 1")

    const handleStartDateChange = (value) => {
        setStartDate(value.target.value);
    }
    const handleEndDateChange = (value) => {
        setEndDate(value.target.value);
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

    useEffect(() => {
        getAllRooms();
        getAllChains();
    }, []);

    useEffect(() => {
        getAllRooms();
    }, [capacity, maxPrice, minHotelRating, vue, chain]);

    async function getAllRooms() {
        try {
            const response = await axios.get('/chambres', {
                params: {
                    capacite: capacity,
                    prixMax: maxPrice,
                    minHotelRating: minHotelRating,
                    vue: vue,
                    nomChaine: chain
                }
            });
            setRooms(response.data);
            console.log(response);
        } catch (error) {
            console.error(error);
        }
    }

    async function getAllChains() {
        try {
            const response = await axios.get('/chaines');
            console.log(response.data);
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
            <Accordion className="filter" sx={{ marginTop: '2rem' }}>
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                >
                    Filtre
                </AccordionSummary>
                <AccordionDetails sx={{ display: 'flex', flexDirection: 'row' }}>
                    {/* Maximum room capacity */}
                    <TextField id="capacity-filter"
                        select label="Capacité"
                        inputProps={{style: {fontSize: 18}}}
                        defaultValue="1"
                        SelectProps={{ native: true }}
                        variant="standard"
                        onChange={handleCapacityChange}
                        value={capacity || ''}
                        sx={{ width: '5rem', margin: '0 4rem 0 0', "& label": {fontSize: 20} }}
                    >
                        {capacities.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </TextField>
                    {/* Maximum Room Rate (per night) */}
                    <TextField id="maxPrice-filter"
                        InputProps={{
                            startAdornment: <InputAdornment position="start">$</InputAdornment>,
                        }}
                        label="Prix max"
                        inputProps={{style: {fontSize: 18}}}
                        defaultValue="300"
                        variant="standard"
                        onChange={handleMaxPriceChange}
                        sx={{ width: '5rem', margin: '0 3rem 0 0', "& label": {fontSize: 20} }} /
                    >
                    {/* Minimum hotel rating */}
                    <div>
                        <Typography sx={{ fontSize: 15, margin: '-0.1rem 0 0 0', color: 'rgba(0, 0, 0, 0.6)' }}>Classification min</Typography>
                        <Rating size="large" sx={{ margin: '0 3rem 0 0' }} onChange={(event, newValue) => handleMinHotelRatingChange(newValue)} />
                    </div>
                    {/* Room views (MER, MONTAGNE, AUCUN) */}
                    <div>
                        <Typography sx={{ fontSize: 15, margin: '-0.1rem 0 -0.3rem 0', color: 'rgba(0, 0, 0, 0.6)' }}>Vue</Typography>
                        <RadioGroup row sx={{ margin: '0 3rem 0 0' }} name="vues-radio-buttons-group" value={vue} onChange={(event, newValue) => handleVueChange(newValue)}>
                            <FormControlLabel value="AUCUN" control={<Radio />} label="AUCUN" />
                            <FormControlLabel value="MER" control={<Radio />} label="MER" />
                            <FormControlLabel value="MONTAGNE" control={<Radio />} label="MONTAGNE" />
                        </RadioGroup>
                    </div>
                    {/* Hotel chain */}
                    <TextField id="capacity-filter"
                        select label="Chaine"
                        inputProps={{style: {fontSize: 18}}}
                        defaultValue={chain}
                        SelectProps={{ native: true }}
                        variant="standard"
                        value={chain}
                        onChange={handleChainChange}
                        sx={{ width: '10rem', margin: '0 4rem 0 0', "& label": {fontSize: 20} }}
                    >
                        {chains.map((option) => (
                            <option key={option.nomchaine} value={option.nomchaine}>
                                {option.nomchaine}
                            </option>
                        ))}
                    </TextField>
                </AccordionDetails>
            </Accordion>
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
                                {room.peutetreetendue ? "✓ Peut être étendue" : "☓ Ne peut pas être étendue"}
                            </Typography>
                        </CardContent>
                        <CardActions className="room-card-button">
                            <Button href={`/hotels/${room.nomhotel}/chambres/${room.numero}`} className="room-card-link">
                                RÉSERVER
                            </Button>
                        </CardActions>
                    </Card>
                ))}
            </div>
        </div >
    )
}
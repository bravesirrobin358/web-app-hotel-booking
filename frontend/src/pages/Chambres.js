import React, { useEffect, useState } from 'react';
import axios from 'axios'
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';

const rooms = ["101", "102", "103"];
const roomLinks = ["/101", "/102", "/103"];
axios.defaults.baseURL = 'http://localhost:8080';

export function Chambres() {
    const [rooms, setRooms] = useState([]);
    
    useEffect(() => {
        getAllRooms();
    }, []);

    async function getAllRooms() {
        try {
            const response = await axios.get('/chambres');
            setRooms(response.data);
            console.log(response);
        } catch (error) {
            console.error(error);
        }
    }

    return (
        <div>
            <div className="title">Chambres</div>
            <div className="rooms-container">
                    {rooms.map(room => (
                        <Card key={room} className="room-card">
                            <CardContent>
                                <Typography variant="h5" component="div">
                                    Chambre: {room.numero}
                                    Hotel: {room.nomhotel}
                                    Prix: {room.prix}, Capacité: {room.capacite}
                                    Peut être entendue: {room.peutetreentendue ? 'Oui' : 'Non'}, Vue: {room.vue}
                                </Typography>
                            </CardContent>
                        </Card>
                    ))}
            </div>
        </div>
    )
}
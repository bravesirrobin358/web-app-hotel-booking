import express from "express";
import { pool } from "../database";

const app = express();
const hotelroute = express.Router()

// Get all rooms & associated hotel info based on criteria
hotelroute.get("/chambres", async (req, res) => {
    let capacite = req.query.capacite || 0;
    let prixMax = req.query.prixMax || 100000000000;
    let minHotelRating = req.query.minHotelRating;
    let vue = req.query.vue;
    let nomChaine = req.query.nomChaine;
    const rooms = await pool.query(`
        SELECT chambre.*, hotel.nomHotel, hotel.nomChaine, hotel.classification, hotel.adresse, hotel.courriel, hotel.nombreChambres
        FROM Chambre AS chambre
        JOIN Hotel AS hotel ON chambre.nomHotel = hotel.nomHotel
        WHERE chambre.capacite = $1 
        AND chambre.prix < $2 
        AND hotel.classification >= $3
        AND chambre.vue = $4
        AND hotel.nomChaine = $5
    `, [capacite, prixMax, minHotelRating, vue, nomChaine]);

    res.json(rooms.rows)
});

// Get all hotels of all chains
hotelroute.get("/hotels", async (req, res) => {
    const hotels = await pool.query<Hotel>('SELECT * FROM Hotel');

    res.json(hotels.rows);
});

// Get all chains
hotelroute.get("/chaines", async (req, res) => {
    const chains = await pool.query<ChaineHoteliere>("SELECT * FROM ChaineHoteliere");

    res.json(chains.rows);
});

// Get info about room by hotel name & room number
hotelroute.get("/hotels/:hotelName/chambres/:roomNumber", async (req, res) => {
    const room = await pool.query<Chambre>("SELECT * FROM Chambre WHERE nomHotel = $1 AND numero = $2",
        [req.params.hotelName, req.params.roomNumber])

    res.json(room.rows);
});

// Get info about specific hotel & its rooms
hotelroute.get("/hotels/:hotelName", async (req, res) => {
    const hotels = await pool.query<Hotel>("SELECT * FROM Hotel WHERE nomHotel = $1", [req.params.hotelName]);
    const rooms = await pool.query<Chambre>("SELECT * FROM Chambre WHERE nomHotel = $1", [req.params.hotelName]);

    res.json({ hotel: hotels.rows, rooms: rooms.rows });
});

// Get info about specific chain & its hotels
hotelroute.get("/chaines/:chainName", async (req, res) => {
    const chain = await pool.query<ChaineHoteliere>("SELECT * FROM ChaineHoteliere WHERE nomChaine = $1",
        [req.params.chainName]);
    const hotels = await pool.query<Hotel>('SELECT * FROM Hotel WHERE nomChaine = $1', [req.params.chainName]);

    res.json({ chain: chain.rows, hotels: hotels.rows });
});


// Create new hotel at localhost:8080/hotels by providing necessary fields in request query
hotelroute.post("/hotels", async (req, res) => {
    const { rows } = await pool.query<Hotel>(`
    INSERT INTO Hotel (
        nomHotel, 
        nomChaine, 
        classification, 
        adresse, 
        courriel, 
        nombreChambres, 
        nasGestionnaire
	) 
	VALUES
    (
		$1, $2, $3, $4, $5, $6
	)
	RETURNING *`,
        [
            req.query.nomHotel,
            req.query.nomChaine,
            req.query.classification,
            req.query.adresse,
            req.query.courriel,
            req.query.nombreChambres,
            req.query.nasGestionnaire
        ]
    );

    res.json(rows[0]);
});

export { hotelroute };
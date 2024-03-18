import express from "express";
import { pool } from "../database";

const app = express();
const hotelroute = express.Router()

// Display all hotels
hotelroute.get("/", async (req, res) => {
    const hotels = await pool.query<Hotel>('SELECT * FROM Hotel');

    res.json(hotels.rows);
});

// Get hotel by name
hotelroute.get("/:hotelName", async (req, res) => {
    const hotels = await pool.query<Hotel>("SELECT * from Hotel WHERE nomHotel = $1", [req.params.hotelName]);
    const rooms = await pool.query<Chambre>("SELECT * from Chambre WHERE nomHotel = $1", [req.params.hotelName]);

    res.json({hotel: hotels.rows, rooms: rooms.rows});
});

// Redirect /:hotelName/chambres to /:hotelName
hotelroute.get("/:hotelName/chambres", (req, res) => {
    const { hotelName } = req.params;
    res.redirect(`/hotels/${hotelName}`);
});

// Get room by hotel name & room number
hotelroute.get("/:hotelName/chambres/:roomNumber", async (req, res) => {
    const room = await pool.query<Chambre>("SELECT * from Chambre WHERE nomHotel = $1 AND numero = $2", 
                                  [req.params.hotelName, req.params.roomNumber])
    
    res.json(room.rows);
});

// Create new hotel at localhost:3000/hotels by providing necessary fields in request query
hotelroute.post("/", async (req, res) => {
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
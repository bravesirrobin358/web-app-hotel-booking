import express, { query } from "express";
import { pool } from "../database";

const app = express();
const hotelroute = express.Router()

hotelroute.post("/login", async (req, res) => {
    const { username, password } = req.body;

    const user = await pool.query(
        `SELECT * from Utilisateur WHERE nomUtilisateur = '` + username +
        `' AND motDePasse = '` + password + `'`
    );

    // User + password combo not found
    if (user.rows.length === 0) {
        return res.status(401).json({ message: "Invalid username or password." });
    }

    // Check which role this user is
    const nas = user.rows[0].nas;
    const employeQuery = await pool.query("SELECT * FROM Employe WHERE nas = $1", [nas]);
    const clientQuery = await pool.query("SELECT * FROM Client WHERE nas = $1", [nas]);

    let role: string;
    if (employeQuery.rows.length > 0) {
        // User is employee
        role = "employee";
    } else if (clientQuery.rows.length > 0) {
        // User is client
        role = "client";
    } else {
        return res.status(401).json({ message: "User not found in employees or clients." });
    }
    res.json({ role: role, nas: nas })
});


// Page used: Chambres.js (home page)
// Get all rooms & associated hotel info based on filter criteria
hotelroute.get("/chambres", async (req, res) => {
    let queryString = `
    SELECT chambre.*, hotel.nomHotel, hotel.nomChaine, hotel.classification, hotel.adresse, hotel.courriel, hotel.nombreChambres
    FROM Chambre AS chambre
    JOIN Hotel AS hotel ON chambre.nomHotel = hotel.nomHotel
    WHERE 1=1`;

    // Dates
    let dateDebut = req.query.dateDebut;
    let dateFin = req.query.dateFin;
    // Chambres
    let capacite = req.query.capacite;
    let prixMax = req.query.prixMax;
    let vue = req.query.vue;
    // Hotels
    let minHotelRating = req.query.minHotelRating;
    let nomChaine = req.query.nomChaine;
    let hotelNombreChambres = req.query.hotelNombreChambres;

    if (dateDebut != null || dateFin != null) {
        queryString +=
            ` AND NOT EXISTS (
            SELECT 1
            FROM Location AS location
            WHERE chambre.numero = location.numero
            AND chambre.nomHotel = location.nomHotel
            AND NOT (`;

        if (dateFin != null) {
            queryString += `location.dateDebut > '` + dateFin.toString() + `'`;

            if (dateDebut != null) {
                queryString += ` OR location.dateFin < '` + dateDebut.toString() + `'`;
            }
        } else if (dateDebut != null) {
            queryString += ` location.dateFin < '` + dateDebut.toString() + `'`;
        }
        queryString += `))`
    }
    if (capacite != null) {
        queryString += ` AND chambre.capacite = ` + capacite;
    }
    if (prixMax != null) {
        queryString += ` AND chambre.prix <= ` + prixMax;
    }
    if (vue != null) {
        queryString += ` AND chambre.vue = '` + vue + `'`;
    }
    if (minHotelRating != null) {
        queryString += ` AND hotel.classification >= ` + minHotelRating;
    }
    if (nomChaine != null) {
        queryString += ` AND hotel.nomChaine = '` + nomChaine + `'`;
    }
    if (hotelNombreChambres != null) {
        queryString += ` AND hotel.nombreChambres = ` + hotelNombreChambres;
    }

    const rooms = await pool.query(queryString);

    res.json(rooms.rows)
});


// Page used: Chambres.js (client home page), EmployeeManageHotels.js
// Get all chains
hotelroute.get("/chaines", async (req, res) => {
    const chains = await pool.query<ChaineHoteliere>("SELECT * FROM ChaineHoteliere");

    res.json(chains.rows);
});


// Page used: Chambre.js (reservation page for each room)
// Get info about room by hotel name & room number
hotelroute.get("/chambre", async (req, res) => {
    let nomHotel = req.query.nomHotel;
    let numero = req.query.numero;

    const room = await pool.query<Chambre>(
        `SELECT chambre.*, hotel.*, chaine.*
        FROM Chambre AS chambre
        JOIN Hotel AS hotel ON chambre.nomHotel = hotel.nomHotel
        JOIN ChaineHoteliere AS chaine ON hotel.nomChaine = chaine.nomChaine
        WHERE chambre.nomHotel = $1 AND chambre.numero = $2`,
        [nomHotel, numero]
    );

    res.json(room.rows);
});


// Page used: Chambre.js (reservation page for each room)
// Get commodities of room by room number & hotel name
hotelroute.get("/chambre/commodites", async (req, res) => {
    let nomHotel = req.query.nomHotel;
    let numero = req.query.numero;

    const commodities = await pool.query(
        `SELECT commodite FROM ChambreCommodite WHERE nomHotel = $1 AND numero = $2`,
        [nomHotel, numero]
    );

    res.json(commodities.rows);
});


// Page used: Chambre.js (reservation page for each room)
// Get room problems by room number & hotel name
hotelroute.get("/chambre/problemes", async (req, res) => {
    let nomHotel = req.query.nomHotel;
    let numero = req.query.numero;

    const problems = await pool.query(
        `SELECT probleme FROM ChambreProbleme WHERE nomHotel = $1 AND numero = $2`,
        [nomHotel, numero]
    );

    res.json(problems.rows);
});


// Page used: Chambre.js (reservation page for each room)
// Get phone numbers of hotel by hotel name
hotelroute.get("/hotel/telephones", async (req, res) => {
    let nomHotel = req.query.nomHotel;

    const phones = await pool.query(
        `SELECT numeroTelephone FROM Hotel_NumeroTelephone WHERE nomHotel = $1`,
        [nomHotel]
    );

    res.json(phones.rows);
});


// Page used: Chambre.js (reservation page for each room)
// Get phone numbers of chain by chain name
hotelroute.get("/chain/telephones", async (req, res) => {
    let nomChaine = req.query.nomChaine;

    const phones = await pool.query(
        `SELECT numeroTelephone FROM ChaineHoteliere_NumeroTelephone WHERE nomChaine = $1`,
        [nomChaine]
    );

    res.json(phones.rows);
});


// Page used: Chambre.js (reservation page for each room)
// Get emails of chain by chain name
hotelroute.get("/chain/courriels", async (req, res) => {
    let nomChaine = req.query.nomChaine;

    const phones = await pool.query(`
        SELECT courriel 
        FROM ChaineHoteliere_Courriel 
        WHERE nomChaine = $1
        `, [nomChaine]
    );

    res.json(phones.rows);
});


// Page used: Chambre.js (reservation page for each room)
// Get existing reservations for this room by hotel name & room number
hotelroute.get("/chambre/locations", async (req, res) => {
    let nomHotel = req.query.nomHotel;
    let numero = req.query.numero;

    const reservations = await pool.query(
        `SELECT * FROM Location WHERE nomHotel = $1 AND numero = $2`,
        [nomHotel, numero]
    );

    res.json(reservations.rows);
});


// Page used: Chambre.js (reservation page for each room)
// Make new reservation
hotelroute.post("/chambre/reserver", async (req, res) => {
    try {
        const { id, userNas, roomNumber, hotelName, startDate, endDate, reservationDate } = req.body;

        const { rows } = await pool.query<HotelLocation>(`
        INSERT INTO Location
        (
            id,
            dateDebut,
            dateFin,
            dateReserve,
            nasClient,
            numero,
            nomHotel,
            nasEmploye,
            estEnregistre
        ) 
        VALUES
        ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *`,
            [
                id,
                startDate,
                endDate,
                reservationDate,
                userNas,
                roomNumber,
                hotelName,
                null,
                false
            ]
        );

        res.json({ rows });
    } catch (error) {
        console.error("Error while reserving room: " + error);
        res.status(500).json({ error: "An error occurred while reserving room." });
    }
})


// Page used: EmployeeCheckIn.js
// Get hotel info about the hotel that the employee works at, given NAS
hotelroute.get("/employe/hotel", async (req, res) => {
    let employeeNas = req.query.employeeNas;

    const hotel = await pool.query(
        `SELECT * FROM Hotel WHERE nomHotel IN (
            SELECT nomHotel
            FROM Travaille
            WHERE nas = $1
        )`, [employeeNas]
    );

    res.json(hotel.rows);
});


// Page used: EmployeeCheckIn.js
// Get existing reservations at the hotel that the employee works at, given NAS
hotelroute.get("/employe/reservations", async (req, res) => {
    let employeeNas = req.query.employeeNas;

    const reservations = await pool.query(`
        SELECT 
            Location.*, 
            Client.prenom AS clientPrenom, 
            Client.nomFamille AS clientNomFamille,
            Employe.prenom AS employePrenom,
            Employe.nomFamille AS employeNomFamille
        FROM Location 
        LEFT JOIN Utilisateur AS Client ON Location.nasClient = Client.nas
        LEFT JOIN Utilisateur AS Employe ON Location.nasEmploye = Employe.nas
        WHERE Location.nomHotel IN (
            SELECT nomHotel
            FROM Travaille
            WHERE nas = $1
        )`, [employeeNas]
    );
    res.json(reservations.rows);
});


// Page used: EmployeeCheckIn.js
// Check in reservation with employee NAS
hotelroute.put("/employe/checkin", async (req, res) => {
    try {
        const { id, nasEmploye } = req.body;

        const estEnregistre = true;

        await pool.query(`
            UPDATE Location
            SET nasEmploye = $1, estEnregistre = $2
            WHERE id = $3
        `, [nasEmploye, estEnregistre, id]);

        res.status(200).send("Check-in successful");
    } catch (error) {
        console.error("Error while checking in: " + error);
    }
});


// Page used: EmployeeCheckIn.js
// Get rooms at hotel that employee works at
hotelroute.get("/employe/chambresdisponibles", async (req, res) => {
    let nomHotel = req.query.nomHotel;
    let dateDebut = req.query.dateDebut;
    let dateFin = req.query.dateFin;

    try {
        let queryString = `
        SELECT DISTINCT chambre.* 
        FROM Chambre AS chambre
        WHERE chambre.nomHotel = '` + nomHotel + `'
        AND NOT EXISTS (
            SELECT 1
            FROM Location AS location
            WHERE location.nomHotel = chambre.nomHotel
            AND location.numero = chambre.numero
            AND NOT (
        `

        if (dateFin != null) {
            queryString += `location.dateDebut > '` + dateFin.toString() + `'`;

            if (dateDebut != null) {
                queryString += ` OR location.dateFin < '` + dateDebut.toString() + `'`;
            }
        } else if (dateDebut != null) {
            queryString += ` location.dateFin < '` + dateDebut.toString() + `'`;
        }
        queryString += `))`

        const rooms = await pool.query(queryString);

        res.json(rooms.rows);
    } catch (error) {
        console.error(error);
    }
});


// Page used: EmployeeCheckIn.js, EmployeeManageClients.js
// Get user profile info by NAS
hotelroute.get("/employe/clientprofil", async (req, res) => {

    let clientNas = req.query.clientNas;

    try {
        const client = await pool.query(`
            SELECT utilisateur.*, client.dateEnregistrement
            FROM Utilisateur AS utilisateur
            LEFT JOIN Client AS client ON utilisateur.nas = client.nas
            WHERE utilisateur.nas = $1
        `, [clientNas]);

        res.json(client.rows[0]);
    } catch (error) {
        console.error(error);
    }
});


// Page used: EmployeeCheckIn.js
// Get all existing usernames to prevent duplicate creations
hotelroute.get("/employe/nomutilisateurs", async (req, res) => {

    try {
        const usernames = await pool.query(`
            SELECT nomutilisateur
            FROM Utilisateur
        `);

        res.json(usernames.rows);
    } catch (error) {
        console.error(error);
    }
});


// Page used: EmployeeCheckIn.js, EmployeeManageClients.js
// Create new user client
hotelroute.post("/employe/nouveauclient", async (req, res) => {

    const { nas, adresse, prenom, nomFamille, nomUtilisateur, motDePasse, dateEnregistrement } = req.body;

    try {
        // Insert into Utilisateur table
        await pool.query(`
            INSERT INTO Utilisateur (nas, adresse, prenom, nomFamille, nomUtilisateur, motDePasse)
            VALUES ($1, $2, $3, $4, $5, $6)
        `, [nas, adresse, prenom, nomFamille, nomUtilisateur, motDePasse]);

        // Insert into Client table
        await pool.query(`
            INSERT INTO Client (nas, dateEnregistrement)
            VALUES ($1, $2)
        `, [nas, dateEnregistrement]);

        const newUser = await pool.query(`
            SELECT *
            FROM Utilisateur
            WHERE nas = $1
        `, [nas]);

        // Send new user back as response
        res.json(newUser.rows[0]);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error creating new client." });
    }
});


// Page used: EmployeeCheckIn.js
// Onsite rental creation
hotelroute.post("/employe/nouvellelocation", async (req, res) => {

    const { id, dateDebut, dateFin, dateReserve, nasClient, numero, nomHotel, nasEmploye, estEnregistre } = req.body;
    
    try {
        const newRental = await pool.query<HotelLocation>(`
        INSERT INTO Location
        (
            id,
            dateDebut,
            dateFin,
            dateReserve,
            nasClient,
            numero,
            nomHotel,
            nasEmploye,
            estEnregistre
        ) 
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
        `, [id, dateDebut, dateFin, dateReserve, nasClient, numero, nomHotel, nasEmploye, estEnregistre]);

        res.json({ newRental });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error creating onsite rental." });
    }
});


// Page used: EmployeeManageClients.js
// Get all clients & associated info
hotelroute.get("/employe/tousclients", async (req, res) => {

    try {
        const allClients = await pool.query(`
            SELECT client.*, utilisateur.*
            FROM Client as client
            LEFT JOIN Utilisateur as utilisateur 
            ON client.nas = utilisateur.nas
        `);

        res.json(allClients.rows);
    } catch (error) {
        console.error(error);
    }
});


// Page used: EmployeeManageClients.js
// Update client info
hotelroute.put('/employe/miseajourclient', async (req, res) => {
    const { nas, prenom, nomFamille, adresse, nomUtilisateur, motDePasse } = req.body;

    try {
        await pool.query(`
            UPDATE Utilisateur
            SET prenom = $1, nomFamille = $2, adresse = $3, nomUtilisateur = $4, motDePasse = $5
            WHERE nas = $6
        `, [prenom, nomFamille, adresse, nomUtilisateur, motDePasse, nas]);

        res.status(200).send("Check-in successful");
    } catch (error) {
        console.error(error);
    }
});


// Page used: EmployeeManageClients.js
// Delete client (utilisateur cascade) from db
hotelroute.delete('/employe/supprimerclient', async (req, res) => {

    const { nas } = req.body;

    try {
        await pool.query(`
            DELETE FROM Client WHERE nas = $1
        `, [nas]);

        await pool.query(`
            DELETE FROM Utilisateur WHERE nas = $1
        `, [nas]);

        res.status(200).send("Deletion of client successful");
    } catch (error) {
        console.error(error);
    }
});


// Page used: EmployeeManageClients.js
// Get all NAS in system
hotelroute.get("/employe/tousnas", async (req, res) => {
    try {
        const allNAS = await pool.query(`SELECT nas FROM Utilisateur`);

        res.json(allNAS.rows);
    } catch (error) {
        console.error(error);
    }
});


// Page used: EmployeeManageEmployees.js
// Get all employees & associated info
hotelroute.get("/employe/tousemployes", async (req, res) => {

    try {
        const allEmployees = await pool.query(`
            SELECT employe.*, utilisateur.*, travaille.nomHotel AS nomHotel
            FROM Employe AS employe
            LEFT JOIN Utilisateur as utilisateur ON employe.nas = utilisateur.nas
            LEFT JOIN Travaille AS travaille ON employe.nas = travaille.nas
        `);

        res.json(allEmployees.rows);
    } catch (error) {
        console.error(error);
    }
});

// Page used: EmployeeManageEmployees.js, EmployeeManageHotels.js, EmployeeManageRooms.js
// Get all hotels of all chains
hotelroute.get("/employe/toushotels", async (req, res) => {
    const hotelNames = await pool.query(`
        SELECT h.*, array_agg(ht.numeroTelephone) AS numerosTelephone
        FROM Hotel h
        LEFT JOIN Hotel_NumeroTelephone ht ON h.nomHotel = ht.nomHotel
        GROUP BY h.nomHotel
    `);

    res.json(hotelNames.rows);
});


// Page used: EmployeeManageEmployees.js
// Update employee info
hotelroute.put('/employe/miseajouremploye', async (req, res) => {
    const { nas, prenom, nomFamille, adresse, nomUtilisateur, motDePasse, ancienNomHotel, nomHotel, poste } = req.body;

    try {
        // Update Utilisateur table
        await pool.query(`
            UPDATE Utilisateur
            SET prenom = $1, nomFamille = $2, adresse = $3, nomUtilisateur = $4, motDePasse = $5
            WHERE nas = $6
        `, [prenom, nomFamille, adresse, nomUtilisateur, motDePasse, nas]);

        if (poste !== 'gestionnaire') { // Cannot change hotel or job of managers
            // Update Employe table
            await pool.query(`
                UPDATE Employe
                SET poste = $1
                WHERE nas = $2
            `, [poste, nas]);

            if (!ancienNomHotel && nomHotel) {
                // If employee didn't work at a hotel and now does
                await pool.query(`
                    INSERT INTO Travaille (nomHotel, nas)
                    VALUES ($1, $2)
                `, [nomHotel, nas]);

            } else if (ancienNomHotel && nomHotel) {
                // If employee is just switching hotels
                await pool.query(`
                    UPDATE Travaille
                    SET nomHotel = $1
                    WHERE nas = $2
                `, [nomHotel, nas]);

            } else if (ancienNomHotel && !nomHotel) {
                // If employee no longer works at a hotel
                await pool.query(`
                    DELETE FROM Travaille WHERE nas = $1
                `, [nas]);
            }
        }

        res.status(200).send("Employee information updated successfully");
    } catch (error) {
        console.error(error);
    }
});


// Page used: EmployeeManageEmployees.js
// Create new user client
hotelroute.post("/employe/nouvelemploye", async (req, res) => {

    const { nas, adresse, prenom, nomFamille, nomUtilisateur, motDePasse, nomHotel, poste } = req.body;

    try {
        // Insert into Utilisateur table
        await pool.query(`
            INSERT INTO Utilisateur (nas, adresse, prenom, nomFamille, nomUtilisateur, motDePasse)
            VALUES ($1, $2, $3, $4, $5, $6)
        `, [nas, adresse, prenom, nomFamille, nomUtilisateur, motDePasse]);

        // Insert into Client table
        await pool.query(`
            INSERT INTO Employe (nas, poste)
            VALUES ($1, $2)
        `, [nas, poste]);

        if (nomHotel !== "") {
            // Insert into Travaille table
            await pool.query(`
                INSERT INTO Travaille (nomHotel, nas)
                VALUES ($1, $2)
            `, [nomHotel, nas])
        }

        res.status(200).send("Employee created successfully");
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error creating new employee." });
    }
});


// Page used: EmployeeManageEmployees.js
// Delete employee
hotelroute.delete('/employe/supprimeremploye', async (req, res) => {

    const { nas } = req.body;

    try {
        await pool.query(`
            DELETE FROM Employe WHERE nas = $1
        `, [nas]);

        await pool.query(`
            DELETE FROM Utilisateur WHERE nas = $1
        `, [nas]);

        res.status(200).send("Deletion of employee successful");
    } catch (error) {
        console.error(error);
    }
});


// Page used: EmployeeManageHotels.js
// Create new hotel
hotelroute.post("/employe/nouvelhotel", async (req, res) => {

    const { nomHotel, nomChaine, classification, adresse, courriel, nombreChambres, nasGestionnaire, numerosTelephone } = req.body;

    try {
        // Change employee's job
        await pool.query(`
            UPDATE Employe
            SET poste = 'gestionnaire'
            WHERE nas = $1
        `, [nasGestionnaire]);

        // Insert hotel
        await pool.query<Hotel>(`
        INSERT INTO Hotel 
        (
            nomHotel, 
            nomChaine, 
            classification, 
            adresse, 
            courriel, 
            nombreChambres, 
            nasGestionnaire
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
            `, [
            nomHotel,
            nomChaine,
            classification,
            adresse,
            courriel,
            nombreChambres,
            nasGestionnaire
        ]
        );

        // Change employee's hotel
        await pool.query(`
            UPDATE Travaille
            SET nomHotel = $1
            WHERE nas = $2
        `, [nomHotel, nasGestionnaire]);

        if (numerosTelephone[0] !== null) {
            for (const numeroTelephone of numerosTelephone) {
                await pool.query(`
                    INSERT INTO Hotel_NumeroTelephone (nomHotel, numeroTelephone)
                    VALUES ($1, $2)
                `, [nomHotel, numeroTelephone]);
            }
        }

        res.status(200).send("Hotel creation successful.");

    } catch (error) {
        console.error(error);
    }
});


// Page used: EmployeeManageHotels.js
// Edit hotel info
hotelroute.put('/employe/miseajourhotel', async (req, res) => {
    const { ancienNomHotel, nomHotel, nomChaine, classification, adresse, courriel, numerosTelephone } = req.body;

    try {
        // Update Hotel table
        await pool.query(`
            UPDATE Hotel
            SET nomHotel = $2, nomChaine = $3, classification = $4, adresse = $5, courriel = $6
            WHERE nomHotel = $1
        `, [ancienNomHotel, nomHotel, nomChaine, classification, adresse, courriel]);

        // Delete existing phone numbers associated with the hotel
        await pool.query(`
            DELETE FROM Hotel_NumeroTelephone
            WHERE nomHotel = $1
        `, [nomHotel]);

        // Insert new phone numbers into Hotel_NumeroTelephone table
        if (numerosTelephone[0] !== null) {
            for (const numeroTelephone of numerosTelephone) {
                await pool.query(`
                    INSERT INTO Hotel_NumeroTelephone (nomHotel, numeroTelephone)
                    VALUES ($1, $2)
                `, [nomHotel, numeroTelephone]);
            }
        }

        res.status(200).send("Hotel information updated successfully");
    } catch (error) {
        console.error(error);
    }
});


// Page used: EmployeeManageHotels.js
// Delete hotel from db
hotelroute.delete('/employe/supprimerhotel', async (req, res) => {

    const { nomHotel, nasGestionnaire } = req.body;

    try {
        await pool.query(`
            UPDATE Employe
            SET poste = 'receptionniste'
            WHERE nas = $1
        `, [nasGestionnaire]);

        await pool.query(`
            DELETE FROM Hotel WHERE nomHotel = $1
        `, [nomHotel]);

        res.status(200).send("Deletion of hotel successful");
    } catch (error) {
        console.error(error);
    }
});


// Page used: EmployeeManageRooms.js
// Get all rooms in db
hotelroute.get('/employe/touteschambres', async (req, res) => {
    try {
        const rooms = await pool.query(`
            SELECT 
                Chambre.*, 
                array_agg(DISTINCT Chambreprobleme.probleme) AS problems, 
                array_agg(DISTINCT Chambrecommodite.commodite) AS commodities
            FROM Chambre
            LEFT JOIN Chambreprobleme 
                ON Chambre.numero = Chambreprobleme.numero AND 
                    Chambre.nomHotel = Chambreprobleme.nomHotel
            LEFT JOIN Chambrecommodite 
                ON Chambre.numero = Chambrecommodite.numero AND 
                    Chambre.nomHotel = Chambrecommodite.nomHotel
            GROUP BY Chambre.numero, Chambre.nomHotel
        `);

        res.json(rooms.rows);
    } catch (error) {
        console.error(error);
    }
})


// Page used: EmployeeManageRooms.js
// Update room
hotelroute.put('/employe/miseajourchambre', async (req, res) => {
    const { numero, nomHotel, prix, capacite, vue, peutEtreEtendue, commodites, problemes } = req.body;

    try {
        // Update Chambre table
        await pool.query(`
            UPDATE Chambre
            SET prix = $3, capacite = $4, vue = $5, peutEtreEtendue = $6
            WHERE numero = $1 AND nomHotel = $2
        `, [numero, nomHotel, prix, capacite, vue, peutEtreEtendue]);

        // Delete existing records from ChambreProbleme table for the given room
        await pool.query(`
            DELETE FROM ChambreProbleme
            WHERE numero = $1 AND nomHotel = $2
        `, [numero, nomHotel]);

        // Insert new records into ChambreProbleme table for the given room
        if (problemes[0] !== null) {
            for (const probleme of problemes) {
                await pool.query(`
                    INSERT INTO ChambreProbleme (numero, nomHotel, probleme)
                    VALUES ($1, $2, $3)
                `, [numero, nomHotel, probleme]);
            }
        }

        // Delete existing records from ChambreCommodite table for the given room
        await pool.query(`
            DELETE FROM ChambreCommodite
            WHERE numero = $1 AND nomHotel = $2
        `, [numero, nomHotel]);

        // Insert new records into ChambreCommodite table for the given room
        if (commodites[0] !== null) {
            for (const commodite of commodites) {
                await pool.query(`
                    INSERT INTO ChambreCommodite (numero, nomHotel, commodite)
                    VALUES ($1, $2, $3)
                `, [numero, nomHotel, commodite]);
            }
        }

        res.status(200).send("Room information updated successfully");
    } catch (error) {
        console.error(error);
    }
});


// Page used: EmployeeManageRooms.js
// Delete room from db
hotelroute.delete('/employe/supprimerchambre', async (req, res) => {

    const { numero, nomHotel } = req.body;
    try {
        await pool.query(`
            DELETE FROM Chambre WHERE numero = $1 AND nomHotel = $2
        `, [numero, nomHotel]);

        res.status(200).send("Deletion of room successful");
    } catch (error) {
        console.error(error);
    }
});


// Page used: EmployeeManageRooms.js
// Get all room numbers in given hotel
hotelroute.get('/employe/numerosdhotel', async (req, res) => {
    let nomHotel = req.query.nomHotel;

    try {
        const roomNumbers = await pool.query(`
            SELECT Chambre.numero
            FROM Chambre WHERE nomHotel = $1
        `, [nomHotel]);

        res.json(roomNumbers.rows);
    } catch (error) {
        console.error(error);
    }
});


// Page used: EmployeeManageRooms.js
// Create new room
hotelroute.post("/employe/nouvellechambre", async (req, res) => {

    const { numero, nomHotel, prix, capacite, vue, peutEtreEtendue, commodites, problemes } = req.body;

    try {
        // Insert into Chambre table
        await pool.query(`
            INSERT INTO Chambre (numero, nomHotel, prix, capacite, peutEtreEtendue, vue)
            VALUES ($1, $2, $3, $4, $5, $6)
        `, [numero, nomHotel, prix, capacite, peutEtreEtendue, vue]);

        if (commodites[0] !== null) {
            // Insert into ChambreCommodites table
            for (const commodite of commodites) {
                await pool.query(`
                    INSERT INTO ChambreCommodite (numero, nomHotel, commodite)
                    VALUES ($1, $2, $3)
                    `, [numero, nomHotel, commodite]
                );
            }
        }

        if (problemes[0] !== null) {
            // Insert into ChambreProblemes table
            for (const probleme of problemes) {
                await pool.query(`
                    INSERT INTO ChambreProbleme (numero, nomHotel, probleme)
                    VALUES ($1, $2, $3)
                    `, [numero, nomHotel, probleme]
                );
            }
        }

        res.status(200).json({ message: "New room created successfully." });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error creating new client." });
    }
});

// Page used: EmployeeManageChains.js
// Get all chains
hotelroute.get('/employe/touteschaines', async (req, res) => {

    try {
        const chains = await pool.query(`
            SELECT chaine.*, 
                    array_agg(DISTINCT chainecourriel.courriel) AS emails, 
                    array_agg(DISTINCT chainetelephoone.numeroTelephone) AS telephones
            FROM ChaineHoteliere chaine
            LEFT JOIN ChaineHoteliere_Courriel chainecourriel 
                ON chaine.nomChaine = chainecourriel.nomChaine
            LEFT JOIN ChaineHoteliere_NumeroTelephone chainetelephoone 
                ON chaine.nomChaine = chainetelephoone.nomChaine
            GROUP BY chaine.nomChaine
        `);

        res.json(chains.rows);
    } catch (error) {
        console.error(error);
    }
});


// Page used: EmployeeManageChains.js
// Update chain
hotelroute.put('/employe/miseajourchaine', async (req, res) => {
    const { ancienNomChaine, nomChaine, adresseBureauxCentraux, courriels, telephones } = req.body;

    try {
        // Delete existing records from ChaineHoteliere_Courriel table
        await pool.query(`
            DELETE FROM ChaineHoteliere_Courriel
            WHERE nomChaine = $1
        `, [ancienNomChaine]);

        // Insert new records into ChaineHoteliere_Courriel table for the given chain
        if (courriels[0] !== null) {
            for (const courriel of courriels) {
                await pool.query(`
                    INSERT INTO ChaineHoteliere_Courriel (nomChaine, courriel)
                    VALUES ($1, $2)
                `, [ancienNomChaine, courriel]);
            }
        }

        // Delete existing records from ChaineHoteliere_Courriel table
        await pool.query(`
            DELETE FROM ChaineHoteliere_NumeroTelephone
            WHERE nomChaine = $1
        `, [ancienNomChaine]);

        // Insert new records into ChaineHoteliere_Courriel table for the given chain
        if (telephones[0] !== null) {
            for (const telephone of telephones) {
                await pool.query(`
                    INSERT INTO ChaineHoteliere_NumeroTelephone (nomChaine, numeroTelephone)
                    VALUES ($1, $2)
                `, [ancienNomChaine, telephone]);
            }
        }

        // Update ChaineHoteliere table
        await pool.query(`
            UPDATE ChaineHoteliere
            SET nomChaine = $2, adresseBureauxCentraux = $3
            WHERE nomChaine = $1
        `, [ancienNomChaine, nomChaine, adresseBureauxCentraux]);

        res.status(200).send("Room information updated successfully");
    } catch (error) {
        console.error(error);
    }
});


// Page used: EmployeeManageChains.js
// Delete chain from db
hotelroute.delete('/employe/supprimerchaine', async (req, res) => {

    const { nomChaine } = req.body;

    try {
        await pool.query(`
            DELETE FROM ChaineHoteliere WHERE nomChaine = $1
        `, [nomChaine]);

        res.status(200).send("Deletion of chain successful");
    } catch (error) {
        console.error(error);
    }
});


// Page used: EmployeeManageChains.js
// Create new chain
hotelroute.post("/employe/nouvellechaine", async (req, res) => {

    const { nomChaine, nombreHotels, adresseBureauxCentraux, courriels, telephones } = req.body;

    try {
        // Insert into ChaineHoteliere table
        await pool.query(`
            INSERT INTO ChaineHoteliere (nomChaine, nombreHotels, adresseBureauxCentraux)
            VALUES ($1, $2, $3)
        `, [nomChaine, nombreHotels, adresseBureauxCentraux]);

        if (courriels[0] !== null) {
            // Insert into ChaineHoteliere_Courriel table
            for (const courriel of courriels) {
                await pool.query(`
                    INSERT INTO ChaineHoteliere_Courriel (nomChaine, courriel)
                    VALUES ($1, $2)
                    `, [nomChaine, courriel]
                );
            }
        }

        if (telephones[0] !== null) {
            // Insert into ChambreProblemes table
            for (const telephone of telephones) {
                await pool.query(`
                    INSERT INTO ChaineHoteliere_NumeroTelephone (nomChaine, numeroTelephone)
                    VALUES ($1, $2)
                    `, [nomChaine, telephone]
                );
            }
        }

        res.status(200).json({ message: "New chain created successfully." });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error creating new chain." });
    }
});


export { hotelroute };
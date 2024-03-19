import express from "express";
import path from "path";
import fs from "fs";
import cors from "cors";
import { pool } from "./database";
import { hotelroute } from "./routes/hotels";

const app = express();

declare global {
    export type ChaineHoteliere = {
        nomChaine: string;
        nombreHotels: number;
        adresseBureauxCentraux: string;
    }

	export type Hotel = {
        nomHotel: string;
        nomChaine: string;
        classification: number;
        adresse: string; 
        courriel: string;
        nombreChambres: number;
        nasGestionnaire: number;
    }

    export type Chambre = {
        numero: number;
        nomHotel: string;
        prix: number;
        capacite: number;
        peutEtreEntendue: boolean;
        vue: string;
    }

    export type HotelLocation = {
        dateDebut: Date;
        dateFin: Date;
        dateReserve: Date;
        nasClient: number;
        numero: number;
        nomHotel: string;
        nasEmploye: number;
        estEnregistre: boolean;
    }
}

(async () => {
    // TABLE CREATION
    // ChaineHoteliere
    await pool.query(`
    CREATE TABLE IF NOT EXISTS ChaineHoteliere 
    (
    nomChaine VARCHAR(255) NOT NULL UNIQUE, 
    nombreHotels integer NOT NULL CHECK(nombreHotels >= 0), 
    adresseBureauxCentraux VARCHAR(255) NOT NULL UNIQUE,
    PRIMARY KEY (nomChaine)
    )
    `);

    // ChaineHoteliere_Courriel
    await pool.query(`
    CREATE TABLE IF NOT EXISTS ChaineHoteliere_Courriel 
    (
    nomChaine VARCHAR(255) NOT NULL,
    courriel VARCHAR(255) NOT NULL UNIQUE,
    PRIMARY KEY (courriel),
    FOREIGN KEY (nomChaine) REFERENCES ChaineHoteliere (nomChaine)
    ON DELETE CASCADE
    )
    `);

    // ChaineHoteliere_NumeroTelephone
    await pool.query(`
    CREATE TABLE IF NOT EXISTS ChaineHoteliere_NumeroTelephone 
    (
    nomChaine VARCHAR(255) NOT NULL,
    numeroTelephone BIGINT NOT NULL UNIQUE,
    PRIMARY KEY (numeroTelephone),
    FOREIGN KEY (nomChaine) REFERENCES ChaineHoteliere (nomChaine)
    ON DELETE CASCADE
    )
    `);
    
    // Utilisateur
    await pool.query(`
    CREATE TABLE IF NOT EXISTS Utilisateur 
    (
    nas NUMERIC(9,0) NOT NULL UNIQUE,
    adresse VARCHAR(255) NOT NULL,
    prenom VARCHAR(255) NOT NULL,
    nomFamille VARCHAR(255) NOT NULL,
    nomUtilisateur VARCHAR(255) NOT NULL UNIQUE,
    motDePasse VARCHAR(255) NOT NULL,
    PRIMARY KEY (nas)
    )
    `);

    // Client
    await pool.query(`
    CREATE TABLE IF NOT EXISTS Client 
    (
    nas NUMERIC(9,0) NOT NULL UNIQUE,
    dateEnregistrement Date NOT NULL,
    PRIMARY KEY (nas),
    FOREIGN KEY (nas) REFERENCES Utilisateur (nas)
    ON DELETE CASCADE
    )
    `);

    // Employe
    await pool.query(`
    CREATE TABLE IF NOT EXISTS Employe 
    (
    nas NUMERIC(9,0) NOT NULL UNIQUE,
    poste VARCHAR(255) NOT NULL,
    PRIMARY KEY (nas),
    FOREIGN KEY (nas) REFERENCES Utilisateur (nas)
    ON DELETE CASCADE
    )
    `);

    // Hotel
    await pool.query(`
    CREATE TABLE IF NOT EXISTS Hotel
    (
    nomHotel VARCHAR(255) NOT NULL UNIQUE,
    nomChaine VARCHAR(255) NOT NULL, 
    classification INTEGER NOT NULL CHECK(classification > 0 and classification <= 5), 
    adresse VARCHAR(255) NOT NULL UNIQUE,
    courriel VARCHAR(255) NOT NULL UNIQUE,
    nombreChambres INTEGER NOT NULL CHECK(nombreChambres >= 0),
    nasGestionnaire NUMERIC(9,0) NOT NULL,
    PRIMARY KEY (nomHotel),
    FOREIGN KEY (nomChaine) REFERENCES ChaineHoteliere (nomChaine)
    ON DELETE CASCADE,
    FOREIGN KEY (nasGestionnaire) REFERENCES Employe (nas)
    ON DELETE SET NULL
    )
    `);

    // Travaille
    await pool.query(`
    CREATE TABLE IF NOT EXISTS Travaille 
    (
    nomHotel VARCHAR(255),
    nas NUMERIC(9,0),
    PRIMARY KEY (nas),
    FOREIGN KEY (nomHotel) REFERENCES Hotel (nomHotel)
    ON DELETE CASCADE,
    FOREIGN KEY (nas) REFERENCES Employe (nas)
    ON DELETE CASCADE
    )
    `);

    // Hotel_NumeroTelephone
    await pool.query(`
    CREATE TABLE IF NOT EXISTS Hotel_NumeroTelephone 
    (
    nomHotel VARCHAR(255) NOT NULL,
    numeroTelephone BIGINT NOT NULL UNIQUE,
    PRIMARY KEY (numeroTelephone),
    FOREIGN KEY (nomHotel) REFERENCES Hotel (nomHotel)
    ON DELETE CASCADE
    )
    `);

    // Chambre
    await pool.query(`
    CREATE TABLE IF NOT EXISTS Chambre 
    (
    numero INTEGER CHECK(numero >= 0),
    nomHotel VARCHAR(255) NOT NULL,
    prix DECIMAL(11,2) NOT NULL,
    capacite INTEGER NOT NULL CHECK(capacite >= 0),
    peutEtreEntendue BOOL NOT NULL,
    vue VARCHAR(255) NOT NULL CHECK(vue IN ('MONTAGNE', 'MER', 'AUCUN')),
    PRIMARY KEY (numero, nomHotel),
    FOREIGN KEY (nomHotel) REFERENCES Hotel (nomHotel)
    ON DELETE CASCADE
    )
    `);
    
    // ChambreProbleme
    await pool.query(`
    CREATE TABLE IF NOT EXISTS ChambreProbleme 
    (
    numero INTEGER NOT NULL,
    nomHotel VARCHAR(255) NOT NULL,
    probleme VARCHAR(255) NOT NULL,
    PRIMARY KEY (numero, nomHotel, probleme),
    FOREIGN KEY (numero, nomHotel) REFERENCES Chambre (numero, nomHotel)
    ON DELETE CASCADE
    )
    `);

    // ChambreCommodite
    await pool.query(`
    CREATE TABLE IF NOT EXISTS ChambreCommodite 
    (
    numero INTEGER NOT NULL,
    nomHotel VARCHAR(255) NOT NULL,
    commodite VARCHAR(255) NOT NULL,
    PRIMARY KEY (numero, nomHotel, commodite),
    FOREIGN KEY (numero, nomHotel) REFERENCES Chambre (numero, nomHotel)
    ON DELETE CASCADE
    )
    `);

    // Location
    await pool.query(`
    CREATE TABLE IF NOT EXISTS Location 
    (
    dateDebut Date NOT NULL,
    dateFin Date NOT NULL,
    dateReserve Date,
    nasClient NUMERIC(9,0) NOT NULL,
    numero INTEGER NOT NULL,
    nomHotel VARCHAR(255) NOT NULL,
    nasEmploye NUMERIC(9,0),
    estEnregistre BOOL,
    PRIMARY KEY (dateDebut, numero, nomHotel),
    FOREIGN KEY (numero, nomHotel) REFERENCES Chambre (numero, nomHotel)
    ON DELETE CASCADE,
    FOREIGN KEY (nasClient) REFERENCES Client (nas)
    ON DELETE CASCADE,
    FOREIGN KEY (nasEmploye) REFERENCES Employe (nas)
    ON DELETE SET NULL
    )
    `);

    // CREATE TRIGGERS
    const triggerCreate = fs.readFileSync(path.join(__dirname, './sql/declencheurs.sql')).toString();
    await pool.query(triggerCreate);
    // DATA INSERTION
    const dataInsertion = fs.readFileSync(path.join(__dirname, './sql/datainsertion.sql')).toString();
    await pool.query(dataInsertion);
})();

app.post("/login", async (req, res) => {
    const username = req.query.username;
    const password = req.query.password;
    const { rows } = await pool.query(
        "SELECT * from Utilisateur WHERE nomUtilisateur = $1 AND motDePasse = $2",
        [username, password], 
    );

    // User + password combo not found
    if (rows.length === 0) {
        return res.json({ message: "Invalid username or password." });
    }

    // Check which role this user is
    const { nas } = rows[0].nas;
    const employeQuery = await pool.query("SELECT * FROM Employe WHERE nas = $1", nas);
    const clientQuery = await pool.query("SELECT * FROM Client WHERE nas = $1", nas);

    if (employeQuery.rows.length > 0) {
        // User is employee
        res.json({ role: "employee" })
    } else if (clientQuery.rows.length > 0) {
        // User is client
        res.json({ role: "client" })
    } else {
        return res.json({ message: "User not found in employees or clients." });
    }

    res.json({ message: "Login successful" })
});

app.use(cors());

// Routes
app.use("/", hotelroute);

const port = 8080;
app.listen(port, () => {
    console.log(`eHotels listening on port ${port}`);
});
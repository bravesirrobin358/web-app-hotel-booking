import express from "express";
import fs from "fs";
import cors from "cors";
import { pool } from "./database";
import { hotelroute } from "./routes/hotels";
import { loginroute } from "./routes/login";
import path from "path";

const app = express();
const port = 3000;

declare global {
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
}

(async () => {
    // TABLE CREATION
    // ChaineHoteliere
    await pool.query(`
    CREATE TABLE IF NOT EXISTS ChaineHoteliere 
    (
    nomChaine VARCHAR(255) NOT NULL UNIQUE, 
    nombreHotels integer NOT NULL CHECK(nombreHotels >= 0), 
    addresseBureauxCentraux VARCHAR(255) NOT NULL UNIQUE,
    PRIMARY KEY (nomChaine)
    )
    `);

    // ChaineHoteliere_Courriel
    await pool.query(`
    CREATE TABLE IF NOT EXISTS ChaineHoteliere_Courriel 
    (
    nomChaine VARCHAR(255) NOT NULL,
    courriel VARCHAR(255) NOT NULL,
    PRIMARY KEY (courriel),
    UNIQUE (nomChaine, courriel),
    FOREIGN KEY (nomChaine) REFERENCES ChaineHoteliere (nomChaine)
    ON DELETE CASCADE
    )
    `);

    // ChaineHoteliere_NumeroTelephone
    await pool.query(`
    CREATE TABLE IF NOT EXISTS ChaineHoteliere_NumeroTelephone 
    (
    nomChaine VARCHAR(255) NOT NULL,
    numeroTelephone BIGINT NOT NULL,
    PRIMARY KEY (numeroTelephone),
    UNIQUE (nomChaine, numeroTelephone),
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
    dateReserve Date,
    dateFin Date NOT NULL,
    nasClient NUMERIC(9,0) NOT NULL,
    numero INTEGER NOT NULL,
    nomHotel VARCHAR(255) NOT NULL,
    nasEmploye NUMERIC(9,0) NOT NULL,
    PRIMARY KEY (dateDebut, numero, nomHotel),
    FOREIGN KEY (numero, nomHotel) REFERENCES Chambre (numero, nomHotel)
    ON DELETE CASCADE,
    FOREIGN KEY (nasClient) REFERENCES Client (nas)
    ON DELETE CASCADE,
    FOREIGN KEY (nasEmploye) REFERENCES Employe (nas)
    ON DELETE SET NULL
    )
    `);

    // DATA INSERTION
    const dataInsertion = fs.readFileSync(path.join(__dirname, './sql/datainsertion.sql')).toString();
    await pool.query(dataInsertion);
})();

app.use(cors());

// Routes
app.use("/hotels", hotelroute)
app.use("/login", loginroute)

app.listen(port, () => {
    console.log(`eHotels listening on port ${port}`);
});
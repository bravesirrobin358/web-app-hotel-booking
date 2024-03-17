import express from "express";
import { pool } from "../database";

const app = express();
const hotelroute = express.Router()

// Display all hotels
hotelroute.get("/", (req, res) => {
    console.log("Hotels router working")
    res.send("Hotels page")
});

// Display hotel by id
hotelroute.get("/:id", (req, res) => {
    console.log("Hotel router id", req.params.id, "working")
    res.send(req.params.id)
});


export { hotelroute };
import express from "express";
import { pool } from "../database";

const app = express();
const loginroute = express.Router()

loginroute.get("/", (req, res) => {
    console.log("Login router working")
    res.send("Login page")
});

export { loginroute };
const express = require("express");
const app = express();
const port = 3000;

const stuff = [''];

app.get("/", (req, res) => {
    res.json(stuff);
});

app.post("/:s", (req, res) => {
    stuff.push(req.params.s);
    res.json({ result: "sucess" });
});

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});
const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "root",
    database: "scopeguard"
});

db.connect(function(error) {

    if (error) {
        console.log("Database connection failed.");
        console.log(error.message);
        return;
    }

    console.log("MySQL connected.");
});

module.exports = db;
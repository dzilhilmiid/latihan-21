const express = require('express');
const path = require('path');
const { Pool } = require('pg');
const bodyParser = require('body-parser');

const app = express();
const port = 3000;

// Konfigurasi Database
const pool = new Pool({
    user: 'postgres', // ganti sesuai user pc anda
    host: 'localhost',
    database: 'latihan21',
    password: 'Hilmi@12', // ganti sesuai password pc anda
    port: 5432,
});

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

// --- ROUTES ---

// 1. BROWSE & READ (Halaman Utama dengan Filter)
app.get('/', async (req, res) => {
    const { id, string, integer, float, startDate, endDate, boolean, cid, cstring, cinteger, cfloat, cdate, cboolean } = req.query;
    let queries = [];
    let values = [];

    // Logika Filter
    if (cid && id) { queries.push(`id = $${values.push(id)}`); }
    if (cstring && string) { queries.push(`string_data ILIKE $${values.push('%' + string + '%')}`); }
    if (cinteger && integer) { queries.push(`integer_data = $${values.push(integer)}`); }
    if (cfloat && float) { queries.push(`float_data = $${values.push(float)}`); }
    if (cboolean && boolean) { queries.push(`boolean_data = $${values.push(boolean)}`); }
    if (cdate && startDate && endDate) {
        queries.push(`date_data BETWEEN $${values.push(startDate)} AND $${values.push(endDate)}`);
    }

    let sql = "SELECT * FROM bread";
    if (queries.length > 0) sql += " WHERE " + queries.join(" AND ");
    sql += " ORDER BY id ASC";

    try {
        const result = await pool.query(sql, values);
        res.render('index', { rows: result.rows, query: req.query });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// 2. ADD DATA (Halaman & Proses)
app.get('/add', (req, res) => res.render('add'));
app.post('/add', async (req, res) => {
    const { string_data, integer_data, float_data, date_data, boolean_data } = req.body;
    try {
        await pool.query('INSERT INTO bread (string_data, integer_data, float_data, date_data, boolean_data) VALUES ($1, $2, $3, $4, $5)', 
        [string_data, integer_data, float_data, date_data, boolean_data]);
        res.redirect('/');
    } catch (err) { res.status(500).send(err.message); }
});

// 3. EDIT DATA (Halaman & Proses)
app.get('/edit/:id', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM bread WHERE id = $1', [req.params.id]);
        res.render('edit', { item: result.rows[0] });
    } catch (err) { res.status(500).send(err.message); }
});
app.post('/edit/:id', async (req, res) => {
    const { string_data, integer_data, float_data, date_data, boolean_data } = req.body;
    try {
        await pool.query('UPDATE bread SET string_data=$1, integer_data=$2, float_data=$3, date_data=$4, boolean_data=$5 WHERE id=$6', 
        [string_data, integer_data, float_data, date_data, boolean_data, req.params.id]);
        res.redirect('/');
    } catch (err) { res.status(500).send(err.message); }
});

// 4. DELETE DATA
app.get('/delete/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM bread WHERE id = $1', [req.params.id]);
        res.redirect('/');
    } catch (err) { res.status(500).send(err.message); }
});

app.listen(port, () => console.log(`Server running at http://localhost:${port}`));
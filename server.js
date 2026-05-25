const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set('view engine', 'ejs');

const uri = "mongodb://localhost:27017"; 
const client = new MongoClient(uri);
let db;
const NAMA_DATABASE = 'crud'; 

// Helper untuk menangani _id (deteksi ObjectId / String biasa otomatis)
function parseId(id) {
    try {
        return ObjectId.isValid(id) && String(new ObjectId(id)) === id ? new ObjectId(id) : id;
    } catch {
        return id;
    }
}

async function startServer() {
    try {
        await client.connect();
        db = client.db(NAMA_DATABASE);
        console.log(`🔥 Terhubung ke MongoDB database: [ ${NAMA_DATABASE} ]`);
        app.listen(3000, () => console.log("🚀 Server CRUD ready di http://localhost:3000"));
    } catch (error) {
        console.error("Gagal koneksi database:", error);
    }
}
startServer();

// Mengarahkan root url '/' langsung ke '/mahasiswa'
app.get('/', (req, res) => {
    res.redirect('/mahasiswa');
});

// Mengarahkan '/dashboard' langsung ke '/mahasiswa'
app.get('/dashboard', (req, res) => {
    res.redirect('/mahasiswa');
});

// ==================== MAHASISWA ROUTE ====================
app.get('/mahasiswa', async (req, res) => {
    try {
        const dataMahasiswa = await db.collection('mahasiswa').find().toArray();
        res.render('mahasiswa', {
            activePage: 'mahasiswa',
            title: 'Data Mahasiswa | Academix PENS',
            mahasiswa: dataMahasiswa
        });
    } catch (error) {
        res.status(500).send("Error ambil data mahasiswa");
    }
});

// ==================== CRUD MAHASISWA ====================
app.post('/mahasiswa/add', async (req, res) => {
    try {
        const { nrp, nama, Mk } = req.body;
        const arrayMk = Mk ? Mk.split(',').map(item => item.trim()).filter(Boolean) : [];
        
        await db.collection('mahasiswa').insertOne({ nrp, nama, Mk: arrayMk });
        res.redirect('/mahasiswa');
    } catch (err) { res.status(500).send(err.message); }
});

app.post('/mahasiswa/edit/:id', async (req, res) => {
    try {
        const { nrp, nama, Mk } = req.body;
        const arrayMk = Mk ? Mk.split(',').map(item => item.trim()).filter(Boolean) : [];
        
        await db.collection('mahasiswa').updateOne(
            { _id: parseId(req.params.id) },
            { $set: { nrp, nama, Mk: arrayMk } }
        );
        res.redirect('/mahasiswa');
    } catch (err) { res.status(500).send(err.message); }
});

app.post('/mahasiswa/delete/:id', async (req, res) => {
    try {
        await db.collection('mahasiswa').deleteOne({ _id: parseId(req.params.id) });
        res.redirect('/mahasiswa');
    } catch (err) { res.status(500).send(err.message); }
});

// ==================== DOSEN ROUTE ====================
app.get('/dosen', async (req, res) => {
    try {
        const dataDosen = await db.collection('dosen').find().toArray();
        res.render('dosen', {
            activePage: 'dosen',
            title: 'Data Dosen | Academix PENS',
            dosen: dataDosen
        });
    } catch (error) {
        res.status(500).send("Error ambil data dosen");
    }
});

// ==================== CRUD DOSEN ====================
app.post('/dosen/add', async (req, res) => {
    try {
        const { nip, nama } = req.body;
        await db.collection('dosen').insertOne({ nip, nama });
        res.redirect('/dosen');
    } catch (err) { res.status(500).send(err.message); }
});

app.post('/dosen/edit/:id', async (req, res) => {
    try {
        const { nip, nama } = req.body;
        await db.collection('dosen').updateOne(
            { _id: parseId(req.params.id) },
            { $set: { nip, nama } }
        );
        res.redirect('/dosen');
    } catch (err) { res.status(500).send(err.message); }
});

app.post('/dosen/delete/:id', async (req, res) => {
    try {
        await db.collection('dosen').deleteOne({ _id: parseId(req.params.id) });
        res.redirect('/dosen');
    } catch (err) { res.status(500).send(err.message); }
});

// ==================== MATA KULIAH ROUTE ====================
app.get('/matakuliah', async (req, res) => {
    try {
        const dataMataKuliah = await db.collection('matakuliah').find().toArray();
        res.render('matakuliah', {
            activePage: 'matakuliah',
            title: 'Data Mata Kuliah | Academix PENS',
            matakuliah: dataMataKuliah
        });
    } catch (error) {
        res.status(500).send("Error ambil data mata kuliah");
    }
});

// ==================== CRUD MATA KULIAH ====================
app.post('/matakuliah/add', async (req, res) => {
    try {
        const { id_mk, nama_mk, pengajar } = req.body;
        await db.collection('matakuliah').insertOne({ 
            _id: id_mk, 
            "nama mk": nama_mk, 
            "Pengajarnya siapa": pengajar  // ✅ sesuai field di MongoDB
        });
        res.redirect('/matakuliah');
    } catch (err) { res.status(500).send(err.message); }
});

app.post('/matakuliah/edit/:id', async (req, res) => {
    try {
        const { nama_mk, pengajar } = req.body;
        await db.collection('matakuliah').updateOne(
            { _id: parseId(req.params.id) },
            { $set: { "nama mk": nama_mk, "Pengajarnya siapa": pengajar } }  // ✅ sesuai field di MongoDB
        );
        res.redirect('/matakuliah');
    } catch (err) { res.status(500).send(err.message); }
});

app.post('/matakuliah/delete/:id', async (req, res) => {
    try {
        await db.collection('matakuliah').deleteOne({ _id: parseId(req.params.id) });
        res.redirect('/matakuliah');
    } catch (err) { res.status(500).send(err.message); }
});

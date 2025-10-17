// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(cors());

// Conexión a MongoDB (usa .env, NO hardcodees credenciales)
//const mongoURI = 'mongodb+srv://ferminator17_db_user:OYAbigHue0j3z5xq@cluster0.xkms9c6.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
const mongoURI = 'mongodb+srv://ferminator17_db_user:OYAbigHue0j3z5xq@cluster0.xkms9c6.mongodb.net/biblioteca?retryWrites=true&w=majority&appName=Cluster0';
mongoose.connect(mongoURI)
  .then(() => console.log('Conectado a MongoDB Atlas'))
  .catch(err => {
    console.error(' Error de conexión a MongoDB', err.message);
  });

// Esquema y modelo de libro
const bookSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    isbn: { type: String, required: true, unique: true, trim: true },
    publisher: { type: String, required: true, trim: true },
    year: { type: Number },
    description: { type: String, default: '' },
    }, { timestamps: true });

    const Book = mongoose.model('Book', bookSchema);

// Rutas API

app.use((req, _res, next) => {
  console.log(req.method, req.url);
  next();
});
// Crear libro
app.post('/api/books', async (req, res) => {
  try {
    const { title, isbn, year, publisher, description } = req.body;
    if (!title || !isbn || !publisher) {
      return res.status(400).json({ message: 'title, isbn y publisher son obligatorios' });
    }
    const book = await Book.create({ title, isbn, year, publisher, description });
    res.status(201).json(book);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'El ISBN ya existe' });
    }
    res.status(500).json({ message: 'Error al crear libro', error: error.message });
  }
});

// Listar todos los libros
app.get('/api/books', async (_req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener libros', error: error.message });
  }
});

// Detalle por ISBN
app.get('/api/books/isbn/:isbn', async (req, res) => {
  try {
    const book = await Book.findOne({ isbn: req.params.isbn });
    if (!book) return res.status(404).json({ message: 'Libro no encontrado' });
    res.json(book);
  } catch (error) {
    res.status(500).json({ message: 'Error buscando por ISBN', error: error.message });
  }
});

// Detalle por ID (clic)
app.get('/api/books/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Libro no encontrado' });
    res.json(book);
  } catch (error) {
    res.status(400).json({ message: 'ID inválido' });
  }
});

//Eliminar libro
app.delete('/api/books/:id', async (req, res) => {
  try {
    const deleted = await Book.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Libro no encontrado' });
    }
    res.json({ ok: true });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'ID inválido' });
    }
    res.status(500).json({ message: 'Error eliminando libro', error: error.message });
  }
});


//Iniciar el servidor

app.listen(PORT,()=>{
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
});





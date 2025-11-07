const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'vistas-tpi')));

// Configuración de conexión
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'boletin'
});

// Conectar a la base de datos
db.connect(err => {
    if (err) {
        console.error('Error al conectar a la base de datos:', err);
        return;
    }
    console.log('Conectado a la base de datos MySQL');
});

// Endpoint para registrar nuevos usuarios
app.post('/boletin/registrarse', (req, res) => {
    const { nombre, apellido, dni, curso } = req.body;

    if (!nombre || !apellido || !dni || !curso) {
        return res.status(400).json({ error: 'Faltan datos requeridos' });
    }

    const query = 'INSERT INTO usuario (nombre, apellido, dni, curso) VALUES (?, ?, ?, ?)';
    db.query(query, [nombre, apellido, dni, curso], (err, result) => {
        if (err) {
            console.error('Error al registrar usuario:', err);
            return res.status(500).json({ error: 'Error al registrar usuario' });
        }
        res.status(201).json({ message: 'Usuario registrado correctamente', userId: result.insertId });
    });
});

// Endpoint para obtener todos los boletines
app.get('/boletin', (req, res) => {
    const query = 'SELECT * FROM usuario';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error al obtener boletines:', err);
            return res.status(500).json({ error: 'Error al obtener datos' });
        }
        res.json(results);
    });
});

// Endpoint POST - Iniciar Sesión
app.post('/boletin/iniciarsesion', (req, res) => {
    const { apellido, dni } = req.body;

    if (!apellido || !dni) {
        return res.status(400).json({ error: 'Faltan datos (apellido o DNI)' });
    }

    const query = 'SELECT * FROM usuario WHERE apellido = ? AND dni = ?';
    db.query(query, [apellido, dni], (err, results) => {
        if (err) {
            console.error('Error al iniciar sesión:', err);
            return res.status(500).json({ error: 'Error del servidor' });
        }

        if (results.length === 0) {
            return res.status(401).json({ error: 'Apellido o DNI incorrectos' });
        }

        const usuario = results[0];
        res.json({ message: 'Inicio de sesión exitoso', usuario });
    });
});

// Obtener todos los usuarios
app.get('/base', (req, res) => {
    const query = 'SELECT * FROM usuario ORDER BY apellido, nombre';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error al obtener usuarios:', err);
            return res.status(500).json({ error: 'Error al obtener usuarios' });
        }
        res.json(results);
    });
});

// Obtener un usuario por id
app.get('/base/:id', (req, res) => {
    const { id } = req.params;
    const query = 'SELECT * FROM usuario WHERE idusuario = ?';
    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Error al obtener usuario:', err);
            return res.status(500).json({ error: 'Error al obtener usuario' });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }
        res.json(results[0]);
    });
});

// === ENDPOINT PARA OBTENER TODAS LAS MATERIAS ===
app.get('/materias', (req, res) => {
    const query = 'SELECT * FROM materias ORDER BY id_materias';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error al obtener materias:', err);
            return res.status(500).json({ error: 'Error al obtener materias' });
        }
        res.json(results);
    });
});

// === ENDPOINT PARA REGISTRAR/ACTUALIZAR NOTAS (con REPLACE) ===
app.post('/alumnado/notas', (req, res) => {
    const { usuario_id, notas } = req.body;

    if (!usuario_id || !Array.isArray(notas) || notas.length === 0) {
        return res.status(400).json({ error: 'Faltan datos requeridos' });
    }

    // Preparar valores
    const values = notas.map(nota => [
        nota.cuatrimestre,
        nota.informe,
        usuario_id,
        nota.id_materia,
        nota.nota_valor
    ]);

    // REPLACE INTO: si existe lo actualiza, si no existe lo inserta
    // NOTA: Requiere que tengas una clave única en (id_usuario, id_materia, cuatrimestre, informe)
    const query = `
        REPLACE INTO notas (cuatrimestre, informe, id_usuario, id_materia, nota_valor)
        VALUES ?
    `;

    db.query(query, [values], (err, result) => {
        if (err) {
            console.error('Error al registrar notas:', err);
            return res.status(500).json({
                error: 'Error al registrar notas',
                details: err.sqlMessage || err.message
            });
        }

        res.status(201).json({
            message: 'Notas registradas correctamente',
            insertedCount: result.affectedRows
        });
    });
});

// === ENDPOINT PARA OBTENER BOLETÍN DE UN ALUMNO ===
app.get('/boletin/alumno/:userId', (req, res) => {
    const { userId } = req.params;

    const query = `
        SELECT
            u.idusuario,
            u.nombre,
            u.apellido,
            u.dni,
            n.id_nota,
            n.cuatrimestre,
            n.informe,
            n.nota_valor,
            m.id_materias,
            m.nombre AS nombre_materia
        FROM usuario u
        LEFT JOIN notas n ON u.idusuario = n.id_usuario
        LEFT JOIN materias m ON n.id_materia = m.id_materias
        WHERE u.idusuario = ?
        ORDER BY m.id_materias, n.cuatrimestre, n.informe
    `;

    db.query(query, [userId], (err, results) => {
        if (err) {
            console.error('Error al obtener boletín:', err);
            return res.status(500).json({ error: 'Error al obtener boletín' });
        }

        if (results.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        const boletin = {
            alumno: {
                id: results[0].idusuario,
                nombre: results[0].nombre,
                apellido: results[0].apellido,
                dni: results[0].dni
            },
            notas: results
                .filter(r => r.id_nota !== null)
                .map(r => ({
                    id_nota: r.id_nota,
                    cuatrimestre: r.cuatrimestre,
                    informe: r.informe,
                    materia: r.nombre_materia,
                    id_materia: r.id_materias,
                    nota: r.nota_valor
                }))
        };

        res.json(boletin);
    });
});

// === ENDPOINT PARA BUSCAR USUARIOS ===
app.get('/base/buscar', (req, res) => {
    const { termino } = req.query;

    if (!termino || termino.length < 2) {
        return res.json([]);
    }

    const query = `
        SELECT * FROM usuario
        WHERE apellido LIKE ? OR nombre LIKE ? OR dni LIKE ?
        ORDER BY apellido, nombre
        LIMIT 10
    `;

    const searchTerm = `%${termino}%`;

    db.query(query, [searchTerm, searchTerm, searchTerm], (err, results) => {
        if (err) {
            console.error('Error al buscar usuarios:', err);
            return res.status(500).json({ error: 'Error al buscar' });
        }
        res.json(results);
    });
});

// Iniciar servidor
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor funcionando en http://localhost:${PORT}`);
});

const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());


app.post('/api/login', async (req, res) => {
  const { email, senha } = req.body;


  if (!email || !senha) {
    return res.status(400).json({ error: 'email ou senha obrigatório' });
  }

  try {
    const result = await db.query(
      'SELECT id, nome, email, foto_url FROM usuarios WHERE email = $1 AND senha = $2',
      [email, senha]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'email ou senha incorreta' });
    }

  
    return res.json({ usuario: result.rows[0] });
  } catch (err) {
    return res.status(500).json({ error: 'Erro no servidor' });
  }
});


app.get('/api/empresa', async (req, res) => {
  try {
    const atvQuery = await db.query('SELECT COUNT(*) FROM atividades');
    const co2Query = await db.query('SELECT SUM(co2_kg) FROM atividades');

    res.json({
      nome: 'EcoMove',
      logo_url: 'logo_ecomove/EcoMove.png',
      total_atividades: parseInt(atvQuery.rows[0].count) || 0,
      total_co2: parseFloat(co2Query.rows[0].sum) || 0,
    });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao carregar dados gerais' });
  }
});


app.get('/api/atividades', async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 4; 
  const offset = (page - 1) * limit;
  const { tipo } = req.query;

  try {
    let baseQuery = `
      SELECT 
        a.id,
        a.tipo,
        a.distancia_metros,
        a.duracao_minutos,
        a.co2_kg,
        a.data_iso,
        u.nome AS usuario_nome,
        u.foto_url AS usuario_foto,
        (SELECT COUNT(*) FROM curtidas c WHERE c.atividade_id = a.id) AS likes,
        (SELECT COUNT(*) FROM comentarios com WHERE com.atividade_id = a.id) AS comentarios
      FROM atividades a
      JOIN usuarios u ON a.usuario_id = u.id
    `;

    let queryParams = [];
    if (tipo) {
      baseQuery += ` WHERE a.tipo = $1`;
      queryParams.push(tipo);
    }

    baseQuery += ` ORDER BY a.data_iso DESC LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}`;
    queryParams.push(limit, offset);

    const result = await db.query(baseQuery, queryParams);

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar atividades' });
  }
});

app.post('/api/atividades', async (req, res) => {
  const { usuario_id, tipo, distancia_metros, duracao_minutos, co2_kg } = req.body;


  if (!usuario_id || !tipo || !distancia_metros || !duracao_minutos) {
    return res.status(400).json({ error: 'Campo obrigatório' });
  }

  try {
    const dataAtual = new Date();
    const result = await db.query(
      `INSERT INTO atividades (usuario_id, tipo, distancia_metros, duracao_minutos, co2_kg, data_iso)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [usuario_id, tipo, distancia_metros, duracao_minutos, co2_kg || 0.35, dataAtual]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao criar atividade' });
  }
});


app.post('/api/atividades/:id/curtir', async (req, res) => {
  const atividade_id = req.params.id;
  const { usuario_id } = req.body;

  if (!usuario_id) return res.status(401).json({ error: 'Usuário não logado' });

  try {
    await db.query(
      'INSERT INTO curtidas (atividade_id, usuario_id) VALUES ($1, $2)',
      [atividade_id, usuario_id]
    );
    res.json({ message: 'Curtido com sucesso' });
  } catch (err) {
    res.status(400).json({ error: 'Já curtido ou erro ao curtir' });
  }
});


app.post('/api/atividades/:id/comentar', async (req, res) => {
  const atividade_id = req.params.id;
  const { usuario_id, texto } = req.body;

  if (!usuario_id) return res.status(401).json({ error: 'Usuário não logado' });
  if (!texto) return res.status(400).json({ error: 'Texto obrigatório' });

  try {
    const result = await db.query(
      'INSERT INTO comentarios (atividade_id, usuario_id, texto) VALUES ($1, $2, $3) RETURNING *',
      [atividade_id, usuario_id, texto]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao comentar' });
  }
});


const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando em: http://localhost:${PORT}`);
});
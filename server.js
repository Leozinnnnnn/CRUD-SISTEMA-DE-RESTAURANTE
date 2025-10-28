const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'sistema_reservas'
});

db.connect(err => {
  if (err) {
    console.error('Erro ao conectar ao MySQL:', err);
    process.exit(1);
  }
  console.log('Conectado ao MySQL');
});

/* === ROTAS CLIENTES === */
app.post('/clientes', (req, res) => {
  const { nome, cpf, email, telefone } = req.body;

  if (!nome || !cpf || !email || !telefone) {
    return res.status(400).json({ erro: 'Todos os campos são obrigatórios.' });
  }

  db.query(
    'INSERT INTO clientes (nome, cpf, email, telefone) VALUES (?, ?, ?, ?)',
    [nome, cpf, email, telefone],
    (err, result) => {
      if (err) {
        console.error('Erro ao cadastrar cliente:', err);
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(400).json({ erro: 'CPF já cadastrado' });
        }
        return res.status(500).json({ erro: 'Erro ao cadastrar cliente', detalhes: err.message });
      }

      res.status(201).json({
        id: result.insertId,
        mensagem: '✅ Cliente cadastrado com sucesso!',
        cliente: { id: result.insertId, nome, cpf, email, telefone }
      });
    }
  );
});

app.get('/clientes', (req, res) => {
  db.query('SELECT * FROM clientes ORDER BY nome', (err, results) => {
    if (err) {
      console.error('Erro ao buscar clientes:', err);
      return res.status(500).json({ erro: 'Erro ao buscar clientes', detalhes: err.message });
    }
    res.json(results);
  });
});

app.get('/clientes/:id', (req, res) => {
  const { id } = req.params;

  db.query('SELECT * FROM clientes WHERE id = ?', [id], (err, results) => {
    if (err) {
      console.error('Erro ao buscar dados de edição:', err);
      return res.status(500).json({ erro: 'Erro ao buscar dados de edição', detalhes: err.message });
    }
    if (results.length === 0) return res.status(404).json({ erro: 'Cliente não encontrado' });

    res.json(results[0]);
  });
});

app.put('/clientes/:id', (req, res) => {
  const { id } = req.params;
  const { nome, cpf, email, telefone } = req.body;

  if (!nome || !cpf || !email || !telefone) {
    return res.status(400).json({ erro: 'Todos os campos são obrigatórios.' });
  }

  db.query(
    'UPDATE clientes SET nome = ?, cpf = ?, email = ?, telefone = ? WHERE id = ?',
    [nome, cpf, email, telefone, id],
    (err, result) => {
      if (err) {
        console.error('Erro ao atualizar cliente:', err);
        return res.status(500).json({ erro: 'Erro ao atualizar cliente', detalhes: err.message });
      }
      if (result.affectedRows === 0) return res.status(404).json({ erro: 'Cliente não encontrado' });

      res.json({
        mensagem: '✅ Cliente atualizado com sucesso!',
        cliente: { id, nome, cpf, email, telefone }
      });
    }
  );
});

app.delete('/clientes/:id', (req, res) => {
  const { id } = req.params;

  db.query('DELETE FROM clientes WHERE id = ?', [id], (err, result) => {
    if (err) {
      console.error('Erro ao excluir cliente:', err);
      return res.status(500).json({ erro: 'Erro ao excluir cliente', detalhes: err.message });
    }
    if (result.affectedRows === 0) return res.status(404).json({ erro: 'Cliente não encontrado' });

    res.json({ mensagem: '✅ Cliente excluído com sucesso!' });
  });
});

/* === ROTAS RESTAURANTES === */
app.post('/restaurantes', (req, res) => {
  const { nome, endereco, telefone, cozinha } = req.body;

  if (!nome || !endereco || !telefone || !cozinha) {
    return res.status(400).json({ erro: 'Todos os campos são obrigatórios.' });
  }

  db.query(
    'INSERT INTO restaurantes (nome, endereco, telefone, cozinha) VALUES (?, ?, ?, ?)',
    [nome, endereco, telefone, cozinha],
    (err, result) => {
      if (err) {
        console.error('Erro ao cadastrar restaurante:', err);
        return res.status(500).json({ erro: 'Erro ao cadastrar restaurante', detalhes: err.message });
      }

      res.status(201).json({
        id: result.insertId,
        mensagem: '✅ Restaurante cadastrado com sucesso!',
        restaurante: { id: result.insertId, nome, endereco, telefone, cozinha }
      });
    }
  );
});

app.get('/restaurantes', (req, res) => {
  db.query('SELECT * FROM restaurantes ORDER BY nome', (err, results) => {
    if (err) {
      console.error('Erro ao buscar restaurantes:', err);
      return res.status(500).json({ erro: 'Erro ao buscar restaurantes', detalhes: err.message });
    }
    res.json(results);
  });
});

app.get('/restaurantes/:id', (req, res) => {
  const { id } = req.params;

  db.query('SELECT * FROM restaurantes WHERE id = ?', [id], (err, results) => {
    if (err) {
      console.error('Erro ao buscar restaurante:', err);
      return res.status(500).json({ erro: 'Erro ao buscar restaurante', detalhes: err.message });
    }
    if (results.length === 0) return res.status(404).json({ erro: 'Restaurante não encontrado' });

    res.json(results[0]);
  });
});

app.put('/restaurantes/:id', (req, res) => {
  const { id } = req.params;
  const { nome, endereco, telefone, cozinha } = req.body;

  if (!nome || !endereco || !telefone || !cozinha) {
    return res.status(400).json({ erro: 'Todos os campos são obrigatórios.' });
  }

  db.query(
    'UPDATE restaurantes SET nome = ?, endereco = ?, telefone = ?, cozinha = ? WHERE id = ?',
    [nome, endereco, telefone, cozinha, id],
    (err, result) => {
      if (err) {
        console.error('Erro ao atualizar restaurante:', err);
        return res.status(500).json({ erro: 'Erro ao atualizar restaurante', detalhes: err.message });
      }
      if (result.affectedRows === 0) return res.status(404).json({ erro: 'Restaurante não encontrado' });

      res.json({
        mensagem: '✅ Restaurante atualizado com sucesso!',
        restaurante: { id, nome, endereco, telefone, cozinha }
      });
    }
  );
});

app.delete('/restaurantes/:id', (req, res) => {
  const { id } = req.params;

  db.query('SELECT id FROM reservas WHERE restaurante_id = ? LIMIT 1', [id], (err, results) => {
    if (err) {
      console.error('Erro ao verificar reservas:', err);
      return res.status(500).json({ erro: 'Erro ao verificar reservas', detalhes: err.message });
    }
    if (results.length > 0) {
      return res.status(400).json({ erro: 'Não é possível excluir - existem reservas para este restaurante' });
    }

    db.query('DELETE FROM restaurantes WHERE id = ?', [id], (err, result) => {
      if (err) {
        console.error('Erro ao excluir restaurante:', err);
        return res.status(500).json({ erro: 'Erro ao excluir restaurante', detalhes: err.message });
      }
      if (result.affectedRows === 0) return res.status(404).json({ erro: 'Restaurante não encontrado' });

      res.json({ mensagem: '✅ Restaurante excluído com sucesso!' });
    });
  });
});

/* === ROTAS RESERVAS === */
app.post('/reservas', (req, res) => {
  const { cpf, restaurante, data, horario } = req.body;

  if (!cpf || !restaurante || !data || !horario) {
    return res.status(400).json({ erro: 'Todos os campos são obrigatórios.' });
  }

  db.query('SELECT id FROM clientes WHERE cpf = ?', [cpf], (err, clientResults) => {
    if (err) {
      console.error('Erro ao buscar cliente:', err.message);
      return res.status(500).json({ erro: 'Erro ao verificar cliente', detalhes: err.message });
    }

    if (clientResults.length === 0) {
      console.error('Erro: Cliente não encontrado para o CPF:', cpf);
      return res.status(404).json({ erro: 'Cliente não encontrado' });
    }

    const clienteId = clientResults[0].id;

    db.query('SELECT id FROM restaurantes WHERE nome = ?', [restaurante], (err, restaurantResults) => {
      if (err) {
        console.error('Erro ao buscar restaurante:', err.message);
        return res.status(500).json({ erro: 'Erro ao verificar restaurante', detalhes: err.message });
      }

      if (restaurantResults.length === 0) {
        console.error('Erro: Restaurante não encontrado para o nome:', restaurante);
        return res.status(404).json({ erro: 'Restaurante não encontrado' });
      }

      const restauranteId = restaurantResults[0].id;

      db.query(
        'INSERT INTO reservas (cliente_id, restaurante_id, data, horario) VALUES (?, ?, ?, ?)',
        [clienteId, restauranteId, data, horario],
        (err, result) => {
          if (err) {
            console.error('Erro ao criar reserva:', err.message);
            return res.status(500).json({ 
              erro: 'Erro ao criar reserva', 
              detalhes: err.message,
              código: err.code
            });
          }

          res.status(201).json({
            id: result.insertId,
            mensagem: '✅ Reserva criada com sucesso!',
            reserva: { 
              id: result.insertId, 
              cliente_id: clienteId, 
              restaurante_id: restauranteId, 
              data, 
              horario 
            }
          });
        }
      );
    });
  });
});

app.get('/reservas', (req, res) => {
  const query = `
    SELECT 
      r.id,
      c.nome AS cliente,
      c.cpf,
      rest.nome AS restaurante,
      r.data,
      r.horario
    FROM reservas r
    JOIN clientes c ON r.cliente_id = c.id
    JOIN restaurantes rest ON r.restaurante_id = rest.id
    ORDER BY r.data, r.horario
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error('Erro ao buscar reservas:', err);
      return res.status(500).json({ erro: 'Erro ao buscar reservas', detalhes: err.message });
    }
    res.json(results);
  });
});

// Rota para obter uma reserva específica (EDITAR)
app.get('/reservas/:id', (req, res) => {
  const { id } = req.params;

  const query = `
    SELECT 
      r.id,
      c.nome AS cliente,
      c.cpf,
      rest.nome AS restaurante,
      r.data,
      r.horario
    FROM reservas r
    JOIN clientes c ON r.cliente_id = c.id
    JOIN restaurantes rest ON r.restaurante_id = rest.id
    WHERE r.id = ?
  `;

  db.query(query, [id], (err, results) => {
    if (err) {
      console.error('Erro ao buscar reserva:', err);
      return res.status(500).json({ erro: 'Erro ao buscar reserva', detalhes: err.message });
    }
    if (results.length === 0) return res.status(404).json({ erro: 'Reserva não encontrada' });

    res.json(results[0]);
  });
});

app.put('/reservas/:id', (req, res) => {
  const { id } = req.params;
  const { cpf, restaurante, data, horario } = req.body;

  if (!cpf || !restaurante || !data || !horario) {
    return res.status(400).json({ erro: 'Todos os campos são obrigatórios.' });
  }

  db.query('SELECT id FROM clientes WHERE cpf = ?', [cpf], (err, clientResults) => {
    if (err) {
      console.error('Erro ao buscar cliente (edição):', err);
      return res.status(500).json({ erro: 'Erro ao verificar cliente', detalhes: err.message });
    }

    if (clientResults.length === 0) {
      return res.status(404).json({ erro: 'Cliente não encontrado' });
    }

    const clienteId = clientResults[0].id;

    db.query('SELECT id FROM restaurantes WHERE nome = ?', [restaurante], (err, restaurantResults) => {
      if (err) {
        console.error('Erro ao buscar restaurante (edição):', err);
        return res.status(500).json({ erro: 'Erro ao verificar restaurante', detalhes: err.message });
      }

      if (restaurantResults.length === 0) {
        return res.status(404).json({ erro: 'Restaurante não encontrado' });
      }

      const restauranteId = restaurantResults[0].id;

      db.query(
        'UPDATE reservas SET cliente_id = ?, restaurante_id = ?, data = ?, horario = ? WHERE id = ?',
        [clienteId, restauranteId, data, horario, id],
        (err, result) => {
          if (err) {
            console.error('Erro ao atualizar reserva:', {
              id,
              error: err.message,
              sqlState: err.sqlState
            });
            return res.status(500).json({ 
              erro: 'Erro ao atualizar reserva', 
              detalhes: err.message 
            });
          }

          if (result.affectedRows === 0) {
            return res.status(404).json({ erro: 'Reserva não encontrada' });
          }

          res.json({ 
            mensagem: '✅ Reserva atualizada com sucesso!',
            reserva: { id, cliente_id: clienteId, restaurante_id: restauranteId, data, horario }
          });
        }
      );
    });
  });
});

app.delete('/reservas/:id', (req, res) => {
  const { id } = req.params;

  db.query('DELETE FROM reservas WHERE id = ?', [id], (err, result) => {
    if (err) {
      console.error('Erro ao excluir reserva:', err);
      return res.status(500).json({ erro: 'Erro ao excluir reserva', detalhes: err.message });
    }
    if (result.affectedRows === 0) return res.status(404).json({ erro: 'Reserva não encontrada' });

    res.json({ mensagem: '✅ Reserva excluída com sucesso!' });
  });
});

/* === INICIAR SERVIDOR === */
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
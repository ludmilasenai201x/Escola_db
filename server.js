require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
app.use(express.json());

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'escola_db',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true
});

function agora() {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: process.env.APP_TIMEZONE || 'America/Sao_Paulo',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(new Date());
  const p = Object.fromEntries(partes.map(x => [x.type, x.value]));
  return {
    data: `${p.year}-${p.month}-${p.day}`,
    hora: `${p.hour}:${p.minute}:${p.second}`
  };
}

// Testa a API e a conexão com o MySQL.
app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'ok', banco: 'conectado' });
  } catch (erro) {
    res.status(500).json({ status: 'erro', mensagem: 'Não foi possível conectar ao MySQL.' });
  }
});

// Lista alunos, funcionários e visitantes.
app.get('/api/pessoas', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.id_pessoa, p.nome, p.email, p.telefone, p.cpf,
             p.data_nascimento, p.endereco, p.tipo_pessoa,
             al.numero_matricula, f.nif, f.cargo, v.motivo_visita
      FROM pessoas p
      LEFT JOIN alunos al ON al.id_pessoa = p.id_pessoa
      LEFT JOIN funcionarios f ON f.id_pessoa = p.id_pessoa
      LEFT JOIN visitantes v ON v.id_pessoa = p.id_pessoa
      ORDER BY p.nome
    `);
    res.json(rows);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao consultar pessoas.' });
  }
});

// Lista os registros de entrada e saída.
app.get('/api/acessos', async (req, res) => {
  try {
    const limite = Math.min(Math.max(Number(req.query.limite) || 100, 1), 500);
    const [rows] = await db.query(`
      SELECT a.id_acesso, a.id_pessoa, p.nome, p.tipo_pessoa,
             a.data_acesso, a.hora_acesso, a.tipo_acesso
      FROM acessos a
      JOIN pessoas p ON p.id_pessoa = a.id_pessoa
      ORDER BY a.data_acesso DESC, a.hora_acesso DESC, a.id_acesso DESC
      LIMIT ${limite}
    `);
    res.json(rows);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao consultar acessos.' });
  }
});

// Registra entrada ou saída.
app.post('/api/acessos', async (req, res) => {
  const idPessoa = Number(req.body.id_pessoa);
  const tipo = req.body.tipo_acesso;

  if (!Number.isInteger(idPessoa) || idPessoa < 1 ||
      !['entrada', 'saida'].includes(tipo)) {
    return res.status(400).json({
      mensagem: 'Envie id_pessoa e tipo_acesso (entrada ou saida).'
    });
  }

  let conexao;
  try {
    conexao = await db.getConnection();
    await conexao.beginTransaction();

    const [pessoas] = await conexao.query(
      'SELECT id_pessoa, nome, tipo_pessoa FROM pessoas WHERE id_pessoa = ? FOR UPDATE',
      [idPessoa]
    );

    if (!pessoas.length) {
      await conexao.rollback();
      return res.status(404).json({ mensagem: 'Pessoa não encontrada.' });
    }

    const [ultimo] = await conexao.query(
      `SELECT tipo_acesso FROM acessos
       WHERE id_pessoa = ?
       ORDER BY data_acesso DESC, hora_acesso DESC, id_acesso DESC
       LIMIT 1`,
      [idPessoa]
    );

    if (ultimo.length && ultimo[0].tipo_acesso === tipo) {
      await conexao.rollback();
      return res.status(400).json({
        mensagem: tipo === 'entrada'
          ? 'Esta pessoa já está dentro da escola.'
          : 'Esta pessoa já está fora da escola.'
      });
    }

    const { data, hora } = agora();

    // Aluno só entra se tiver matrícula ativa dentro do período e horário da turma.
    if (tipo === 'entrada' && pessoas[0].tipo_pessoa === 'aluno') {
      const [turmas] = await conexao.query(`
        SELECT t.id_turma
        FROM alunos al
        JOIN matriculas m ON m.id_aluno = al.id_aluno AND m.situacao = 'ativa'
        JOIN turmas t ON t.id_turma = m.id_turma
        WHERE al.id_pessoa = ?
          AND ? BETWEEN t.data_inicio_semestre AND t.data_fim_semestre
          AND ? BETWEEN t.horario_inicio AND t.horario_fim
        LIMIT 1
      `, [idPessoa, data, hora]);

      if (!turmas.length) {
        await conexao.rollback();
        return res.status(400).json({
          mensagem: 'Entrada não autorizada: verifique matrícula, semestre e horário da turma.'
        });
      }
    }

    const [resultado] = await conexao.query(
      `INSERT INTO acessos (id_pessoa, data_acesso, hora_acesso, tipo_acesso)
       VALUES (?, ?, ?, ?)`,
      [idPessoa, data, hora, tipo]
    );

    await conexao.commit();
    res.status(201).json({
      mensagem: 'Acesso registrado com sucesso.',
      id_acesso: resultado.insertId,
      id_pessoa: idPessoa,
      tipo_acesso: tipo,
      data_acesso: data,
      hora_acesso: hora
    });
  } catch (erro) {
    if (conexao) await conexao.rollback();
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao registrar acesso.' });
  } finally {
    if (conexao) conexao.release();
  }
});

// Retorna os números do painel para uma data.
app.get('/api/dashboard', async (req, res) => {
  try {
    const data = /^\d{4}-\d{2}-\d{2}$/.test(req.query.data || '')
      ? req.query.data
      : agora().data;

    const [[totais]] = await db.query(`
      SELECT
        SUM(tipo_acesso = 'entrada') AS entradas,
        SUM(tipo_acesso = 'saida') AS saidas,
        COUNT(DISTINCT id_pessoa) AS circulacao
      FROM acessos
      WHERE data_acesso = ?
    `, [data]);

    const [dentro] = await db.query(`
      SELECT p.tipo_pessoa
      FROM pessoas p
      JOIN acessos a ON a.id_acesso = (
        SELECT a2.id_acesso
        FROM acessos a2
        WHERE a2.id_pessoa = p.id_pessoa
        ORDER BY a2.data_acesso DESC, a2.hora_acesso DESC, a2.id_acesso DESC
        LIMIT 1
      )
      WHERE a.tipo_acesso = 'entrada'
    `);

    const porTipo = { aluno: 0, funcionario: 0, visitante: 0 };
    dentro.forEach(p => porTipo[p.tipo_pessoa]++);

    res.json({
      data,
      resumo: {
        dentro: dentro.length,
        entradas: Number(totais.entradas || 0),
        saidas: Number(totais.saidas || 0),
        circulacao: Number(totais.circulacao || 0)
      },
      por_tipo: porTipo
    });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao consultar o dashboard.' });
  }
});

app.use((req, res) => {
  res.status(404).json({ mensagem: 'Rota não encontrada.' });
});

const PORTA = Number(process.env.PORT || 3000);
app.listen(PORTA, () => {
  console.log(`API EduAccess rodando em http://localhost:${PORTA}`);
});

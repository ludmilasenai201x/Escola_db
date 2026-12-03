# EduAccess — Backend para testar no Insomnia

Este projeto contém somente a API (backend). Não inclui frontend.

## 1. Preparar o banco
- Crie/importa o banco `escola_db` no MySQL usando o arquivo `escola_db.sql`.
- Copie `.env.example` para `.env`.
- Preencha `DB_USER` e `DB_PASSWORD` com os dados do seu MySQL.

## 2. Instalar e iniciar
No terminal, dentro desta pasta:

```bash
npm install
npm start
```

A API ficará em `http://localhost:3000`.

## 3. Rotas para testar no Insomnia

| Método | URL | O que faz |
|---|---|---|
| GET | `http://localhost:3000/api/health` | Testa API e banco |
| GET | `http://localhost:3000/api/pessoas` | Lista pessoas |
| GET | `http://localhost:3000/api/acessos` | Lista acessos |
| POST | `http://localhost:3000/api/acessos` | Registra entrada ou saída |
| GET | `http://localhost:3000/api/dashboard` | Resumo do dia |
| GET | `http://localhost:3000/api/dashboard?data=2026-11-26` | Resumo de uma data |

### Exemplo de POST /api/acessos
No Insomnia, selecione **POST**, escolha **Body → JSON** e envie:

```json
{
  "id_pessoa": 3,
  "tipo_acesso": "entrada"
}
```

Para registrar saída:

```json
{
  "id_pessoa": 3,
  "tipo_acesso": "saida"
}
```

Use `Content-Type: application/json`.

## Regras implementadas
- Não permite duas entradas seguidas nem duas saídas seguidas para a mesma pessoa.
- Alunos só podem registrar entrada com matrícula ativa e dentro do período e horário da turma.
- Funcionários e visitantes não têm essa restrição de horário.
- Data e hora do acesso são geradas pela API.

## Observação
A sintaxe do JavaScript foi verificada. A conexão e as consultas precisam ser testadas no seu MySQL local.

import 'dotenv/config';
import app from './app.js';
import { initializeDatabase } from './database/sync.js';

const port = process.env.PORT || 3000;

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error(
    'Configure JWT_SECRET com pelo menos 32 caracteres no arquivo .env'
  );
}

await initializeDatabase();

app.listen(port, () => console.log(`Rodando na porta ${port}`));

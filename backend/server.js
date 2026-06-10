
const path = require('path');


require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const { connectDatabase } = require('./config/database');
const { seedCatalog } = require('./services/storeService');
const createApp = require('./app');


async function bootstrap() {

  await connectDatabase();
  await seedCatalog();


  const app = createApp();
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Store server listening on http://localhost:${port}`);
  });
}

bootstrap().catch((error) => {
  console.error('Failed to start the server:', error);
  process.exit(1);
});
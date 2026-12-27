const app = require('./app');
const { PORT } = require('./config/env');

app.listen(PORT, () => console.log(`API sur http://localhost:${PORT}`));

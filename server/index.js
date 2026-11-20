// Tiny Express server: serves the built React site. No database needed.
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const dist = path.join(__dirname, '..', 'client', 'dist');

app.use(express.static(dist));
app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));

app.listen(PORT, () => console.log(`Site running on http://localhost:${PORT}`));

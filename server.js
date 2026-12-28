import express from 'express';
import compression from 'compression';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, 'dist');

const app = express();

app.use(compression());

app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok', app: 'eva-atlas' });
});

app.use(
  '/models',
  express.static(path.join(distDir, 'models'), {
    maxAge: '30d',
    immutable: true,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.glb')) {
        res.setHeader('Content-Type', 'model/gltf-binary');
      } else if (filePath.endsWith('.gltf')) {
        res.setHeader('Content-Type', 'model/gltf+json');
      }
    },
  })
);

app.use(
  '/assets',
  express.static(path.join(distDir, 'assets'), {
    maxAge: '30d',
    immutable: true,
  })
);

app.use('/thumbnails', express.static(path.join(distDir, 'thumbnails'), { maxAge: '30d', immutable: true }));

app.use(express.static(distDir, { maxAge: '1h', index: false }));

app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

const port = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.listen(port, host, () => {
  console.log(`EVA Atlas escuchando en http://localhost:${port}`);
});

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import memberRoutes from './server/routes/memberRoutes.js';
import trainerRoutes from './server/routes/trainerRoutes.js';
import packageRoutes from './server/routes/packageRoutes.js';
import billingRoutes from './server/routes/billingRoutes.js';
import attendanceRoutes from './server/routes/attendanceRoutes.js';
import inventoryRoutes from './server/routes/inventoryRoutes.js';
import supplierRoutes from './server/routes/supplierRoutes.js';
import purchaseRoutes from './server/routes/purchaseRoutes.js';
import productSaleRoutes from './server/routes/productSaleRoutes.js';
import voucherRoutes from './server/routes/voucherRoutes.js';
import accountRoutes from './server/routes/accountRoutes.js';
import dashboardRoutes from './server/routes/dashboardRoutes.js';
import aiRoutes from './server/routes/aiRoutes.js';
import clientRoutes from './server/routes/clientRoutes.js';

import { initDb } from './server/config/db.js';


dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  await initDb();
  const app = express();
  const PORT = process.env.PORT || 3000;


  app.use(cors());
  app.use(express.json());

  app.get('/favicon.ico', (req, res) => {
    res.sendFile(path.resolve(__dirname, 'public', 'favicon.svg'));
  });


  // Mount API Endpoints
  app.use('/api/members', memberRoutes);
  app.use('/api/trainers', trainerRoutes);
  app.use('/api/packages', packageRoutes);
  app.use('/api/billing', billingRoutes);
  app.use('/api/invoices', billingRoutes);
  app.use('/api/attendance', attendanceRoutes);
  app.use('/api/inventory', inventoryRoutes);
  app.use('/api/suppliers', supplierRoutes);
  app.use('/api/purchases', purchaseRoutes);
  app.use('/api/sales', productSaleRoutes);
  app.use('/api/vouchers', voucherRoutes);
  app.use('/api/accounts', accountRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/client', clientRoutes);

  app.get('/api/health', (req, res) => {
    res.json({ status: 'online', name: 'Gym360 Full-Stack Engine', port: PORT });
  });

  const distPath = path.resolve(__dirname, 'dist');
  const clientAppPath = path.resolve(__dirname, 'public', 'client');

  // Serve Gym360 Client Mobile App
  app.use('/client', express.static(clientAppPath));
  app.use('/client', (req, res) => {
    res.sendFile(path.resolve(clientAppPath, 'index.html'));
  });

  // Serve Downloads (APK & artifacts)
  const downloadsPath = path.resolve(__dirname, 'public', 'downloads');
  app.use('/downloads', express.static(downloadsPath));

  app.get('/download/apk', (req, res) => {
    const apkPath = path.resolve(__dirname, 'public', 'downloads', 'gym360-client.apk');
    if (fs.existsSync(apkPath)) {
      res.download(apkPath, 'Gym360-Connect.apk');
    } else {
      res.status(404).send('Gym360 Connect APK not found. Please build it first.');
    }
  });



  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    // Integrate Vite middlewares into Express for unified dev server on port 3000
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files and client SPA in production
    app.use(express.static(path.resolve(__dirname, 'public')));
    app.use(express.static(distPath));
    app.use((req, res, next) => {

      if (req.path.startsWith('/api')) {
        return res.status(404).json({ error: 'API route not found' });
      }
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Gym360 Applet] Dev server running at http://localhost:${PORT}`);
  });
}

startServer();

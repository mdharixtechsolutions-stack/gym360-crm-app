import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import memberRoutes from './routes/memberRoutes.js';
import trainerRoutes from './routes/trainerRoutes.js';
import packageRoutes from './routes/packageRoutes.js';
import billingRoutes from './routes/billingRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import inventoryRoutes from './routes/inventoryRoutes.js';
import supplierRoutes from './routes/supplierRoutes.js';
import purchaseRoutes from './routes/purchaseRoutes.js';
import productSaleRoutes from './routes/productSaleRoutes.js';
import voucherRoutes from './routes/voucherRoutes.js';
import accountRoutes from './routes/accountRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import clientRoutes from './routes/clientRoutes.js';
import { initDb } from './config/db.js';


dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

await initDb();


app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// API Endpoints Mounting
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

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString(), platform: 'Gym360 Core API' });
});

if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`[Gym360 Express Server] Running on http://localhost:${PORT}`);
  });
}

export default app;

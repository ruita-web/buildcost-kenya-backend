import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use('/api/', limiter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// ✅ THE WORKING ESTIMATE ENDPOINT
app.post('/api/estimate', (req, res) => {
  const { county, houseType, sqm, finishLevel } = req.body;
  
  // Simple calculation
  const baseCost = 35000;
  const multiplier = 
    (county === 'nairobi' ? 1.3 : county === 'mombasa' ? 1.2 : 1.0) *
    (finishLevel === 'luxury' ? 1.8 : finishLevel === 'standard' ? 1.35 : 1.0);
  
  const totalCost = baseCost * sqm * multiplier;
  
  res.json({
    success: true,
    totalCost: Math.round(totalCost),
    costPerSqm: Math.round(totalCost / sqm),
    county, houseType, sqm, finishLevel
  });
});

// Test endpoint
app.post('/api/test', (req, res) => {
  res.json({ message: 'POST works!', received: req.body });
});

app.get('/', (req, res) => {
  res.json({ message: 'BuildCost Kenya API is running!' });
});

export default app;
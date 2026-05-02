import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is alive!' });
});

// ✅ THE ESTIMATE ENDPOINT
app.post('/estimate', (req, res) => {
  try {
    const { county, houseType, sqm, finishLevel, roofType, foundationType } = req.body;
    
    // Simple calculation
    const baseCostPerSqm = 35000;
    let multiplier = 1.0;
    
    if (county === 'nairobi') multiplier = 1.3;
    else if (county === 'mombasa') multiplier = 1.2;
    else if (county === 'kisumu') multiplier = 1.1;
    
    if (finishLevel === 'luxury') multiplier *= 1.8;
    else if (finishLevel === 'standard') multiplier *= 1.35;
    else if (finishLevel === 'basic') multiplier *= 1.0;
    
    const totalCost = baseCostPerSqm * sqm * multiplier;
    
    res.json({
      success: true,
      totalCost: Math.round(totalCost),
      costPerSqm: Math.round(totalCost / sqm),
      breakdown: {
        foundation: Math.round(totalCost * 0.12),
        walling: Math.round(totalCost * 0.25),
        roofing: Math.round(totalCost * 0.15),
        finishing: Math.round(totalCost * 0.28),
        electrical: Math.round(totalCost * 0.10),
        plumbing: Math.round(totalCost * 0.10)
      },
      materials: {
        cement: Math.ceil(sqm * 1.5),
        sand: Math.ceil(sqm * 0.15),
        ballast: Math.ceil(sqm * 0.2)
      },
      timeline: `${Math.ceil(sqm / 15)} weeks`
    });
  } catch (error) {
    res.status(500).json({ error: 'Calculation failed' });
  }
});

// Test endpoint
app.post('/test', (req, res) => {
  res.json({ message: 'POST works!', data: req.body });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`✅ SERVER RUNNING on http://localhost:${PORT}`);
  console.log(`📍 Test: curl http://localhost:${PORT}/health`);
  console.log(`📍 Estimate: curl -X POST http://localhost:${PORT}/estimate -H "Content-Type: application/json" -d '{"county":"nairobi","sqm":100,"finishLevel":"standard"}'`);
});
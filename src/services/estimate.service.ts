export class EstimateService {
  static async calculateEstimate(input: any) {
    const { county, houseType, sqm, finishLevel, roofType, foundationType } = input;
    
    // Cost calculation logic
    const baseCostPerSqm = 35000;
    const countyMultiplier: any = { 
      nairobi: 1.3, 
      mombasa: 1.2, 
      kisumu: 1.1,
      nakuru: 1.05,
      default: 1.0 
    };
    
    const finishMultiplier: any = { 
      luxury: 1.8, 
      standard: 1.35, 
      basic: 1.0 
    };
    
    const multiplier = (countyMultiplier[county?.toLowerCase()] || 1.0) * 
                       (finishMultiplier[finishLevel?.toLowerCase()] || 1.35);
    
    const total_cost = baseCostPerSqm * sqm * multiplier;
    
    return {
      total_cost: Math.round(total_cost),
      cost_per_sqm: Math.round(total_cost / sqm),
      breakdown: {
        foundation: Math.round(total_cost * 0.12),
        walling: Math.round(total_cost * 0.25),
        roofing: Math.round(total_cost * 0.15),
        finishing: Math.round(total_cost * 0.28),
        electrical: Math.round(total_cost * 0.10),
        plumbing: Math.round(total_cost * 0.10)
      },
      materials: {
        cement: Math.ceil(sqm * 1.5),
        sand: Math.ceil(sqm * 0.15),
        ballast: Math.ceil(sqm * 0.2),
        steel: Math.ceil(sqm * 2.5)
      },
      timeline_weeks: Math.ceil(sqm / 15)
    };
  }
}
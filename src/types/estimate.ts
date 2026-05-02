export interface EstimateInput {
  county: string;
  house_type: 'bungalow' | 'maisonette';
  bedrooms: number;
  sqm: number;
  finish_level: 'standard' | 'high_end' | 'luxury';
  roof_type: 'iron_sheets' | 'tiles' | 'concrete';
  foundation_type: 'standard' | 'raft' | 'piled';
  extras: string[];
}

export interface CostBreakdown {
  foundation: number;
  walling_frames: number;
  roofing: number;
  finishing: number;
  plumbing_electrical: number;
  labor: number;
  contingency: number;
}

export interface MaterialQuantity {
  item: string;
  quantity: number;
  unit: string;
  estimated_cost: number;
}

export interface EstimateResult {
  total_cost: number;
  breakdown: CostBreakdown;
  materials: MaterialQuantity[];
  timeline_weeks: number;
}

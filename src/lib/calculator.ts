export interface BetCalculation {
  recommendedBet: number;
  recommendedPercentage: number;
  impliedProbability: number;
  edge: number;
  kellyFull: number;
  quarterKelly: number;
  conservativeBet: number;
  standardBet: number;
  aggressiveBet: number;
  potentialReturn: number;
  hasValue: boolean;
}

export function calculateBet(
  bankroll: number,
  odds: number,
  winProbability: number,
  confidence: 'low' | 'medium' | 'high'
): BetCalculation {
  const impliedProbability = 1 / odds;
  const edge = winProbability - impliedProbability;
  
  // Kelly Criterion
  const b = odds - 1;
  const q = 1 - winProbability;
  const kellyFraction = Math.max(0, (winProbability * b - q) / b);
  const kellyFull = bankroll * kellyFraction;
  const quarterKelly = kellyFull * 0.25;
  
  // Determine recommended percentage based on edge and confidence
  let recommendedPercentage = 0;
  
  if (edge > 0) {
    if (edge < 0.02) {
      recommendedPercentage = confidence === 'high' ? 0.015 : 0.01;
    } else if (edge < 0.03) {
      recommendedPercentage = confidence === 'high' ? 0.025 : 
                            confidence === 'medium' ? 0.02 : 0.015;
    } else if (edge < 0.05) {
      recommendedPercentage = confidence === 'high' ? 0.03 : 
                            confidence === 'medium' ? 0.025 : 0.02;
    } else {
      recommendedPercentage = confidence === 'high' ? 0.04 : 
                            confidence === 'medium' ? 0.03 : 0.025;
    }
    
    // Adjust for odds range
    if (odds > 3) {
      recommendedPercentage = Math.min(recommendedPercentage, 0.02);
    } else if (odds < 1.5) {
      recommendedPercentage = Math.min(recommendedPercentage, 0.025);
    }
  }
  
  const recommendedBet = Math.round(bankroll * recommendedPercentage / 100) * 100;
  const conservativeBet = Math.round(bankroll * 0.01 / 100) * 100;
  const standardBet = Math.round(bankroll * 0.02 / 100) * 100;
  const aggressiveBet = Math.round(bankroll * (odds < 2 ? 0.035 : odds < 3 ? 0.04 : 0.03) / 100) * 100;
  const potentialReturn = recommendedBet * (odds - 1);
  
  return {
    recommendedBet,
    recommendedPercentage,
    impliedProbability,
    edge,
    kellyFull,
    quarterKelly,
    conservativeBet,
    standardBet,
    aggressiveBet,
    potentialReturn,
    hasValue: edge > 0
  };
}

export function formatNumber(num: number): string {
  return num.toLocaleString('en-US');
}

export function formatCurrency(num: number): string {
  return formatNumber(Math.round(num)) + ' ₸';
}
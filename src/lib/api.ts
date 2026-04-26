import { BusinessData, CalculationResult } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

export async function analyzeBusiness(
  data: BusinessData,
  results: CalculationResult
): Promise<string> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ data, results }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }

    const { analysis } = await response.json();
    return analysis;
  } catch (error) {
    console.error('Failed to analyze business:', error);
    throw error;
  }
}

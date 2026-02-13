
import { SurveyResponse } from '../types';

export const parseSurveyCsv = (csvText: string): SurveyResponse[] => {
  const lines = csvText.split('\n');
  if (lines.length < 2) return [];

  const parseLine = (line: string): string[] => {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  };

  const dataRows = lines.slice(1).filter(line => line.trim().length > 0);

  return dataRows.map(row => {
    const parts = parseLine(row);
    
    // Feature columns indices: 38-44
    const featuresDesired = {
      dashboard: !!parts[38],
      alerts: !!parts[39],
      suggestions: !!parts[40],
      summary: !!parts[41],
      categorization: !!parts[42],
      timeline: !!parts[43],
      other: !!parts[44],
    };

    const categories = [];
    for (let i = 9; i <= 17; i++) {
      if (parts[i] && parts[i] !== '') categories.push(parts[i]);
    }

    const trackingMethods = [];
    for (let i = 20; i <= 26; i++) {
      if (parts[i] && parts[i] !== '') trackingMethods.push(parts[i]);
    }

    return {
      id: parts[0] || Math.random().toString(36).substr(2, 9),
      ageGroup: parts[1] || 'Unknown',
      occupation: parts[2] || 'Not specified',
      country: parts[3] || 'Not specified',
      devices: {
        smartphone: !!parts[4],
        laptop: !!parts[5],
        tablet: !!parts[6],
        other: !!parts[7],
      },
      numSubscriptions: parts[8] || '0',
      categories,
      monthlySpend: parts[18] || 'Unknown',
      confidence: parseInt(parts[19]) || 0,
      trackingMethods,
      reviewFrequency: parts[27] || 'Not specified',
      cancellations: parts[28] || '0',
      sentiments: {
        forgottenCharges: parseInt(parts[29]) || 0,
        quietlyAddsUp: parseInt(parts[30]) || 0,
        postponeReview: parseInt(parts[31]) || 0,
        inControl: parseInt(parts[32]) || 0,
        mentallyExhausting: parseInt(parts[33]) || 0,
      },
      surpriseExperience: parts[34] || '',
      usedAppHistory: parts[35] || '',
      appExperience: parts[36] || '',
      interestInTool: parts[37] || '',
      featuresDesired,
      emailAccessComfort: parts[45] || '',
      trustRequirements: parts[46] || '',
      likelyToChangeIfClear: parseInt(parts[47]) || 0,
      interestInNudges: parseInt(parts[48]) || 0,
      biggestObstacle: parts[49] || '',
      useOfSavings: parts[50] || '',
    } as SurveyResponse;
  });
};

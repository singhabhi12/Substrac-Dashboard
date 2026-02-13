
export interface SurveyResponse {
  id: string;
  ageGroup: string;
  occupation: string;
  country: string;
  devices: {
    smartphone: boolean;
    laptop: boolean;
    tablet: boolean;
    other: boolean;
  };
  numSubscriptions: string;
  categories: string[];
  monthlySpend: string;
  confidence: number;
  trackingMethods: string[];
  reviewFrequency: string;
  cancellations: string;
  sentiments: {
    forgottenCharges: number;
    quietlyAddsUp: number;
    postponeReview: number;
    inControl: number;
    mentallyExhausting: number;
  };
  surpriseExperience: string;
  usedAppHistory: string;
  appExperience: string;
  interestInTool: string;
  featuresDesired: {
    dashboard: boolean;
    alerts: boolean;
    suggestions: boolean;
    summary: boolean;
    categorization: boolean;
    timeline: boolean;
    other: boolean;
  };
  emailAccessComfort: string;
  trustRequirements: string;
  likelyToChangeIfClear: number;
  interestInNudges: number;
  biggestObstacle: string;
  useOfSavings: string;
}

export interface DashboardStats {
  totalResponses: number;
  avgConfidence: number;
  topCategory: string;
  mostCommonSpend: string;
  highInterestRate: number;
}

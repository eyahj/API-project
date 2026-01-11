// Filière Summary (for the list)
export interface FiliereSummary {
  id: 'public' | 'private' | 'reimbursement';
  name: string;
  name_ar?: string;
  tagline: string;
  icon: string;
  best_for_summary: string[];
  cost_rating: number;
  freedom_rating: number;
  simplicity_rating: number;
  detail_link: string;
  description?: string; // Legacy compatibility
}

// Filière Detail (for the detail page)
export interface FiliereDetail {
  id: string;
  name: string;
  name_ar: string;
  tagline: string;
  overview?: {
      short_description: string;
  };
  scope_of_care?: {
      description: string;
      included_services: string[];
  };
  advantages: string[];
  limitations: string[];
  best_for?: {
    icon: string;
    profiles: string[];
  };
  icon?: string; // Fallback
  // new how_it_works structure
  how_it_works?: {
      key_principle?: string;
      steps: {
          step: number;
          title: string;
          description: string;
      }[];
  };
  payment_method?: {
      type: string;
      explanation: string;
  };
  direct_access_exceptions?: {
      title: string;
      description: string;
      specialties: string[];
  };
  real_life_example?: {
      scenario: string;
      summary: string;
  };
  when_to_choose?: string[];
  faqs?: {
      question: string;
      answer: string;
  }[];
  next_actions?: {
      title: string;
      link: string;
      icon: string;
  }[];
}

export type Filiere = FiliereSummary;

export interface FiliereComparison {
  comparison: {
    title: string;
    subtitle: string;
    explanation: string;
    criteria: {
        name: string;
        key: string;
        description: string;
    }[];
    scores: {
        public: Record<string, number>;
        private: Record<string, number>;
        reimbursement: Record<string, number>;
    };
    summary_table: {
        criteria: string;
        public: string;
        private: string;
        reimbursement: string;
    }[];
    recommendations: {
        profile: string;
        recommended: string;
        reason: string;
    }[];
    decision_scenarios: {
        situation: string;
        best_choice: string;
    }[];
  };
}

export interface CalculatorScenario {
  consultation_type: 'general' | 'specialist';
  includes_medications: boolean;
  includes_analyses: boolean;
}

export interface CalculatorResult {
  costs_by_filiere: {
    public: { you_pay: number };
    private: { you_pay: number };
    reimbursement: { you_pay: number };
  };
}

export interface RecommendationAnswers {
  priority: 'cost' | 'freedom' | 'simplicity';
  budget: 'limited' | 'moderate' | 'flexible';
  can_advance_money: boolean;
  preference: 'public' | 'private' | 'no_preference';
}

export interface RecommendationResult {
  recommendation: {
      primary: string;
      name: string;
      reasoning: string;
      confidence: string;
  };
  summary: string;
}

// Section A types
export interface CoverageScope {
  category: string;
  items: string[];
  coverage_rate?: number;
}

export interface Exclusion {
  category: string;
  items: string[];
  reason?: string;
}

export interface KeyConcept {
  concept: string;
  definition: string;
  examples?: string[];
}

// Section C types
export interface Consultation {
  id: string;
  name: string;
  type: string;
  coverage_rate: number;
  description?: string;
}

export interface MedicalAct {
  code: string;
  name: string;
  category: string;
  coefficient: number;
  coverage_rate: number;
  requires_prior_approval: boolean;
}

export interface Hospitalization {
  code: string;
  name: string;
  specialty: string;
  coverage_details: string;
  duration?: string;
}

export interface APCIDisease {
  id: string;
  code: string;
  name: string;
  description: string;
  coverage_rate: number;
  requirements: string[];
}

// Section F types
export interface Document {
  id: string;
  code: string;
  name: string;
  category: string;
  description: string;
  requirements?: string[];
  deadline?: string;
  download_url?: string;
  related_procedures?: string[];
}

export interface DocumentCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
  count: number;
}

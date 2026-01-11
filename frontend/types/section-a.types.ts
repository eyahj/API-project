export interface SectionAOverview {
  id: string;
  section: string;
  title: string;
  subtitle: string;
  language: string;
  version: string;
  last_updated: string;
  introduction: {
    question: string;
    content: string;
  };
  who_is_covered: {
    question: string;
    content: string;
    beneficiaries: string[];
    note: string;
  };
  what_is_covered: {
    question: string;
    intro: string;
    categories: {
      id: string;
      name: string;
      description: string;
      link: string;
    }[];
  };
  what_is_not_covered: {
    question: string;
    intro: string;
    exclusions: {
      id: string;
      label: string;
      explanation: string;
    }[];
  };
  how_it_works: {
    question: string;
    steps: string[];
    note: string;
  };
  key_concepts: {
    id: string;
    term: string;
    definition: string;
  }[];
  next_steps: {
    label: string;
    description: string;
    link: string;
  }[];
}

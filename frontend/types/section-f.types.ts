export interface DocCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface DocSummary {
  id: string;
  code: string;
  name: string;
  category: string;
  icon: string;
  short_description: string;
}

export interface DocDetail {
  id: string;
  code: string;
  name: string;
  category: string;
  icon: string;
  when_to_use: string;
  required_documents: string[];
  where_to_submit: string[];
  deadline: string;
  processing_time: string;
  download: {
    pdf?: string;
    word?: string;
  };
}

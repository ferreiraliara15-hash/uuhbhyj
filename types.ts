
export enum ToolType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO'
}

export interface VideoInterpretation {
  personagens: string;
  ambiente: string;
  clima: string;
  movimento: string;
  estilo: string;
  som: string;
}

export interface GenerationState {
  loading: boolean;
  error: string | null;
  resultUrl: string | null;
  status: string;
  analyzing: boolean;
  interpretation: VideoInterpretation | null;
}

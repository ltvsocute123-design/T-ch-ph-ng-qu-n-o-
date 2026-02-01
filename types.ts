
export enum BackgroundType {
  WHITE = 'white',
  BLUE = 'blue'
}

export interface ProcessingState {
  isProcessing: boolean;
  error: string | null;
  resultUrl: string | null;
}

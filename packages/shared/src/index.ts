export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
}

export interface Hook {
  start: number;
  end: number;
  text: string;
}

export interface StructureItem {
  start: number;
  end: number;
  role: string;
  text: string;
}

export interface ScriptItem {
  time: string;
  onScreen: string;
  voiceover: string;
}

export interface AnalyzeResponse {
  transcript: TranscriptSegment[];
  hook: Hook;
  structure: StructureItem[];
  script: ScriptItem[];
}

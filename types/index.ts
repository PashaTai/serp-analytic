export type ColorType = 'gray' | 'green' | 'red' | 'purple';

export type TopFilter = 10 | 20 | 50 | 100;

export interface SearchEngineData {
  queries: string[];
  data: Record<string, string[]>;
}

export interface AppState {
  yandex: SearchEngineData;
  google: SearchEngineData;
  urlColors: Record<string, ColorType>;
  topFilter: TopFilter;
}

export interface ColorOption {
  value: ColorType;
  label: string;
  color: string;
}


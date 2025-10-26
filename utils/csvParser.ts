import Papa from 'papaparse';
import { SearchEngineData } from '@/types';

export function parseCSV(content: string): SearchEngineData {
  const parsed = Papa.parse<string[]>(content, {
    delimiter: ';',
    skipEmptyLines: true,
  });

  const rows = parsed.data;
  
  if (rows.length < 2) {
    return { queries: [], data: {} };
  }

  const queries: string[] = [];
  const data: Record<string, string[]> = {};

  // Пропускаем первую строку (заголовок с номерами позиций)
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (row.length < 3) continue;

    const query = row[0].trim();
    if (!query) continue;

    // Пропускаем колонку с датой (индекс 1), берем URL начиная с индекса 2
    const urls = row.slice(2).filter(url => url && url.trim());
    
    queries.push(query);
    data[query] = urls;
  }

  return { queries, data };
}

export function extractDomain(url: string): string {
  if (!url) return '';
  
  try {
    // Извлекаем домен с помощью regex, чтобы сохранить кириллические символы
    // URL API автоматически конвертирует кириллицу в punycode, поэтому не используем его
    const match = url.match(/^(?:https?:\/\/)?(?:www\.)?([^\/\s?#]+)/i);
    if (match && match[1]) {
      return match[1];
    }
    return url;
  } catch (e) {
    return url;
  }
}


import ExcelJS from 'exceljs';
import { SearchEngineData, ColorType } from '@/types';
import { extractDomain } from './csvParser';

const COLOR_MAP: Record<ColorType, string> = {
  gray: 'FF808080',
  green: 'FF008000',
  red: 'FFFF0000',
  purple: 'FF800080',
};

export async function exportToExcel(
  yandexData: SearchEngineData,
  googleData: SearchEngineData,
  urlColors: Record<string, ColorType>,
  topFilter: number
) {
  const workbook = new ExcelJS.Workbook();
  
  // Объединяем все запросы из обоих источников
  const allQueries = Array.from(
    new Set([...yandexData.queries, ...googleData.queries])
  );

  // Создаем один лист с объединенными данными
  const worksheet = workbook.addWorksheet('SERP Analysis');

  // Первая строка заголовков - запросы
  const firstHeaderRow = ['#'];
  allQueries.forEach(query => {
    firstHeaderRow.push(query, ''); // Пустая ячейка для объединения
  });
  worksheet.addRow(firstHeaderRow);

  // Вторая строка заголовков - Google и Яндекс
  const secondHeaderRow = [''];
  allQueries.forEach(() => {
    secondHeaderRow.push('Google', 'Яндекс');
  });
  worksheet.addRow(secondHeaderRow);

  // Объединяем ячейки для запросов в первой строке
  let colIndex = 2; // Начинаем со второй колонки
  allQueries.forEach(() => {
    worksheet.mergeCells(1, colIndex, 1, colIndex + 1);
    colIndex += 2;
  });

  // Объединяем ячейку # по вертикали
  worksheet.mergeCells(1, 1, 2, 1);

  // Стилизация заголовков
  const firstRow = worksheet.getRow(1);
  firstRow.font = { bold: true };
  firstRow.alignment = { horizontal: 'center', vertical: 'middle' };
  
  const secondRow = worksheet.getRow(2);
  secondRow.font = { bold: true };
  secondRow.alignment = { horizontal: 'center', vertical: 'middle' };

  // Данные
  for (let position = 1; position <= topFilter; position++) {
    const row: (string | number)[] = [position];
    
    allQueries.forEach(query => {
      const googleUrls = googleData.data[query] || [];
      const yandexUrls = yandexData.data[query] || [];
      
      const googleUrl = googleUrls[position - 1] || '';
      const yandexUrl = yandexUrls[position - 1] || '';
      
      row.push(
        googleUrl ? extractDomain(googleUrl) : '',
        yandexUrl ? extractDomain(yandexUrl) : ''
      );
    });
    
    const excelRow = worksheet.addRow(row);
    
    // Применяем цвета и гиперссылки
    let cellIndex = 2; // Начинаем со второй колонки (после #)
    allQueries.forEach(query => {
      const googleUrls = googleData.data[query] || [];
      const yandexUrls = yandexData.data[query] || [];
      
      const googleUrl = googleUrls[position - 1] || '';
      const yandexUrl = yandexUrls[position - 1] || '';
      
      // Google
      if (googleUrl) {
        const color = urlColors[googleUrl];
        const cell = excelRow.getCell(cellIndex);
        cell.value = {
          text: extractDomain(googleUrl),
          hyperlink: googleUrl,
        };
        cell.font = { 
          color: { argb: color ? COLOR_MAP[color] : 'FF000000' },
          underline: true 
        };
      }
      cellIndex++;
      
      // Яндекс
      if (yandexUrl) {
        const color = urlColors[yandexUrl];
        const cell = excelRow.getCell(cellIndex);
        cell.value = {
          text: extractDomain(yandexUrl),
          hyperlink: yandexUrl,
        };
        cell.font = { 
          color: { argb: color ? COLOR_MAP[color] : 'FF000000' },
          underline: true 
        };
      }
      cellIndex++;
    });
  }

  // Автоширина колонок
  worksheet.columns.forEach(column => {
    column.width = 20;
  });
  worksheet.getColumn(1).width = 5;

  // Генерируем файл
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { 
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
  });
  
  // Скачивание
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `serp-analysis-${new Date().toISOString().split('T')[0]}.xlsx`;
  link.click();
  URL.revokeObjectURL(url);
}


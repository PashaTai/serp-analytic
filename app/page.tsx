'use client';

import { useState } from 'react';
import FileUpload from '@/components/FileUpload';
import DataTable from '@/components/DataTable';
import { SearchEngineData, ColorType, TopFilter } from '@/types';
import { parseCSV } from '@/utils/csvParser';
import { exportToExcel } from '@/utils/excelExport';

export default function Home() {
  const [yandexData, setYandexData] = useState<SearchEngineData>({
    queries: [],
    data: {},
  });
  
  const [googleData, setGoogleData] = useState<SearchEngineData>({
    queries: [],
    data: {},
  });
  
  const [urlColors, setUrlColors] = useState<Record<string, ColorType>>({});
  const [topFilter, setTopFilter] = useState<TopFilter>(20);
  const [currentDate] = useState(new Date().toLocaleDateString('ru-RU'));

  const handleYandexUpload = (content: string) => {
    const parsed = parseCSV(content);
    setYandexData(parsed);
  };

  const handleGoogleUpload = (content: string) => {
    const parsed = parseCSV(content);
    setGoogleData(parsed);
  };

  const handleColorChange = (url: string, color: ColorType) => {
    setUrlColors((prev) => ({
      ...prev,
      [url]: color,
    }));
  };

  const handleExport = async () => {
    if (yandexData.queries.length === 0 && googleData.queries.length === 0) {
      alert('Нет данных для экспорта. Загрузите CSV файлы.');
      return;
    }

    try {
      await exportToExcel(yandexData, googleData, urlColors, topFilter);
    } catch (error) {
      console.error('Ошибка экспорта:', error);
      alert('Ошибка при экспорте в Excel');
    }
  };

  const topFilterOptions: TopFilter[] = [10, 20, 50, 100];

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-[95%] mx-auto space-y-6">
        {/* Заголовок */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            SERP Analyzer MVP
          </h1>
          <p className="text-gray-600 mt-2">
            Загрузите CSV файлы, разметьте ссылки и экспортируйте результаты
          </p>
        </div>

        {/* Загрузка файлов */}
        <div className="flex justify-center gap-8 mb-6">
          <FileUpload
            label="Загрузить Яндекс"
            icon="🇷🇺"
            onFileLoaded={handleYandexUpload}
          />
          <FileUpload
            label="Загрузить Google"
            icon="🌐"
            onFileLoaded={handleGoogleUpload}
          />
        </div>

        {/* Панель управления */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            {/* Фильтры топа */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">
                Показать:
              </span>
              {topFilterOptions.map((option) => (
                <button
                  key={option}
                  onClick={() => setTopFilter(option)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    topFilter === option
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Топ-{option}
                </button>
              ))}
            </div>

            {/* Дата */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">📅 {currentDate}</span>
            </div>

            {/* Экспорт */}
            <button
              onClick={handleExport}
              disabled={yandexData.queries.length === 0 && googleData.queries.length === 0}
              className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              📊 Экспорт в Excel
            </button>
          </div>
        </div>

        {/* Таблица данных */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <DataTable
            yandexData={yandexData}
            googleData={googleData}
            urlColors={urlColors}
            topFilter={topFilter}
            onColorChange={handleColorChange}
          />
        </div>

        {/* Легенда */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            Цветовая разметка:
          </h3>
          <div className="flex gap-6 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-600 rounded"></div>
              <span className="text-sm text-gray-600">Нейтральный</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-600 rounded"></div>
              <span className="text-sm text-gray-600">Целевой</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-600 rounded"></div>
              <span className="text-sm text-gray-600">Нецелевой</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-purple-600 rounded"></div>
              <span className="text-sm text-gray-600">Корректировка</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}


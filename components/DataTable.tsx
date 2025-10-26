'use client';

import { useState, useRef, useEffect } from 'react';
import { SearchEngineData, ColorType } from '@/types';
import { extractDomain } from '@/utils/csvParser';
import ColorPopup from './ColorPopup';

interface DataTableProps {
  yandexData: SearchEngineData;
  googleData: SearchEngineData;
  urlColors: Record<string, ColorType>;
  topFilter: number;
  onColorChange: (url: string, color: ColorType) => void;
}

const COLOR_CLASSES: Record<ColorType, string> = {
  gray: 'text-gray-600',
  green: 'text-green-600',
  red: 'text-red-600',
  purple: 'text-purple-600',
};

export default function DataTable({
  yandexData,
  googleData,
  urlColors,
  topFilter,
  onColorChange,
}: DataTableProps) {
  const [popupState, setPopupState] = useState<{
    show: boolean;
    url: string;
    position: { x: number; y: number };
  }>({ show: false, url: '', position: { x: 0, y: 0 } });

  const tableRef = useRef<HTMLDivElement>(null);

  // Объединяем все уникальные запросы
  const allQueries = Array.from(
    new Set([...yandexData.queries, ...googleData.queries])
  );

  const handleCellHover = (url: string, event: React.MouseEvent) => {
    if (!url) return;
    
    // Получаем координаты сразу, пока элемент существует
    const rect = event.currentTarget.getBoundingClientRect();
    const position = {
      x: rect.left,
      y: rect.bottom + 5,
    };
    
    // Отменяем таймер закрытия, если он есть
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    
    // Задержка перед показом нового попапа
    timeoutRef.current = setTimeout(() => {
      setPopupState({
        show: true,
        url,
        position,
      });
    }, 300);
  };

  const handleColorSelect = (color: ColorType) => {
    if (popupState.url) {
      onColorChange(popupState.url, color);
    }
    setPopupState({ show: false, url: '', position: { x: 0, y: 0 } });
  };

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseLeave = () => {
    // Отменяем предыдущий таймер
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    // Задержка перед скрытием, чтобы можно было навести на попап
    timeoutRef.current = setTimeout(() => {
      setPopupState((prev) => {
        if (!prev.show) return prev;
        return { show: false, url: '', position: { x: 0, y: 0 } };
      });
    }, 500);
  };

  const handlePopupMouseEnter = () => {
    // Отменяем таймер закрытия, когда наводим на попап
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const handlePopupMouseLeave = () => {
    // Закрываем попап, когда уходим с него
    setPopupState({ show: false, url: '', position: { x: 0, y: 0 } });
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-popup]') && !target.closest('[data-cell]')) {
        setPopupState({ show: false, url: '', position: { x: 0, y: 0 } });
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  if (allQueries.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        Загрузите файлы CSV для отображения данных
      </div>
    );
  }

  return (
    <div className="relative" ref={tableRef}>
      <div className="overflow-x-auto border border-gray-300 rounded-lg bg-white">
        <table className="min-w-full divide-y divide-gray-300">
          <thead className="bg-gray-50">
            <tr>
              <th className="sticky left-0 z-10 bg-gray-50 px-3 py-3 text-center text-xs font-semibold text-gray-900 border-r border-gray-300">
                #
              </th>
              {allQueries.map((query, idx) => (
                <th
                  key={idx}
                  colSpan={2}
                  className="px-4 py-3 text-center text-sm font-semibold text-gray-900 border-r border-gray-300"
                >
                  {query}
                </th>
              ))}
            </tr>
            <tr className="bg-gray-100">
              <th className="sticky left-0 z-10 bg-gray-100 border-r border-gray-300"></th>
              {allQueries.map((_, idx) => (
                <>
                  <th
                    key={`google-${idx}`}
                    className="px-3 py-2 text-xs font-medium text-gray-700 border-r border-gray-200"
                  >
                    Google
                  </th>
                  <th
                    key={`yandex-${idx}`}
                    className="px-3 py-2 text-xs font-medium text-gray-700 border-r border-gray-300"
                  >
                    Яндекс
                  </th>
                </>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {Array.from({ length: topFilter }).map((_, position) => (
              <tr key={position} className="hover:bg-gray-50">
                <td className="sticky left-0 z-10 bg-white px-3 py-2 text-center text-sm font-medium text-gray-900 border-r border-gray-300">
                  {position + 1}
                </td>
                {allQueries.map((query, qIdx) => {
                  const googleUrls = googleData.data[query] || [];
                  const yandexUrls = yandexData.data[query] || [];
                  
                  const googleUrl = googleUrls[position] || '';
                  const yandexUrl = yandexUrls[position] || '';
                  
                  const googleDomain = googleUrl ? extractDomain(googleUrl) : '';
                  const yandexDomain = yandexUrl ? extractDomain(yandexUrl) : '';
                  
                  const googleColor = urlColors[googleUrl];
                  const yandexColor = urlColors[yandexUrl];

                  return (
                    <>
                      <td
                        key={`google-${qIdx}-${position}`}
                        className="px-3 py-2 text-sm border-r border-gray-200 whitespace-nowrap"
                        onMouseEnter={(e) => handleCellHover(googleUrl, e)}
                        onMouseLeave={handleMouseLeave}
                        data-cell
                      >
                        {googleDomain ? (
                          <a
                            href={googleUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`hover:underline ${googleColor ? COLOR_CLASSES[googleColor] : 'text-black'}`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            {googleDomain}
                          </a>
                        ) : (
                          <span className="text-gray-300">—</span>
                        )}
                      </td>
                      <td
                        key={`yandex-${qIdx}-${position}`}
                        className="px-3 py-2 text-sm border-r border-gray-300 whitespace-nowrap"
                        onMouseEnter={(e) => handleCellHover(yandexUrl, e)}
                        onMouseLeave={handleMouseLeave}
                        data-cell
                      >
                        {yandexDomain ? (
                          <a
                            href={yandexUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`hover:underline ${yandexColor ? COLOR_CLASSES[yandexColor] : 'text-black'}`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            {yandexDomain}
                          </a>
                        ) : (
                          <span className="text-gray-300">—</span>
                        )}
                      </td>
                    </>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {popupState.show && (
        <div 
          onMouseEnter={handlePopupMouseEnter}
          onMouseLeave={handlePopupMouseLeave}
        >
          <ColorPopup
            onColorSelect={handleColorSelect}
            position={popupState.position}
          />
        </div>
      )}
    </div>
  );
}


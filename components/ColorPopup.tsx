'use client';

import { ColorType, ColorOption } from '@/types';

interface ColorPopupProps {
  onColorSelect: (color: ColorType) => void;
  position: { x: number; y: number };
}

const COLOR_OPTIONS: ColorOption[] = [
  { value: 'gray', label: 'Нейтральный', color: 'text-gray-600' },
  { value: 'green', label: 'Целевой', color: 'text-green-600' },
  { value: 'red', label: 'Нецелевой', color: 'text-red-600' },
  { value: 'purple', label: 'Корректировка', color: 'text-purple-600' },
];

export default function ColorPopup({ onColorSelect, position }: ColorPopupProps) {
  return (
    <div
      className="fixed z-50 bg-white border border-gray-300 rounded-lg shadow-lg py-2 min-w-[160px]"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
      }}
      data-popup
    >
      {COLOR_OPTIONS.map((option) => (
        <button
          key={option.value}
          onClick={() => onColorSelect(option.value)}
          className={`w-full px-4 py-2 text-left hover:bg-gray-100 transition-colors ${option.color} font-medium`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}


import React from 'react';
import { WorkItem } from '../types';
import { User, UserCheck, RotateCcw, Trash2 } from 'lucide-react';

interface CompletedItemsProps {
  completedItems: WorkItem[];
  onUncomplete: (itemId: string) => void;
  onClearCompleted: () => void;
}

export function CompletedItems({ completedItems, onUncomplete, onClearCompleted }: CompletedItemsProps) {
  if (completedItems.length === 0) return null;

  // Get the earliest completion date
  const earliestDate = completedItems.reduce((earliest, item) => {
    const itemDate = new Date(item.completedAt || '');
    return itemDate < earliest ? itemDate : earliest;
  }, new Date(completedItems[0]?.completedAt || ''));

  return (
    <div className="mt-8 pt-6 border-t border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <span className="text-green-500">✅</span>
          Completed since {earliestDate.toLocaleDateString()}
        </h2>
        <button
          onClick={onClearCompleted}
          className="text-gray-400 hover:text-red-500 transition-colors p-1"
          title="Clear completed items"
        >
          <Trash2 size={16} />
        </button>
      </div>
      
      <div className="space-y-2">
        {completedItems
          .sort((a, b) => new Date(b.completedAt || '').getTime() - new Date(a.completedAt || '').getTime())
          .map((item) => (
            <div
              key={item.id}
              className="bg-green-50 rounded-lg border border-green-200 p-2 opacity-75"
            >
              <div className="flex items-start gap-2">
                {item.source === 'self' ? (
                  <User className="text-blue-500 mt-0.5 flex-shrink-0" size={14} />
                ) : (
                  <UserCheck className="text-orange-500 mt-0.5 flex-shrink-0" size={14} />
                )}
                
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-gray-700 line-through leading-tight">
                    {item.title}
                  </h4>
                  {item.description && (
                    <p className="text-xs text-gray-500 mt-0 leading-tight line-through">
                      {item.description}
                    </p>
                  )}
                  {item.completedAt && (
                    <p className="text-xs text-green-600 mt-1">
                      Completed {new Date(item.completedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
                
                <button
                  onClick={() => onUncomplete(item.id)}
                  className="text-gray-400 hover:text-blue-500 transition-colors p-1"
                  title="Mark as incomplete"
                >
                  <RotateCcw size={12} />
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
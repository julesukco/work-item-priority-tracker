import React, { useState } from 'react';
import { Category as CategoryType, WorkItem } from '../types';
import { WorkItem as WorkItemComponent } from './WorkItem';
import { AddItemForm } from './AddItemForm';
import { Trash2, GripVertical } from 'lucide-react';

interface CategoryProps {
  category: CategoryType;
  onRemoveCategory: (id: string) => void;
  onUpdateCategory: (id: string, name: string) => void;
  onAddItem: (categoryId: string, title: string, description: string, source: 'self' | 'assigned') => void;
  onRemoveItem: (categoryId: string, itemId: string) => void;
  onUpdateItem: (categoryId: string, itemId: string, title: string, description?: string) => void;
  onUpdateItemSource: (categoryId: string, itemId: string, source: 'self' | 'assigned') => void;
  onActivityIncrement: (categoryId: string, itemId: string) => void;
  onReorderItems: (categoryId: string, items: WorkItem[]) => void;
  onCompleteItem: (categoryId: string, itemId: string) => void;
  onCategoryDragStart: (category: CategoryType) => void;
  onCategoryDragOver: (e: React.DragEvent) => void;
  onCategoryDrop: (e: React.DragEvent, targetCategory: CategoryType) => void;
}

export function Category({ 
  category, 
  onRemoveCategory,
  onUpdateCategory,
  onAddItem, 
  onRemoveItem,
  onUpdateItem,
  onUpdateItemSource,
  onActivityIncrement,
  onReorderItems,
  onCompleteItem,
  onCategoryDragStart,
  onCategoryDragOver,
  onCategoryDrop
}: CategoryProps) {
  let draggedItem: WorkItem | null = null;

  const handleDragStart = (e: React.DragEvent, item: WorkItem) => {
    draggedItem = item;
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetItem: WorkItem) => {
    e.preventDefault();
    if (!draggedItem || draggedItem.id === targetItem.id) return;

    const items = [...category.items];
    const draggedIndex = items.findIndex(item => item.id === draggedItem!.id);
    const targetIndex = items.findIndex(item => item.id === targetItem.id);

    items.splice(draggedIndex, 1);
    items.splice(targetIndex, 0, draggedItem);

    const updatedItems = items.map((item, index) => ({
      ...item,
      priority: index
    }));

    onReorderItems(category.id, updatedItems);
    draggedItem = null;
  };


  return (
    <div 
      draggable
      onDragStart={() => onCategoryDragStart(category)}
      onDragOver={onCategoryDragOver}
      onDrop={(e) => onCategoryDrop(e, category)}
      className="bg-gray-50 rounded-lg p-2 mb-2 cursor-move"
    >
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2 flex-1">
          <GripVertical className="text-gray-400 flex-shrink-0" size={16} />
          <h3 className="text-lg font-semibold text-gray-900">
            {category.name}
          </h3>
        </div>
        
        <div className="flex items-center gap-2">
          <AddItemForm
            onAdd={(title, description, source) => onAddItem(category.id, title, description, source)}
          />
        </div>
        
        <button
          onClick={() => onRemoveCategory(category.id)}
          className="text-gray-400 hover:text-red-500 transition-colors p-1 ml-2"
        >
          <Trash2 size={14} />
        </button>
      </div>
      
      <div className="space-y-1">
        {category.items
          .filter(item => !item.completed)
          .sort((a, b) => a.priority - b.priority)
          .map((item) => (
            <WorkItemComponent
              key={item.id}
              item={item}
              onRemove={(id) => onRemoveItem(category.id, id)}
              onUpdate={(id, title, description) => onUpdateItem(category.id, id, title, description)}
              onUpdateSource={(id, source) => onUpdateItemSource(category.id, id, source)}
              onActivityIncrement={(id) => onActivityIncrement(category.id, id)}
              onComplete={(id) => onCompleteItem(category.id, id)}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            />
          ))}
      </div>
    </div>
  );
}
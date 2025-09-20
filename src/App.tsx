import React from 'react';
import { Category as CategoryType, WorkItem } from './types';
import { Category } from './components/Category';
import { AddCategoryForm } from './components/AddCategoryForm';
import { CompletedItems } from './components/CompletedItems';
import { Fireworks } from './components/Fireworks';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Briefcase, RotateCcw } from 'lucide-react';

function App() {
  const [categories, setCategories] = useLocalStorage<CategoryType[]>('work-items-categories', []);
  const [showFireworks, setShowFireworks] = React.useState(false);
  let draggedCategory: CategoryType | null = null;

  // Normalize data to ensure all items have dailyActivity property
  const normalizedCategories = React.useMemo(() => {
    return categories.map(category => ({
      ...category,
      items: category.items.map(item => ({
        ...item,
        dailyActivity: item.dailyActivity || {}
      }))
    }));
  }, [categories]);

  const generateId = () => Math.random().toString(36).substr(2, 9);

  const addCategory = (name: string, color: string) => {
    const newCategory: CategoryType = {
      id: generateId(),
      name,
      color,
      items: []
    };
    setCategories([...categories, newCategory]);
  };

  const removeCategory = (categoryId: string) => {
    setCategories(categories.filter(cat => cat.id !== categoryId));
  };

  const updateCategory = (categoryId: string, name: string) => {
    setCategories(categories.map(category => 
      category.id === categoryId ? { ...category, name } : category
    ));
  };

  const addItem = (categoryId: string, title: string, description: string, source: 'self' | 'assigned') => {
    setCategories(categories.map(category => {
      if (category.id === categoryId) {
        const newItem: WorkItem = {
          id: generateId(),
          title,
          description,
          source,
          priority: category.items.length,
          dailyActivity: {}
        };
        return {
          ...category,
          items: [...category.items, newItem]
        };
      }
      return category;
    }));
  };

  const removeItem = (categoryId: string, itemId: string) => {
    setCategories(categories.map(category => {
      if (category.id === categoryId) {
        const filteredItems = category.items.filter(item => item.id !== itemId);
        const reorderedItems = filteredItems.map((item, index) => ({
          ...item,
          priority: index
        }));
        return {
          ...category,
          items: reorderedItems
        };
      }
      return category;
    }));
  };

  const updateItem = (categoryId: string, itemId: string, title: string, description?: string) => {
    setCategories(categories.map(category => {
      if (category.id === categoryId) {
        return {
          ...category,
          items: category.items.map(item => 
            item.id === itemId ? { ...item, title, description } : item
          )
        };
      }
      return category;
    }));
  };

  const updateItemSource = (categoryId: string, itemId: string, source: 'self' | 'assigned') => {
    setCategories(categories.map(category => {
      if (category.id === categoryId) {
        return {
          ...category,
          items: category.items.map(item => 
            item.id === itemId ? { ...item, source } : item
          )
        };
      }
      return category;
    }));
  };

  const reorderItems = (categoryId: string, items: WorkItem[]) => {
    setCategories(categories.map(category => {
      if (category.id === categoryId) {
        return {
          ...category,
          items
        };
      }
      return category;
    }));
  };

  const incrementActivity = (categoryId: string, itemId: string) => {
    const today = new Date().toISOString().split('T')[0];
    setCategories(categories.map(category => {
      if (category.id === categoryId) {
        return {
          ...category,
          items: category.items.map(item => {
            if (item.id === itemId) {
              const currentCount = (item.dailyActivity || {})[today] || 0;
              return {
                ...item,
                dailyActivity: {
                  ...(item.dailyActivity || {}),
                  [today]: currentCount + 1
                }
              };
            }
            return item;
          })
        };
      }
      return category;
    }));
  };

  const completeItem = (categoryId: string, itemId: string) => {
    setCategories(categories.map(category => {
      if (category.id === categoryId) {
        return {
          ...category,
          items: category.items.map(item => 
            item.id === itemId 
              ? { ...item, completed: true, completedAt: new Date().toISOString() }
              : item
          )
        };
      }
      return category;
    }));
    
    // Trigger fireworks
    setShowFireworks(true);
  };

  const uncompleteItem = (itemId: string) => {
    setCategories(categories.map(category => ({
      ...category,
      items: category.items.map(item => 
        item.id === itemId 
          ? { ...item, completed: false, completedAt: undefined }
          : item
      )
    })));
  };

  const clearCompletedItems = () => {
    setCategories(categories.map(category => ({
      ...category,
      items: category.items.filter(item => !item.completed)
    })));
  };
  const reorderCategories = (newCategories: CategoryType[]) => {
    setCategories(newCategories);
  };

  const handleCategoryDragStart = (category: CategoryType) => {
    draggedCategory = category;
  };

  const handleCategoryDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleCategoryDrop = (e: React.DragEvent, targetCategory: CategoryType) => {
    e.preventDefault();
    if (!draggedCategory || draggedCategory.id === targetCategory.id) return;

    const newCategories = [...categories];
    const draggedIndex = newCategories.findIndex(cat => cat.id === draggedCategory!.id);
    const targetIndex = newCategories.findIndex(cat => cat.id === targetCategory.id);

    newCategories.splice(draggedIndex, 1);
    newCategories.splice(targetIndex, 0, draggedCategory);

    reorderCategories(newCategories);
    draggedCategory = null;
  };

  const resetAllActivity = () => {
    setCategories(categories.map(category => ({
      ...category,
      items: category.items.map(item => ({
        ...item,
        dailyActivity: {}
      }))
    })));
  };

  // Get all completed items across all categories
  const completedItems = normalizedCategories.flatMap(category => 
    category.items.filter(item => item.completed)
  );

  return (
    <div className="min-h-screen bg-white">
      <Fireworks 
        show={showFireworks} 
        onComplete={() => setShowFireworks(false)} 
      />
      
      <div className="max-w-md mx-auto p-4">
        {/* Header */}
        <header className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex-1" />
            <div className="flex items-center gap-2">
              <div className="bg-blue-500 p-2 rounded-lg">
                <Briefcase className="text-white" size={20} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Work Items</h1>
            </div>
            <div className="flex-1 flex justify-end">
              <button
                onClick={resetAllActivity}
                className="text-gray-400 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-gray-100"
                title="Reset all activity counts"
              >
                <RotateCcw size={18} />
              </button>
            </div>
          </div>
        </header>

        <div className="space-y-3">
          {normalizedCategories.map((category) => (
            <Category
              key={category.id}
              category={category}
              onRemoveCategory={removeCategory}
              onUpdateCategory={updateCategory}
              onAddItem={addItem}
              onRemoveItem={removeItem}
              onUpdateItem={updateItem}
              onUpdateItemSource={updateItemSource}
              onActivityIncrement={incrementActivity}
              onReorderItems={reorderItems}
              onCompleteItem={completeItem}
              onCategoryDragStart={handleCategoryDragStart}
              onCategoryDragOver={handleCategoryDragOver}
              onCategoryDrop={handleCategoryDrop}
            />
          ))}
          
          <AddCategoryForm onAdd={addCategory} />
        </div>

        {/* Empty State */}
        {normalizedCategories.length === 0 && (
          <div className="text-center py-4">
            <div className="text-4xl mb-2">📋</div>
            <h2 className="text-lg font-semibold text-gray-900 mb-0.5">Get organized</h2>
            <p className="text-sm text-gray-600 mb-4">
              Create categories to organize your work items.
            </p>
          </div>
        )}
        
        <CompletedItems 
          completedItems={completedItems}
          onUncomplete={uncompleteItem}
          onClearCompleted={clearCompletedItems}
        />
      </div>
    </div>
  );
}

export default App;
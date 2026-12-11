import React from 'react';
import { filterTabs } from '../constants/notificationFilters';

export const NotificationTabs = ({ filter, setFilter }) => (
  <div className="flex flex-wrap gap-2 pb-2">
    {filterTabs.map((tab) => (
      <button
        key={tab.id}
        onClick={() => setFilter(tab.id)}
        className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
          filter === tab.id
            ? 'bg-primary text-white shadow-md shadow-primary/20'
            : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
        }`}
        type="button"
      >
        {tab.label}
      </button>
    ))}
  </div>
);

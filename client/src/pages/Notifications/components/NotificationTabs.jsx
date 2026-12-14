import React from 'react';
import { Tabs } from 'components/ui/Tabs';
import { filterTabs } from '../constants/notificationFilters';

const TAB_ITEMS = filterTabs.map((tab) => ({
  key: tab.id,
  label: tab.label,
}));

export const NotificationTabs = ({ filter, setFilter }) => (
  <Tabs
    className="pb-2"
    items={TAB_ITEMS}
    onChange={setFilter}
    value={filter}
  />
);

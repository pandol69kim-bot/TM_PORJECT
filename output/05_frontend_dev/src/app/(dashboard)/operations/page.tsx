'use client';

import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@headlessui/react';
import { TaskBoard } from '@/components/operations/TaskBoard';
import { InventoryTable } from '@/components/operations/InventoryTable';

const tabs = ['업무 관리', '재고 관리'];

export default function OperationsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">운영 관리</h1>

      <TabGroup>
        <TabList className="flex gap-1 border-b border-gray-200">
          {tabs.map((tab) => (
            <Tab
              key={tab}
              className={({ selected }) =>
                `px-4 py-2 text-sm font-medium focus:outline-none transition-colors ${
                  selected
                    ? 'text-blue-600 border-b-2 border-blue-600 -mb-px'
                    : 'text-gray-500 hover:text-gray-700'
                }`
              }
            >
              {tab}
            </Tab>
          ))}
        </TabList>

        <TabPanels className="pt-4">
          <TabPanel>
            <TaskBoard />
          </TabPanel>
          <TabPanel>
            <InventoryTable />
          </TabPanel>
        </TabPanels>
      </TabGroup>
    </div>
  );
}

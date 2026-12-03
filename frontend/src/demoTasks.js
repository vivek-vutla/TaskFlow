const today = new Date();

function dateAfter(days) {
  const value = new Date(today);
  value.setDate(value.getDate() + days);
  return value.toISOString().slice(0, 10);
}

export const demoTasks = [
  {
    id: 'demo-1',
    title: 'Finalize homepage wireframes',
    description: 'Review the navigation and dashboard layout before development.',
    status: 'in_progress',
    priority: 'high',
    deadline: dateAfter(1),
    category: 'Design',
  },
  {
    id: 'demo-2',
    title: 'Write onboarding checklist',
    description: 'Document the first-run experience for new workspace members.',
    status: 'pending',
    priority: 'medium',
    deadline: dateAfter(3),
    category: 'Content',
  },
  {
    id: 'demo-3',
    title: 'QA mobile breakpoints',
    description: 'Test the board, modals and sidebar on common viewport sizes.',
    status: 'pending',
    priority: 'high',
    deadline: dateAfter(2),
    category: 'Development',
  },
  {
    id: 'demo-4',
    title: 'Prepare weekly report',
    description: 'Summarize completed work and next week priorities.',
    status: 'completed',
    priority: 'low',
    deadline: dateAfter(0),
    category: 'Planning',
  },
  {
    id: 'demo-5',
    title: 'Create API error states',
    description: 'Add friendly loading and connection feedback to task actions.',
    status: 'completed',
    priority: 'medium',
    deadline: dateAfter(-1),
    category: 'Development',
  },
];


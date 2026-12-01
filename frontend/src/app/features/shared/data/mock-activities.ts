
/* Shared mock data used by Dashboard Site Activity */

export interface Activity {
  id: number;
  icon: string;
  title: string;
  project: string;
  time: string;
}

// Dashboard site activity mock data
export const MOCK_ACTIVITIES: Activity[] = [

  {
    id: 1,
    icon: '/assets/dashboard/plant.svg',
    title: 'Project files uploaded',
    project: 'Villa 01',
    time: '2 hours ago',
  },

  {
    id: 2,
    icon: '/assets/dashboard/item.svg',
    title: 'Quantity takeoff completed',
    project: 'Nile Tower',
    time: 'Yesterday',
  },

  {
    id: 3,
    icon: '/assets/dashboard/flash.svg',
    title: 'Project details updated',
    project: 'Green Valley',
    time: '2 days ago',
  },

];

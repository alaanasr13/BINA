
// Shared mock data used by Projects and Dashboard

// Project data structure
export interface Project {
  id: number;
  name: string;
  projectType: string;
  city: string;
  fullAddress: string;
  client: string;
  status: string;
  stage: string;
  trackedBy: string;
  estimatedCost: number;
  totalQuantity: number;
  waste: string;
  updatedAt: string;
  image: string;
  avatar: string;
}

// Shared projects mock data
export const MOCK_PROJECTS: Project[] = [

  {
    id: 1,
    name: 'Villa 01',
    projectType: 'Residential Villa',
    city: 'New Cairo',
    fullAddress: 'New Cairo, Cairo, Egypt Residential Building.',
    client: 'Ahmed Hassan',
    status: 'In progress',
    stage: 'Take off',
    trackedBy: 'Ahmed Hassan',
    estimatedCost: 482759,
    totalQuantity: 1250,
    waste: '5.2%',
    updatedAt: '2 hours ago',
    image: '/assets/projects/project-cover.png',
    avatar: '/assets/projects/tracker-avatar.png',
  },

  {
    id: 2,
    name: 'Green Valley',
    projectType: 'Residential Building',
    city: 'Alexandria',
    fullAddress: 'Smouha, Alexandria, Egypt',
    client: 'Sara Ahmed',
    status: 'Draft',
    stage: 'Upload',
    trackedBy: 'Sara Ahmed',
    estimatedCost: 0,
    totalQuantity: 0,
    waste: '---',
    updatedAt: 'Yesterday',
    image: '/assets/projects/project-cover.png',
    avatar: '/assets/projects/tracker-avatar.png',
  },

  {
    id: 3,
    name: 'Nile Tower',
    projectType: 'Commercial Building',
    city: 'Mansoura',
    fullAddress: 'El Gomhoria Street, Mansoura, Egypt',
    client: 'Mohamed Ali',
    status: 'Completed',
    stage: 'Report',
    trackedBy: 'Mohamed Ali',
    estimatedCost: 920000,
    totalQuantity: 3400,
    waste: '3.8%',
    updatedAt: '3 days ago',
    image: '/assets/projects/project-cover.png',
    avatar: '/assets/projects/tracker-avatar.png',
  },

  {
    id: 4,
    name: 'Palm Residence',
    projectType: 'Residential Villa',
    city: 'Giza',
    fullAddress: 'Sheikh Zayed, Giza, Egypt',
    client: 'Omar Adel',
    status: 'Archived',
    stage: 'Report',
    trackedBy: 'Omar Adel',
    estimatedCost: 350000,
    totalQuantity: 2100,
    waste: '4.5%',
    updatedAt: '1 week ago',
    image: '/assets/projects/project-cover.png',
    avatar: '/assets/projects/tracker-avatar.png',
  },

];

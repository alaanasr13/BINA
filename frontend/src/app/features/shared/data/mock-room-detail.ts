export interface RoomDetail {
  name: string;
  imageSrc: string;
  width: string;
  length: string;
  confidence: number;
  area: string;
}

export const MOCK_ROOM_DETAIL: RoomDetail = {
  name: 'Bedroom 2',
  imageSrc: '/assets/review-validation/bedroom-2.png',
  width: '4.00m',
  length: '4.50m',
  confidence: 95,
  area: '18.00m²',
};
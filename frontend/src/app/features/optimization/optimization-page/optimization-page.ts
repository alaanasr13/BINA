import { Component, signal } from '@angular/core';
import { WhatIfData, WhatIfView } from '../what-if-view/what-if-view';
import { TileWasteView} from '../tile-waste-view/tile-waste-view';

type Tab = 'floor' | 'wall' | 'paint' | 'tile' | 'other';

@Component({
  selector: 'app-optimization-page',
  standalone: true,
  imports: [WhatIfView , TileWasteView],
  templateUrl: './optimization-page.html',
  styleUrl: './optimization-page.scss',
})
export class OptimizationPage {
  activeTab = signal<Tab>('floor');

  floorData: WhatIfData = {
    options: [
      { badge: 'Current', name: 'Porcelain 60×60', color: '#E1E3E5', quantity: 111, unit: 'm²', cost: 59681, waste: 3.8, carbon: 1.82 },
      { badge: 'Best value', highlight: true, name: 'Ceramic 60×60', color: '#D8C6AD', quantity: 109, unit: 'm²', cost: 39355, waste: 3.5, carbon: 1.37 },
      { name: 'Marble 60×60', color: '#C8BDB4', quantity: 132, unit: 'm²', cost: 132480, waste: 4.2, carbon: 1.64 },
    ],
    recommendation: 'Ceramic reduces cost and carbon emissions compared with the current porcelain specification.',
  };

  wallData: WhatIfData = {
    options: [
      { badge: 'Current', name: 'Concrete block (20 cm)', color: '#A6ACB1', quantity: 1250, unit: 'm²', cost: 87500, waste: 5.2, carbon: 12.8 },
      { badge: 'Best value', highlight: true, name: 'Hollow block (20 cm)', color: '#B8A994', quantity: 1140, unit: 'm²', cost: 78400, waste: 4.2, carbon: 10.0 },
      { name: 'AAC block (20 cm)', color: '#E5E7E7', quantity: 1220, unit: 'm²', cost: 91700, waste: 3.6, carbon: 8.9 },
    ],
    recommendation: 'Hollow block reduces cost and carbon; AAC offers lower emissions at a higher cost.',
  };

    paintData: WhatIfData = {
    options: [
      { badge: 'Current', name: 'Acrylic Paint (Standard)', color: '#EFE4D7', quantity: 8400, unit: 'L', cost: 25200, waste: 2, carbon: 3.2 },
      { name: 'Low VOC Paint', color: '#DCE8E3', quantity: 8200, unit: 'L', cost: 27860, waste: 1.8, carbon: 2.6 },
      { badge: 'Eco-Friendly Choice', highlight: true, name: 'Eco Paint (Recycled)', color: '#CEDCCB', quantity: 8350, unit: 'L', cost: 31400, waste: 1.9, carbon: 2.1 },
    ],
    recommendation: 'Low VOC paint lowers carbon emissions and waste with a modest increase in cost.',
  };
  
}
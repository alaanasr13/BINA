import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WhatIfView } from './what-if-view';

describe('WhatIfView', () => {
  let component: WhatIfView;
  let fixture: ComponentFixture<WhatIfView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WhatIfView],
    }).compileComponents();

    fixture = TestBed.createComponent(WhatIfView);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

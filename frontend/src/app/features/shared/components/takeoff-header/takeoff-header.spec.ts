import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffHeader } from './takeoff-header';

describe('TakeoffHeader', () => {
  let component: TakeoffHeader;
  let fixture: ComponentFixture<TakeoffHeader>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TakeoffHeader],
    }).compileComponents();

    fixture = TestBed.createComponent(TakeoffHeader);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

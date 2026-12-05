import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffPage } from './takeoff-page';


describe('TakeoffPage', () => {
  let component: TakeoffPage;
  let fixture: ComponentFixture<TakeoffPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TakeoffPage],
    }).compileComponents();

    fixture = TestBed.createComponent(TakeoffPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

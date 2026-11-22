import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VerfiedSuccess } from './verfied-success';

describe('VerfiedSuccess', () => {
  let component: VerfiedSuccess;
  let fixture: ComponentFixture<VerfiedSuccess>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VerfiedSuccess],
    }).compileComponents();

    fixture = TestBed.createComponent(VerfiedSuccess);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChoosePath } from './choose-path';

describe('ChoosePath', () => {
  let component: ChoosePath;
  let fixture: ComponentFixture<ChoosePath>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChoosePath],
    }).compileComponents();

    fixture = TestBed.createComponent(ChoosePath);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

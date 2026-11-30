import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrganizationPlans } from './organization-plans';

describe('OrganizationPlans', () => {
  let component: OrganizationPlans;
  let fixture: ComponentFixture<OrganizationPlans>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrganizationPlans],
    }).compileComponents();

    fixture = TestBed.createComponent(OrganizationPlans);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

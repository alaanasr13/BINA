import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EnterpriseContact } from './enterprise-contact';

describe('EnterpriseContact', () => {
  let component: EnterpriseContact;
  let fixture: ComponentFixture<EnterpriseContact>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnterpriseContact],
    }).compileComponents();

    fixture = TestBed.createComponent(EnterpriseContact);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

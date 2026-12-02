import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JoinInvitation } from './join-invitation';

describe('JoinInvitation', () => {
  let component: JoinInvitation;
  let fixture: ComponentFixture<JoinInvitation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JoinInvitation],
    }).compileComponents();

    fixture = TestBed.createComponent(JoinInvitation);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

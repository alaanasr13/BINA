import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InviteTeam } from './invite-team';

describe('InviteTeam', () => {
  let component: InviteTeam;
  let fixture: ComponentFixture<InviteTeam>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InviteTeam],
    }).compileComponents();

    fixture = TestBed.createComponent(InviteTeam);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JoinCreatePassword } from './join-create-password';

describe('JoinCreatePassword', () => {
  let component: JoinCreatePassword;
  let fixture: ComponentFixture<JoinCreatePassword>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JoinCreatePassword],
    }).compileComponents();

    fixture = TestBed.createComponent(JoinCreatePassword);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

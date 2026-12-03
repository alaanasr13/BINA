import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RecoveryVerification } from './recovery-verification';

describe('RecoveryVerification', () => {
  let component: RecoveryVerification;
  let fixture: ComponentFixture<RecoveryVerification>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecoveryVerification],
    }).compileComponents();

    fixture = TestBed.createComponent(RecoveryVerification);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

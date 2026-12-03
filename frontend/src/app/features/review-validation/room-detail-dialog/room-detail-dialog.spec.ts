import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RoomDetailDialog } from './room-detail-dialog';

describe('RoomDetailDialog', () => {
  let component: RoomDetailDialog;
  let fixture: ComponentFixture<RoomDetailDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoomDetailDialog],
    }).compileComponents();

    fixture = TestBed.createComponent(RoomDetailDialog);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

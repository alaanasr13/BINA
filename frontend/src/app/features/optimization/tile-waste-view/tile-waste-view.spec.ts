import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TileWasteView } from './tile-waste-view';

describe('TileWasteView', () => {
  let component: TileWasteView;
  let fixture: ComponentFixture<TileWasteView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TileWasteView],
    }).compileComponents();

    fixture = TestBed.createComponent(TileWasteView);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

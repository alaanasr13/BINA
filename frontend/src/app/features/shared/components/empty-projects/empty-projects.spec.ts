import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmptyProjects } from './empty-projects';

describe('EmptyProjects', () => {
  let component: EmptyProjects;
  let fixture: ComponentFixture<EmptyProjects>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmptyProjects],
    }).compileComponents();

    fixture = TestBed.createComponent(EmptyProjects);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

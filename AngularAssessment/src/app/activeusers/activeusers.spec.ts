import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Activeusers } from './activeusers';

describe('Activeusers', () => {
  let component: Activeusers;
  let fixture: ComponentFixture<Activeusers>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Activeusers],
    }).compileComponents();

    fixture = TestBed.createComponent(Activeusers);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

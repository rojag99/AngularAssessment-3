import { TestBed } from '@angular/core/testing';
import { Activeusersservice } from './activeusersservice';

describe('Activeusersservice', () => {
  let service: Activeusersservice;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Activeusersservice);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

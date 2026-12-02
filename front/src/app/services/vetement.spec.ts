import { TestBed } from '@angular/core/testing';
import { Vetement } from './vetement';

describe('Vetement', () => {
  let service: Vetement;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Vetement);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

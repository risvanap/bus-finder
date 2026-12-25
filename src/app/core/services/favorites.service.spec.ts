import { TestBed } from '@angular/core/testing';
import { FavoritesService } from './favorites.service';

describe('FavoritesService', () => {
  let service: FavoritesService;

  beforeEach(() => {
    localStorage.removeItem('bus_finder_favorites');
    TestBed.configureTestingModule({});
    service = TestBed.inject(FavoritesService);
  });

  it('toggles favorite routes and persists state', () => {
    expect(service.isFavoriteRoute('towards_wandoor')).toBeFalse();
    service.toggleRoute('towards_wandoor');
    expect(service.isFavoriteRoute('towards_wandoor')).toBeTrue();
    expect(service.hasAnyFavorite()).toBeTrue();

    service.toggleRoute('towards_wandoor');
    expect(service.isFavoriteRoute('towards_wandoor')).toBeFalse();
  });

  it('normalizes and toggles favorite bus names', () => {
    service.toggleBus(' bismillah ');
    expect(service.isFavoriteBus('BISMILLAH')).toBeTrue();
    expect(service.favoriteBuses()).toEqual(['BISMILLAH']);

    service.toggleBus('BISMILLAH');
    expect(service.isFavoriteBus('bismillah')).toBeFalse();
  });
});

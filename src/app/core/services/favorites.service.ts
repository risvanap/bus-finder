import { Injectable, computed, effect, signal } from '@angular/core';
import { RouteDirectionId } from '../models/timetable.models';

export interface SavedFavorites {
  routes: RouteDirectionId[];
  buses: string[];
}

const STORAGE_KEY = 'bus_finder_favorites';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly state = signal<SavedFavorites>(this.load());

  readonly favoriteRoutes = computed(() => this.state().routes);
  readonly favoriteBuses = computed(() => this.state().buses);
  readonly hasAnyFavorite = computed(
    () => this.state().routes.length > 0 || this.state().buses.length > 0
  );

  constructor() {
    effect(() => {
      const current = this.state();
      if (typeof localStorage !== 'undefined') {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
        } catch {
          // Ignore storage quota or privacy errors
        }
      }
    });
  }

  isFavoriteRoute(directionId: RouteDirectionId): boolean {
    return this.state().routes.includes(directionId);
  }

  toggleRoute(directionId: RouteDirectionId): void {
    this.state.update((current) => {
      const exists = current.routes.includes(directionId);
      return {
        ...current,
        routes: exists
          ? current.routes.filter((id) => id !== directionId)
          : [...current.routes, directionId],
      };
    });
  }

  isFavoriteBus(busName: string | null | undefined): boolean {
    const key = this.normalizeBusKey(busName);
    return key ? this.state().buses.includes(key) : false;
  }

  toggleBus(busName: string | null | undefined): void {
    const key = this.normalizeBusKey(busName);
    if (!key) return;
    this.state.update((current) => {
      const exists = current.buses.includes(key);
      return {
        ...current,
        buses: exists
          ? current.buses.filter((name) => name !== key)
          : [...current.buses, key],
      };
    });
  }

  normalizeBusKey(busName: string | null | undefined): string {
    return (busName ?? '').trim().toUpperCase();
  }

  private load(): SavedFavorites {
    if (typeof localStorage === 'undefined') {
      return { routes: [], buses: [] };
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { routes: [], buses: [] };
      const parsed = JSON.parse(raw) as Partial<SavedFavorites>;
      return {
        routes: Array.isArray(parsed.routes) ? parsed.routes : [],
        buses: Array.isArray(parsed.buses) ? parsed.buses : [],
      };
    } catch {
      return { routes: [], buses: [] };
    }
  }
}

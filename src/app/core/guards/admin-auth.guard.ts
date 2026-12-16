import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SupabaseService } from '../services/supabase.service';

export const adminAuthGuard: CanActivateFn = async () => {
  const supabase = inject(SupabaseService);
  const router = inject(Router);

  await supabase.waitForAuthReady();

  if (supabase.isActiveAdmin()) {
    return true;
  }

  return router.createUrlTree(['/admin/login']);
};

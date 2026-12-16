import { Component, computed, inject, input } from '@angular/core';
import { ViewModeService } from '../../core/services/view-mode.service';

/**
 * Full 3/4-view bus photograph card displaying the specific bus name in a single
 * crisp line directly on the upper front windshield glass, sized for Mobile or PC view.
 */
@Component({
  selector: 'app-bus-photo-badge',
  standalone: true,
  template: `
    <div
      class="relative shrink-0 overflow-hidden bg-gradient-to-b from-[#F4F8F8] to-[#E6EFF0] ring-2 shadow-xs"
      [class]="containerClasses() + ' ' + ringClass()"
    >
      <img
        src="assets/images/bus-card.jpg"
        [alt]="busName()"
        class="h-full w-full object-cover object-center"
        loading="lazy"
      />

      <!-- Single-line front windshield glass lettering blending naturally with dark glass -->
      <div
        class="pointer-events-none absolute -rotate-[2.5deg] flex items-center justify-center overflow-hidden rounded-[2px] bg-[#102426]/68"
        [class]="windshieldBoardClasses()"
      >
        <span
          class="inline-block whitespace-nowrap text-center font-extrabold uppercase leading-none tracking-tight text-white drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.95)]"
          [class]="nameTextClasses()"
        >
          {{ busName() }}
        </span>
      </div>
    </div>
  `,
})
export class BusPhotoBadgeComponent {
  private readonly viewMode = inject(ViewModeService);

  readonly busName = input.required<string>();
  readonly ringClass = input<string>('ring-[#0F766E]/45');
  readonly size = input<'md' | 'lg'>('md');

  protected readonly containerClasses = computed(() => {
    const mobile = this.viewMode.isMobileView();
    if (this.size() === 'lg') {
      return mobile
        ? 'h-[126px] w-[252px] rounded-[15px]'
        : 'h-[148px] w-[296px] rounded-[16px]';
    }
    return mobile
      ? 'h-[82px] w-[164px] rounded-[12px]'
      : 'h-[100px] w-[200px] rounded-[13px]';
  });

  protected readonly windshieldBoardClasses = computed(() => {
    const mobile = this.viewMode.isMobileView();
    if (this.size() === 'lg' && !mobile) {
      return 'left-[11%] w-[28.5%] top-[12.5%] h-[11.5%] px-1';
    }
    if (this.size() === 'lg' && mobile) {
      return 'left-[11%] w-[28.5%] top-[12%] h-[12%] px-0.5';
    }
    return 'left-[11%] w-[29%] top-[12%] h-[12%] px-0.5';
  });

  protected readonly nameTextClasses = computed(() => {
    const len = this.busName().trim().length;
    const mobile = this.viewMode.isMobileView();

    if (this.size() === 'lg') {
      if (mobile) {
        if (len <= 6) return 'text-[11px]';
        if (len <= 9) return 'text-[9px]';
        if (len <= 11) return 'text-[8px]';
        return 'text-[7px] scale-x-[0.86]';
      }
      if (len <= 6) return 'text-[13px]';
      if (len <= 9) return 'text-[10.5px]';
      if (len <= 11) return 'text-[9.5px]';
      return 'text-[8px] scale-x-[0.86]';
    }

    if (mobile) {
      if (len <= 6) return 'text-[7.5px]';
      if (len <= 9) return 'text-[6px]';
      if (len <= 11) return 'text-[5.2px]';
      return 'text-[4.6px] scale-x-[0.83]';
    }

    if (len <= 6) return 'text-[8.5px]';
    if (len <= 9) return 'text-[7px]';
    if (len <= 11) return 'text-[6.2px]';
    return 'text-[5.5px] scale-x-[0.85]';
  });
}

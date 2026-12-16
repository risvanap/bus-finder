import { Component } from '@angular/core';

@Component({
  selector: 'app-transit-diagram',
  standalone: true,
  template: `
    <div class="flex flex-col items-start">
      <div class="relative h-[350px] w-full max-w-[574px] overflow-hidden rounded-[16px]">
        <img
          alt=""
          src="assets/figma/transit/0df3a066bc5fe73f.svg"
          class="absolute inset-[0.14%_0.09%] block h-full w-full max-w-none"
        />
        <img
          alt=""
          src="assets/figma/transit/dc5bbfc0ff51bb9b.svg"
          class="absolute inset-[0.29%_0.17%] block h-full w-full max-w-none"
        />
        <img
          alt=""
          src="assets/figma/transit/12910dee472f8a24.svg"
          class="absolute inset-[17.14%_0_16.29%_0] block max-w-none"
        />
        <img
          alt=""
          src="assets/figma/transit/7236cffff1e903cf.svg"
          class="absolute inset-[26.57%_14.29%_30.86%_13.24%] block max-w-none"
        />
        <img
          alt=""
          src="assets/figma/transit/7024ac0b4aea1c7d.svg"
          class="absolute inset-[48%_14.29%_25.14%_48.43%] block max-w-none"
        />
        <img
          alt=""
          src="assets/figma/transit/cbbc43947d24b66b.svg"
          class="absolute inset-[24.29%_12.89%_28.57%_11.85%] block max-w-none"
        />
        <img
          alt=""
          src="assets/figma/transit/7f393f74f92c4e9d.svg"
          class="absolute inset-[72.57%_12.89%_22.86%_84.32%] block max-w-none"
        />
        <img
          alt=""
          src="assets/figma/transit/bb2bec98216d47ac.svg"
          class="absolute inset-[37.71%_45.3%_41.71%_42.16%] block max-w-none"
        />
        <img
          alt=""
          src="assets/figma/transit/c1a695e0a73dba57.svg"
          class="absolute inset-[43.86%_49.48%_48.43%_46.34%] block max-w-none"
        />
        <img
          alt=""
          src="assets/figma/transit/550ae547f54be32f.svg"
          class="absolute inset-[8.57%_6.1%_8.57%_6.27%] block max-w-none"
        />
      </div>
      <div class="px-px py-2">
        <p class="text-[10px] font-bold tracking-wider text-[#AFCBFF]">
          BUS FINDER &nbsp;/&nbsp; LOCAL TIMETABLES
        </p>
      </div>
    </div>
  `,
})
export class TransitDiagramComponent {}

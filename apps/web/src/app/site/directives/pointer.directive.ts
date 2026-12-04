import { isPlatformBrowser } from "@angular/common";
import {
  Directive,
  ElementRef,
  NgZone,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  inject,
} from "@angular/core";

/**
 * PointerDirective: writes the pointer position over the host as CSS custom
 * properties --px / --py (-1..1, 0 = centre), so CSS can tilt or shift
 * elements. Browser only, outside the Angular zone, one write per frame.
 * Disabled for reduced motion and coarse (touch) pointers: CSS falls back to 0.
 *
 * Uso: <div appPointer class="tilt">…</div>
 */
@Directive({
  selector: "[appPointer]",
  standalone: true,
})
export class PointerDirective implements OnInit, OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private readonly platformId = inject(PLATFORM_ID);
  private frame = 0;
  private cleanup: (() => void) | null = null;

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)");
    if (media.matches) return;

    const host = this.el.nativeElement;
    const set = (x: number, y: number) => {
      cancelAnimationFrame(this.frame);
      this.frame = requestAnimationFrame(() => {
        host.style.setProperty("--px", x.toFixed(3));
        host.style.setProperty("--py", y.toFixed(3));
      });
    };
    const move = (event: PointerEvent) => {
      const r = host.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const clamp = (v: number) => Math.max(-1, Math.min(1, v));
      set(clamp(((event.clientX - r.left) / r.width) * 2 - 1), clamp(((event.clientY - r.top) / r.height) * 2 - 1));
    };
    const leave = () => set(0, 0);

    this.zone.runOutsideAngular(() => {
      host.addEventListener("pointermove", move, { passive: true });
      host.addEventListener("pointerleave", leave, { passive: true });
    });
    this.cleanup = () => {
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }

  ngOnDestroy(): void {
    if (!this.cleanup) return; // never armed (SSR, reduced motion, touch): no rAF exists
    cancelAnimationFrame(this.frame);
    this.cleanup();
  }
}

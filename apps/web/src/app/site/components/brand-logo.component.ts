import { Component, Input } from "@angular/core";

/**
 * TecnoRia logo, drawn in code so it shares the site type.
 * Mark: a "T" split into the ink rule of a notebook (bar) and a copper caret
 * (stem) set one line below it — the section rule and the cursor that writes.
 * The brand files in /assets/brand stay for JSON-LD and social cards.
 */
@Component({
  selector: "app-brand-logo",
  standalone: true,
  host: {
    class: "brand",
    "[class.brand--light]": "tone === 'light'",
  },
  template: `
    <svg class="brand__mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect class="brand__bar" x="3" y="5" width="26" height="5" rx="1" />
      <rect class="brand__stem" x="13.5" y="13" width="5" height="15" rx="1" />
    </svg>
    <span class="brand__word">TecnoRia</span>
  `,
})
export class BrandLogoComponent {
  @Input() tone: "dark" | "light" = "dark";
}

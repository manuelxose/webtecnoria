import { CommonModule } from "@angular/common";
import { Component, ElementRef, Input, afterNextRender, inject } from "@angular/core";

export type AgentSceneKind = "agent" | "chat" | "build" | "pipeline";

/**
 * Coded, illustrative product scenes that replace stock imagery.
 * Pattern ported from Talkaris mk-scene: animations stay paused (`is-armed`)
 * until the scene scrolls into view (`is-live`), and play once.
 * Without JS (SSR, no IO) the scene simply plays on load.
 */
@Component({
  selector: "app-agent-scene",
  standalone: true,
  imports: [CommonModule],
  host: {
    class: "tr-scene",
    "[class.tr-scene--dark]": "tone === 'dark'",
    role: "img",
    "[attr.aria-label]": "label",
  },
  template: `
    @switch (kind) {
      @case ("agent") {
        <div class="tr-window">
          <div class="tr-window__bar">
            <span></span><span></span><span></span>
            <em>agente · atención comercial</em>
          </div>
          <div class="tr-agent">
            <svg class="tr-agent__graph" viewBox="0 0 320 180" aria-hidden="true">
              <path class="tr-flow" d="M60 90 C 110 90, 110 40, 160 40" />
              <path class="tr-flow" d="M60 90 C 110 90, 110 140, 160 140" />
              <path class="tr-flow tr-flow--b" d="M160 40 C 210 40, 210 90, 260 90" />
              <path class="tr-flow tr-flow--b" d="M160 140 C 210 140, 210 90, 260 90" />
              <g class="tr-node tr-node--1"><circle cx="60" cy="90" r="18" /><text x="60" y="94">web</text></g>
              <g class="tr-node tr-node--2"><circle cx="160" cy="40" r="18" /><text x="160" y="44">CRM</text></g>
              <g class="tr-node tr-node--3"><circle cx="160" cy="140" r="18" /><text x="160" y="144">docs</text></g>
              <g class="tr-node tr-node--4 tr-node--accent"><circle cx="260" cy="90" r="22" /><text x="260" y="94">IA</text></g>
            </svg>
            <div class="tr-chat">
              <p class="tr-msg tr-msg--in">¿Podéis integrar el chat con nuestro CRM?</p>
              <p class="tr-typing" aria-hidden="true"><i></i><i></i><i></i></p>
              <p class="tr-msg tr-msg--out">Sí. Leo la ficha del cliente, respondo y dejo la conversación registrada</p>
              <p class="tr-status"><span class="tr-dot"></span>Lead creado en CRM · 1,2 s</p>
            </div>
          </div>
        </div>
      }
      @case ("chat") {
        <div class="tr-window">
          <div class="tr-window__bar"><span></span><span></span><span></span><em>{{ caption || "chat en vivo" }}</em></div>
          <div class="tr-chat tr-chat--solo">
            <p class="tr-msg tr-msg--out">¿En qué puedo ayudarte?</p>
            <p class="tr-msg tr-msg--in">Quiero saber plazos de un proyecto a medida</p>
            <p class="tr-typing" aria-hidden="true"><i></i><i></i><i></i></p>
            <p class="tr-msg tr-msg--out">Te propongo una llamada de diagnóstico y te envío una estimación por fases</p>
          </div>
        </div>
      }
      @case ("build") {
        <div class="tr-window">
          <div class="tr-window__bar"><span></span><span></span><span></span><em>{{ caption || "tuempresa.com" }}</em></div>
          <div class="tr-build">
            <div class="tr-build__nav"><i></i><i></i><i></i><b></b></div>
            <div class="tr-build__hero">
              <i class="tr-build__line tr-build__line--lg"></i>
              <i class="tr-build__line tr-build__line--md"></i>
              <i class="tr-build__btn"></i>
            </div>
            <div class="tr-build__grid"><i></i><i></i><i></i></div>
            <span class="tr-build__cursor" aria-hidden="true"></span>
          </div>
        </div>
      }
      @case ("pipeline") {
        <div class="tr-window">
          <div class="tr-window__bar"><span></span><span></span><span></span><em>{{ caption || "automatización" }}</em></div>
          <ol class="tr-pipe">
            @for (step of steps; track step; let i = $index) {
              <li [style.--i]="i"><span class="tr-pipe__dot"></span>{{ step }}<span class="tr-pipe__ok">hecho</span></li>
            }
          </ol>
        </div>
      }
    }
  `,
})
export class AgentSceneComponent {
  @Input() kind: AgentSceneKind = "agent";
  @Input() tone: "light" | "dark" = "light";
  @Input() caption = "";
  @Input() label = "Ilustración animada de un agente de IA conectado a web, CRM y documentación";
  @Input() steps: string[] = ["Pedido recibido", "Datos validados", "Factura generada", "Cliente notificado"];

  constructor() {
    const host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
    afterNextRender(() => {
      if (typeof IntersectionObserver === "undefined") return;
      host.classList.add("is-armed");
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            host.classList.add("is-live");
            io.disconnect();
          }
        },
        { threshold: 0.25 }
      );
      io.observe(host);
    });
  }
}

import { CommonModule, DatePipe, DecimalPipe, isPlatformBrowser } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { Component, Inject, OnInit, PLATFORM_ID, signal } from "@angular/core";
import { firstValueFrom } from "rxjs";
import { API_BASE_URL } from "src/app/infrastructure/http/api-base-url.token";

/** Resumen de solo lectura que publica la plataforma (GET /api/v1/integrations/streaming/overview). */
interface StreamingOverview {
  asOf: string;
  catalogue: { total: number; published: number; review: number; draft: number; withdrawn: number };
  playableChannels: number;
  countries: number;
  guiatv: { linkedChannels: number; playableChannels: number };
  verification: {
    checked: number;
    publishedSources: number;
    healthy: number;
    degraded: number;
    failing: number;
    unverifiable: number;
    unknown: number;
    latestFailing: { channel: string | null; provider: string | null; host: string | null; since: string | null }[];
  };
  epg: { sources: number; mappedChannels: number; missingChannels: number; staleChannels: number; failedRuns24h: number };
  duplicates: { groups: number; safe: number };
  jobs: { name: string; lastStatus: string; lastStartedAt: string; lastDurationMs: number | null; lastError: string | null }[];
  errors24h: { total: number; top: { component: string; code: string; count: number; at: string }[] };
}

@Component({
  selector: "app-streaming-page",
  standalone: true,
  imports: [CommonModule, DatePipe, DecimalPipe],
  template: `
    <div class="a-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Streaming</h1>
          <p class="page-subtitle">Plataforma de canales en directo que alimenta GuíaTV</p>
        </div>
        <button class="a-btn" type="button" [disabled]="loading()" (click)="load()">
          @if (loading()) { <span class="a-spinner" style="width:13px;height:13px"></span> }
          Actualizar
        </button>
      </div>

      @if (error(); as message) {
        <div class="a-card" role="alert" style="margin-bottom:1.5rem;border-color:#fca5a5;background:#fff1f2;color:#991b1b">
          No se pudo leer la plataforma: {{ message }}
        </div>
      }

      @if (data(); as d) {
        <div class="a-card" style="margin-bottom:1.5rem" [style.background]="d.errors24h.total ? '#fffbeb' : '#f0fdf4'">
          <div style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap">
            <span class="a-badge" [style.background]="d.errors24h.total ? '#f59e0b' : '#22c55e'" style="color:#fff">
              {{ d.errors24h.total ? d.errors24h.total + ' tipos de error en 24 h' : 'Sin errores en 24 h' }}
            </span>
            <span style="color:var(--a-text-muted);margin-left:auto;font-size:.875rem">Datos de {{ d.asOf | date: 'short' }}</span>
          </div>
        </div>

        <div class="a-grid-4" style="margin-bottom:2rem">
          <div class="kpi-card"><div class="kpi-card-label">Canales publicados</div><div class="kpi-card-value">{{ d.catalogue.published | number }}</div></div>
          <div class="kpi-card"><div class="kpi-card-label">Reproducibles</div><div class="kpi-card-value">{{ d.playableChannels | number }}</div></div>
          <div class="kpi-card"><div class="kpi-card-label">En directo en GuíaTV</div><div class="kpi-card-value">{{ d.guiatv.playableChannels }} / {{ d.guiatv.linkedChannels }}</div></div>
          <div class="kpi-card"><div class="kpi-card-label">Duplicados por revisar</div><div class="kpi-card-value">{{ d.duplicates.groups | number }}</div></div>
        </div>

        <div class="a-card" style="margin-bottom:2rem">
          <div class="a-card-header"><h2 class="a-card-title">Salud de las fuentes</h2></div>
          <p style="margin:0 0 1rem;color:var(--a-text-muted);font-size:.875rem">
            Comprobadas {{ d.verification.checked | number }} de {{ d.verification.publishedSources | number }}.
            Solo un 404/410 del manifiesto cuenta como caída: el servidor está fuera de España y muchas señales lo rechazan aunque funcionen para el público.
          </p>
          <div class="a-grid-4" style="margin-bottom:1rem">
            <div class="kpi-card"><div class="kpi-card-label">Sanas</div><div class="kpi-card-value" style="color:#16a34a">{{ d.verification.healthy | number }}</div></div>
            <div class="kpi-card"><div class="kpi-card-label">Caídas (ocultas)</div><div class="kpi-card-value" style="color:#dc2626">{{ d.verification.failing | number }}</div></div>
            <div class="kpi-card"><div class="kpi-card-label">No verificables</div><div class="kpi-card-value">{{ d.verification.unverifiable | number }}</div></div>
            <div class="kpi-card"><div class="kpi-card-label">Degradadas / sin dato</div><div class="kpi-card-value">{{ d.verification.degraded + d.verification.unknown | number }}</div></div>
          </div>
          @if (d.verification.latestFailing.length) {
            <div style="overflow-x:auto">
              <table class="a-table">
                <caption style="text-align:left;font-weight:600;padding:.5rem 0">Últimas fuentes caídas</caption>
                <thead><tr><th scope="col">Canal</th><th scope="col">Origen</th><th scope="col">Servidor</th><th scope="col">Desde</th></tr></thead>
                <tbody>
                  @for (row of d.verification.latestFailing; track $index) {
                    <tr>
                      <td><strong>{{ row.channel ?? '—' }}</strong></td>
                      <td>{{ row.provider ?? '—' }}</td>
                      <td style="color:var(--a-text-muted)">{{ row.host ?? '—' }}</td>
                      <td style="color:var(--a-text-muted)">{{ row.since ? (row.since | date: 'short') : '—' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>

        <div class="a-grid-2" style="margin-bottom:2rem;gap:1.5rem">
          <div class="a-card">
            <div class="a-card-header"><h2 class="a-card-title">Guía de programación</h2></div>
            <ul style="margin:0;padding-left:1.1rem;line-height:1.9">
              <li>{{ d.epg.mappedChannels | number }} canales con guía · {{ d.epg.sources }} fuentes</li>
              <li>{{ d.epg.missingChannels | number }} sin guía · {{ d.epg.staleChannels | number }} desactualizados</li>
              <li>{{ d.epg.failedRuns24h }} ingestas fallidas en 24 h</li>
            </ul>
          </div>
          <div class="a-card">
            <div class="a-card-header"><h2 class="a-card-title">Catálogo</h2></div>
            <ul style="margin:0;padding-left:1.1rem;line-height:1.9">
              <li>{{ d.catalogue.total | number }} canales en {{ d.countries }} países</li>
              <li>{{ d.catalogue.review | number }} en revisión · {{ d.catalogue.draft | number }} borradores · {{ d.catalogue.withdrawn | number }} retirados</li>
              <li>{{ d.duplicates.safe }} duplicados se unifican solos en el próximo despliegue</li>
            </ul>
          </div>
        </div>

        <div class="a-card">
          <div class="a-card-header"><h2 class="a-card-title">Procesos automáticos</h2></div>
          <div style="overflow-x:auto">
            <table class="a-table">
              <thead><tr><th scope="col">Proceso</th><th scope="col">Estado</th><th scope="col">Última ejecución</th><th scope="col">Duración</th></tr></thead>
              <tbody>
                @for (job of d.jobs; track job.name) {
                  <tr>
                    <td><strong>{{ job.name }}</strong>@if (job.lastError) {<div style="color:#991b1b;font-size:.8rem">{{ job.lastError }}</div>}</td>
                    <td><span class="a-badge" style="color:#fff" [style.background]="job.lastStatus === 'ok' ? '#22c55e' : '#ef4444'">{{ job.lastStatus === 'ok' ? 'Correcto' : 'Fallido' }}</span></td>
                    <td style="color:var(--a-text-muted)">{{ job.lastStartedAt | date: 'short' }}</td>
                    <td style="color:var(--a-text-muted)">{{ job.lastDurationMs === null ? '—' : (job.lastDurationMs / 1000 | number: '1.0-0') + ' s' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      } @else if (loading()) {
        <div style="display:flex;justify-content:center;padding:3rem"><span class="a-spinner"></span></div>
      }
    </div>
  `,
})
export class StreamingPageComponent implements OnInit {
  readonly data = signal<StreamingOverview | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  private readonly baseUrl: string;
  private readonly isBrowser: boolean;

  constructor(
    private readonly http: HttpClient,
    @Inject(API_BASE_URL) baseUrl: string,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (this.isBrowser) void this.load();
  }

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const response = await firstValueFrom(
        this.http.get<{ data: StreamingOverview }>(`${this.baseUrl}/api/v1/integrations/streaming/overview`, { withCredentials: true })
      );
      this.data.set(response.data);
    } catch (error: any) {
      this.error.set(error?.error?.message ?? "servicio no disponible");
    } finally {
      this.loading.set(false);
    }
  }
}

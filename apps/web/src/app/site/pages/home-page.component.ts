import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { RouterModule } from "@angular/router";
import { ContactFormComponent } from "../components/contact-form.component";
import { AgentSceneComponent } from "../components/agent-scene.component";
import {
  brandImages,
  challengeCards,
  featuredInsightSlugs,
  featuredShowcases,
  generalFaqs,
  getArticlesBySlugs,
  heroMetrics,
  homeProducts,
  processSteps,
  proofMoments,
  services,
  trustStatements,
} from "../content/site-content";
import { PointerDirective } from "../directives/pointer.directive";
import { RevealDirective } from "../directives/reveal.directive";
import { SeoService } from "../services/seo.service";

const SERVICE_ICONS: Record<string, string> = {
  software:
    "M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4",
  automation:
    "M4 4v5h.582m15.356 2A8.001 8.001 0 0 0 4.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 0 1-15.357-2m15.357 2H15",
  chatbots:
    "M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-5l-3 3v-3z",
  ai:
    "M9.75 17 9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1",
  saas:
    "M20 7l-8-4-8 4m16 0-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4",
  consulting:
    "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0 1 12 2.944a11.955 11.955 0 0 1-8.618 3.04A12.02 12.02 0 0 0 3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
};

const PROCESS_ICONS = [
  "M3 11l9-8 9 8M5 10v10h14V10M9 20v-6h6v6",
  "M4 6h16M4 12h10M4 18h7M17 10l3 2-3 2M14 18h6",
  "M12 3v18M7 8l5-5 5 5M7 16l5 5 5-5",
  "M5 19L19 5M9 5h10v10",
  "M4 12a8 8 0 0 1 13.657-5.657M20 12a8 8 0 0 1-13.657 5.657M17 3v4h-4M7 21v-4h4",
];

@Component({
  selector: "app-home-page",
  standalone: true,
  imports: [CommonModule, RouterModule, ContactFormComponent, RevealDirective, PointerDirective, AgentSceneComponent],
  styleUrls: ["./home-page.component.css"],
  template: `
    <div class="home-page">
      <!-- Hero: copy on calm space, the live agent scene is the one bright element -->
      <section class="home-hero">
        <div class="site-container home-hero__grid">
          <div class="home-hero__copy tr-enter">
            <span class="eyebrow">Diseño web · Software · Agentes de IA</span>
            <h1>Diseño web, software a medida e IA para empresas en Galicia</h1>
            <p class="lead home-hero__lead">
              Diseñamos webs, software a medida y agentes de IA conectados sobre
              una arquitectura coherente, para que tu empresa crezca con menos fricción.
            </p>
            <div class="hero-actions">
              <a class="button button-primary" routerLink="/contacto">Solicitar diagnóstico ejecutivo</a>
              <a class="button button-secondary" routerLink="/servicios">Ver servicios</a>
            </div>
          </div>

          <div class="home-hero__scene tilt" appPointer>
            <app-agent-scene kind="agent"></app-agent-scene>
          </div>
        </div>

        <dl class="site-container home-hero__metrics stagger-children" appReveal>
          <div class="home-metric" *ngFor="let metric of metrics">
            <dt>{{ metric.label }}</dt>
            <dd><strong>{{ metric.value }}</strong>{{ metric.detail }}</dd>
          </div>
        </dl>
      </section>

      <div class="tr-ticker" aria-hidden="true">
        <span class="tr-ticker__line">Diseño web <i>/</i> Software a medida <i>/</i> Agentes de IA <i>/</i> Automatización <i>/</i> SaaS</span>
      </div>

      <section class="section home-signature">
        <div class="site-container home-proof stagger-children" appReveal>
          <article class="home-proof__item" *ngFor="let item of signature; let i = index">
            <span class="home-proof__index">0{{ i + 1 }}</span>
            <strong>{{ item.title }}</strong>
            <p>{{ item.description }}</p>
          </article>
        </div>
      </section>

      <section class="section section-alt home-stage">
        <div class="site-container home-split">
          <div class="section-copy reveal" appReveal>
            <span class="eyebrow">Dónde solemos entrar</span>
            <h2>Cuando el negocio se tensiona, la tecnología deja de ser secundaria</h2>
            <p class="lead">
              Procesos demasiado manuales, soporte saturado, sistemas
              desconectados o un producto que necesita una base mucho más seria.
              Ahí es donde entramos.
            </p>
            <a class="button button-secondary" routerLink="/soluciones">Ver soluciones por escenario</a>
          </div>

          <app-agent-scene class="reveal" appReveal kind="build" caption="tuempresa.com" label="Ilustración animada de una web construyéndose por bloques"></app-agent-scene>
        </div>

        <div class="site-container card-grid card-grid--two home-pain-grid stagger-children" appReveal>
          <article class="surface-card home-pain" *ngFor="let pain of challenges">
            <h3>{{ pain.title }}</h3>
            <p>{{ pain.description }}</p>
          </article>
        </div>
      </section>

      <section class="section home-services-stage">
        <div class="site-container">
          <div class="section-head reveal" appReveal>
            <span class="eyebrow">Servicios principales</span>
            <h2>Seis líneas de servicio. Un único criterio de ejecución</h2>
            <p>
              Cada servicio responde a una intención concreta. Desde discovery
              hasta build, automatización e IA aplicada sin mensajes difusos.
            </p>
          </div>

          <ol class="home-index stagger-children" appReveal>
            <li *ngFor="let service of serviceCards; let i = index">
              <a class="home-index__row" [routerLink]="service.seo.path">
                <span class="home-index__num">0{{ i + 1 }}</span>
                <span class="home-index__name">
                  <small>{{ service.badge }}</small>
                  <h3>{{ service.name }}</h3>
                </span>
                <p>{{ service.summary }}</p>
                <span class="home-index__go" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                    <path [attr.d]="serviceIcon(service.key)"/>
                  </svg>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
                </span>
              </a>
            </li>
          </ol>
        </div>
      </section>

      <section class="section section-alt home-showcase-stage">
        <div class="site-container">
          <div class="section-head reveal" appReveal>
            <span class="eyebrow">Plataformas que construimos</span>
            <h2>Software real, en producción, resolviendo problemas reales</h2>
            <p>
              Desde productos propios SaaS hasta plataformas construidas para
              clientes. Cada uno con su arquitectura, su reto y su resultado.
            </p>
          </div>

          <div class="showcase-grid home-showcase-grid stagger-children" appReveal>
            <article class="showcase-card home-showcase" *ngFor="let sc of showcases">
              <span class="home-showcase__sector">
                <i [style.background]="sc.accentColor"></i>{{ sc.sector }}
              </span>
              <h3>{{ sc.title }}</h3>
              <p>{{ sc.summary }}</p>
              <ul class="home-showcase__impact">
                <li *ngFor="let impact of sc.impact">{{ impact }}</li>
              </ul>
              <a class="text-link" [routerLink]="sc.ctaLink">{{ sc.ctaLabel }}</a>
            </article>
          </div>
        </div>
      </section>

      <section class="section section-dark home-products-stage">
        <div class="site-container">
          <div class="section-head reveal" appReveal>
            <span class="eyebrow">Nuestros productos SaaS</span>
            <h2>Software que construimos para nosotros y desplegamos para equipos que operan de verdad</h2>
            <p>
              Además de proyectos a medida, TecnoRia diseña y opera sus propias
              plataformas. Productos pensados para casos reales y disponibles
              para empresas que necesitan una base técnica seria.
            </p>
          </div>

          <div class="home-products">
            <article class="home-product reveal" appReveal>
              <div class="home-product__copy">
                <span class="home-product__badge"><span class="tr-dot"></span>Producto propio</span>
                <h3>Talkaris</h3>
                <p>{{ products[0].heroCopy }}</p>
                <div class="home-product__features">
                  <span class="chip" *ngFor="let f of products[0].features">{{ f }}</span>
                </div>
                <div class="home-product__actions">
                  <a class="button button-primary" [routerLink]="products[0].ctaPath">{{ products[0].ctaLabel }}</a>
                  <a class="text-link" [routerLink]="'/productos/' + products[0].slug">Ver plataforma</a>
                </div>
              </div>
              <div class="tilt tr-drift" appPointer>
                <app-agent-scene kind="chat" tone="dark" caption="Talkaris · chat en vivo" label="Ilustración animada de una conversación en el chat de Talkaris"></app-agent-scene>
              </div>
            </article>

            <article class="home-product reveal" appReveal>
              <div class="home-product__copy">
                <span class="home-product__badge"><span class="tr-dot"></span>Producto propio</span>
                <h3>Auctorio</h3>
                <p>{{ products[1].heroCopy }}</p>
                <div class="home-product__features">
                  <span class="chip" *ngFor="let f of products[1].features">{{ f }}</span>
                </div>
                <div class="home-product__actions">
                  <a class="button button-primary" [routerLink]="products[1].ctaPath">{{ products[1].ctaLabel }}</a>
                  <a class="text-link" [routerLink]="'/productos/' + products[1].slug">Ver plataforma</a>
                </div>
              </div>
              <div class="tilt tr-drift" appPointer>
                <app-agent-scene
                  kind="pipeline"
                  tone="dark"
                  caption="Auctorio · pipeline editorial"
                  label="Ilustración animada del pipeline editorial de Auctorio"
                  [steps]="auctorioSteps"
                ></app-agent-scene>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section class="section testimonials-section home-testimonials">
        <div class="site-container section-head reveal" appReveal>
          <span class="eyebrow">Prueba verificable</span>
          <h2>Productos propios y proyectos que podemos enseñar</h2>
          <p>
            No publicamos testimonios anónimos ni métricas sin fuente. Puedes
            revisar el trabajo real antes de decidir si encaja con tu caso.
          </p>
        </div>

        <div class="site-container card-grid card-grid--three stagger-children" appReveal>
          <article class="glass-card home-proof-card">
            <h3>Talkaris</h3>
            <p>Plataforma conversacional multi-tenant con widget embebible, ingestión de conocimiento y consola de administración.</p>
            <a class="text-link" routerLink="/productos/talkaris">Ver producto</a>
          </article>
          <article class="glass-card home-proof-card">
            <h3>Auctorio</h3>
            <p>Plataforma editorial con IA para generar, revisar y publicar contenido en varios sitios desde un único panel.</p>
            <a class="text-link" routerLink="/productos/auctorio">Ver producto</a>
          </article>
          <article class="glass-card home-proof-card">
            <h3>Guía de Programación TV</h3>
            <p>Desarrollo a cliente de una guía de televisión en tiempo real con SSR, contenido editorial y funciones sociales.</p>
            <a class="text-link" routerLink="/casos-de-exito">Ver casos</a>
          </article>
        </div>
      </section>

      <section class="section section-alt home-method-stage">
        <div class="site-container home-method">
          <div class="home-method__head reveal" appReveal>
            <span class="eyebrow">Método</span>
            <h2>Una forma de trabajar que reduce incertidumbre y protege la inversión</h2>
            <ul class="home-method__trust">
              <li *ngFor="let statement of trust">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
                </svg>
                {{ statement }}
              </li>
            </ul>
          </div>

          <ol class="home-steps">
            <li class="home-step reveal" appReveal *ngFor="let step of steps; let i = index">
              <span class="home-step__marker" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                  <path [attr.d]="processIcon(i)"/>
                </svg>
              </span>
              <div>
                <h3>{{ step.title }}</h3>
                <p>{{ step.description }}</p>
                <small>{{ step.deliverable }}</small>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section class="section home-insights-stage">
        <div class="site-container split-head reveal" appReveal>
          <div>
            <span class="eyebrow">Insights para comprar mejor</span>
            <h2>Contenido evergreen para resolver objeciones reales</h2>
          </div>
          <a class="button button-secondary" routerLink="/blog">Ver todos los recursos</a>
        </div>

        <div class="site-container editorial-grid stagger-children" appReveal>
          <article class="editorial-card home-editorial" *ngFor="let article of featuredInsights">
            <span class="chip">{{ article.category }}</span>
            <h3>{{ article.title }}</h3>
            <p>{{ article.summary }}</p>
            <div class="article-meta">{{ article.readingTime }}</div>
            <div class="editorial-card__footer">
              <a class="text-link" [routerLink]="article.seo.path">{{ article.title }}</a>
            </div>
          </article>
        </div>
      </section>

      <section class="section section-alt home-faq-stage">
        <div class="site-container home-faq">
          <div class="home-faq__head reveal" appReveal>
            <span class="eyebrow">FAQ comercial</span>
            <h2>Preguntas frecuentes antes de pedir reunión</h2>
            <a class="button button-secondary" routerLink="/faq">Ver FAQ completa</a>
          </div>

          <div class="faq-list">
            <details class="faq-item home-faq-item" *ngFor="let faq of homeFaqs">
              <summary>{{ faq.question }}</summary>
              <p>{{ faq.answer }}</p>
            </details>
          </div>
        </div>
      </section>

      <section class="section section-dark home-final-stage">
        <div class="site-container final-cta final-cta--elevated reveal" appReveal>
          <div>
            <span class="eyebrow">Siguiente paso</span>
            <h2>Si ya sabes que algo se ha quedado pequeño, lo convertimos en una decisión ejecutable</h2>
            <p>
              Revisamos contexto, urgencia, encaje y siguiente mejor movimiento:
              diseño web, software, automatización, agentes de IA o una combinación razonable.
            </p>
          </div>
          <div class="cta-actions">
            <a class="button button-primary" routerLink="/contacto">Solicitar reunión</a>
            <a class="button button-secondary" routerLink="/metodologia">Ver método</a>
          </div>
        </div>
      </section>

      <app-contact-form></app-contact-form>
    </div>
  `,
})
export class HomePageComponent implements OnInit {
  auctorioSteps = ["Brief recibido", "IA generando", "Revisión QA", "Publicado"];
  metrics = heroMetrics;
  signature = proofMoments;
  trust = trustStatements;
  challenges = challengeCards;
  serviceCards = services;
  showcases = featuredShowcases;
  steps = processSteps;
  featuredInsights = getArticlesBySlugs(featuredInsightSlugs);
  homeFaqs = generalFaqs.slice(0, 4);
  products = homeProducts;

  constructor(private readonly seo: SeoService) {}

  ngOnInit(): void {
    this.seo.update({
      title: "Software a medida e IA para empresas en Galicia",
      description:
        "TecnoRia diseña software a medida, automatización e IA aplicada para empresas en Galicia y España. Sistemas que ordenan operativa y escalan con criterio.",
      path: "/",
      imagePath: brandImages.social.src,
      keywords: [
        "software a medida galicia",
        "automatización procesos pymes galicia",
        "inteligencia artificial para empresas",
        "chatbot empresas español",
        "plataforma saas b2b desarrollo",
      ],
      schemas: [this.seo.createFaqSchema(this.homeFaqs)],
    });
  }

  serviceIcon(key: string): string {
    return SERVICE_ICONS[key] ?? "M13 10V3L4 14h7v7l9-11h-7z";
  }

  processIcon(index: number): string {
    return PROCESS_ICONS[index] ?? PROCESS_ICONS[0];
  }
}

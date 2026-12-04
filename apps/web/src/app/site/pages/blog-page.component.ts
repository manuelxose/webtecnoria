import { CommonModule } from "@angular/common";
import { Component, Inject, OnInit } from "@angular/core";
import { RouterModule } from "@angular/router";
import { firstValueFrom } from "rxjs";
import {
  BLOG_REPOSITORY,
  BlogRepository,
} from "src/app/domain/repositories/blog.repository";
import {
  articles,
  BrandImage,
  brandImages,
  editorialBacklog,
  getArticleVisualBySlug,
  PUBLISH_DATE,
} from "../content/site-content";
import { RevealDirective } from "../directives/reveal.directive";
import { SeoService } from "../services/seo.service";

type BlogClusterKey = "software" | "automation" | "ai" | "strategy";

type BlogCardView = {
  slug: string;
  category: string;
  title: string;
  summary: string;
  readingTime: string;
  path: string;
  publishedAt: string;
  image: BrandImage;
  clusterKey: BlogClusterKey;
  tags: string[];
};

type BlogClusterDefinition = {
  key: BlogClusterKey;
  label: string;
  title: string;
  description: string;
  kicker: string;
};

type BlogClusterView = BlogClusterDefinition & {
  articles: BlogCardView[];
  categories: string[];
  topCategories: string[];
  latestPublishedAt: string;
};

type BacklogCardView = {
  title: string;
  intent: string;
  clusterKey: BlogClusterKey;
  clusterLabel: string;
  clusterTitle: string;
};

const BLOG_CLUSTER_DEFINITIONS: BlogClusterDefinition[] = [
  {
    key: "software",
    label: "Build",
    title: "Software, arquitectura y producto",
    description:
      "Roadmaps, bases técnicas, decisiones de build y evolución de producto sin ruido innecesario.",
    kicker: "MVP, arquitectura, legacy, roadmap y base de producto.",
  },
  {
    key: "automation",
    label: "Ops",
    title: "Operación, automatización y reporting",
    description:
      "Procesos, integraciones, backoffices, reporting y conectividad para reducir fricción operativa.",
    kicker: "Automatización, integración, reporting y flujos internos.",
  },
  {
    key: "ai",
    label: "AI",
    title: "IA aplicada, asistentes y conversación",
    description:
      "Asistentes, chatbots, capas de conocimiento e IA aplicada a casos de uso con gobierno real.",
    kicker: "Chatbots, copilotos internos, conocimiento y capa conversacional.",
  },
  {
    key: "strategy",
    label: "Strategy",
    title: "Discovery, gobierno y decisión de negocio",
    description:
      "Contenido para priorizar, acotar, comparar y tomar mejores decisiones antes de invertir en build.",
    kicker: "Discovery, comparativas, alcance y criterios de decisión.",
  },
];

const BLOG_CLUSTER_MAP = new Map(
  BLOG_CLUSTER_DEFINITIONS.map((cluster) => [cluster.key, cluster])
);

@Component({
  selector: "app-blog-page",
  standalone: true,
  imports: [CommonModule, RouterModule, RevealDirective],
  styleUrls: ["./blog-page.component.css"],
  template: `
    <section class="page-hero section blog-hero">
      <div class="site-container blog-hero__inner">
        <span class="eyebrow">Recursos</span>
        <h1>Contenido editorial pensado para orientar decisiones técnicas y operativas con criterio.</h1>
        <p class="lead">
          Guías sobre software a medida, automatización, IA aplicada y
          producto: qué cuesta, qué alcance tiene sentido y cuándo conviene
          cada opción antes de invertir.
        </p>
        <dl class="blog-hero__stats">
          <div>
            <dt>Artículos</dt>
            <dd>{{ archiveArticles.length }}</dd>
          </div>
          <div>
            <dt>Temas</dt>
            <dd>{{ activeClusterViews.length }}</dd>
          </div>
          <div>
            <dt>Categorías</dt>
            <dd>{{ uniqueCategoryCount }}</dd>
          </div>
        </dl>
        <nav class="blog-hero__topics" aria-label="Temas del blog">
          <a *ngFor="let cluster of activeClusterViews; trackBy: trackByClusterKey" [href]="'#tema-' + cluster.key">
            {{ cluster.title }}
          </a>
        </nav>
      </div>
    </section>

    <section class="section blog-featured" *ngIf="featuredArticle as featured">
      <div class="site-container blog-featured__row">
        <span class="eyebrow">Destacado</span>
        <div class="blog-featured__meta">
          <span>{{ featured.category }}</span>
          <span>{{ formatDate(featured.publishedAt) }}</span>
          <span>{{ featured.readingTime }}</span>
        </div>
        <h2><a [routerLink]="featured.path">{{ featured.title }}</a></h2>
        <p class="lead">{{ featured.summary }}</p>
        <div class="hero-actions">
          <a class="button button-primary" [routerLink]="featured.path">Leer artículo destacado</a>
          <a class="button button-secondary" routerLink="/contacto">Solicitar diagnóstico</a>
        </div>
      </div>
    </section>

    <div class="site-container" *ngIf="loadError">
      <div class="alert alert-error" role="status">{{ loadError }}</div>
    </div>

    <section
      class="section blog-topic"
      *ngFor="let cluster of archiveClusters; trackBy: trackByClusterKey"
      [attr.id]="'tema-' + cluster.key"
    >
      <div class="site-container blog-topic__grid">
        <header class="blog-topic__head">
          <span class="eyebrow">{{ cluster.label }}</span>
          <h2>{{ cluster.title }}</h2>
          <p>{{ cluster.description }}</p>
          <small>{{ cluster.articles.length }} artículos · {{ cluster.categories.join(" · ") }}</small>
        </header>

        <ol class="blog-list stagger-children" appReveal>
          <li class="blog-list__item" *ngFor="let article of cluster.articles; trackBy: trackBySlug">
            <a class="blog-list__link" [routerLink]="article.path">
              <span class="blog-list__meta">
                <span>{{ article.category }}</span>
                <span>{{ formatDate(article.publishedAt) }}</span>
              </span>
              <h3>{{ article.title }}</h3>
              <p>{{ article.summary }}</p>
              <span class="blog-list__time">{{ article.readingTime }}</span>
            </a>
          </li>
        </ol>
      </div>
    </section>
  `,
})
export class BlogPageComponent implements OnInit {
  articleList: BlogCardView[] = articles.map((article) =>
    this.createBlogCardView({
      slug: article.slug,
      category: article.category,
      title: article.title,
      summary: article.summary,
      readingTime: article.readingTime,
      path: article.seo.path,
      publishedAt: article.publishedAt ?? PUBLISH_DATE,
      image: getArticleVisualBySlug(article.slug),
      tags: article.tags ?? [],
    })
  );
  backlog = editorialBacklog;
  loadError = "";

  constructor(
    private readonly seo: SeoService,
    @Inject(BLOG_REPOSITORY) private readonly blogRepository: BlogRepository
  ) {}

  get featuredArticle(): BlogCardView | undefined {
    return this.articleList[0];
  }

  get archiveArticles(): BlogCardView[] {
    return this.articleList.slice(1);
  }

  get clusterViews(): BlogClusterView[] {
    return this.buildClusterViews(this.articleList);
  }

  get activeClusterViews(): BlogClusterView[] {
    return this.clusterViews.filter((cluster) => cluster.articles.length > 0);
  }

  get archiveClusters(): BlogClusterView[] {
    return this.buildClusterViews(this.archiveArticles).filter(
      (cluster) => cluster.articles.length > 0
    );
  }

  get backlogCards(): BacklogCardView[] {
    return this.backlog.map((item) => {
      const cluster = this.getClusterDefinition(
        this.resolveClusterKey(item.intent, item.title, item.title)
      );

      return {
        title: item.title,
        intent: item.intent,
        clusterKey: cluster.key,
        clusterLabel: cluster.label,
        clusterTitle: cluster.title,
      };
    });
  }

  get uniqueCategoryCount(): number {
    return new Set(this.articleList.map((article) => article.category)).size;
  }

  get articleSignals(): Array<{ value: string; label: string; detail: string }> {
    return [
      {
        value: String(this.articleList.length),
        label: "Piezas activas",
        detail: "Archivo preparado para crecer sin depender de un layout frágil.",
      },
      {
        value: String(this.activeClusterViews.length),
        label: "Clusters vivos",
        detail: "Cobertura repartida entre build, ops, IA y decisión de negocio.",
      },
      {
        value: String(this.uniqueCategoryCount),
        label: "Categorías reales",
        detail: "El hub absorbe categorías nuevas sin romper la estructura editorial.",
      },
      {
        value: String(this.backlog.length),
        label: "Siguientes temas",
        detail: "Backlog listo para ampliar topical authority con continuidad comercial.",
      },
    ];
  }

  async ngOnInit(): Promise<void> {
    this.seo.update({
      title: "Recursos: software a medida, automatización e IA",
      description:
        "Guías de TecnoRia sobre software a medida, automatización, chatbots e IA aplicada: costes, alcance y cuándo conviene cada opción para tu empresa.",
      path: "/blog",
      imagePath: brandImages.systems.src,
      keywords: [
        "blog software a medida",
        "automatizacion para empresas",
        "chatbots para empresas",
        "ia aplicada para empresas",
      ],
      schemas: [
        this.seo.createBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Recursos", path: "/blog" },
        ]),
      ],
    });

    try {
      const snapshot = await firstValueFrom(this.blogRepository.list());
      const docs = snapshot?.docs ?? [];
      const apiArticles = docs
        .map((doc: any) => {
          const data = typeof doc.data === "function" ? doc.data() : doc;
          const slug = String(data.slug ?? "");
          const tags = Array.isArray(data.tags)
            ? data.tags.map((tag: unknown) => String(tag))
            : [];

          return this.createBlogCardView({
            slug,
            category: tags[0] || "Blog",
            title: String(data.title ?? ""),
            summary: String(data.shortDescription ?? ""),
            readingTime: this.estimateReadingTime(
              String(data.content ?? data.shortDescription ?? "")
            ),
            path: `/blog/${slug}`,
            publishedAt: this.normalizePublishedAt(
              data.publishedAt ?? data.updatedAt ?? data.createdAt ?? PUBLISH_DATE
            ),
            image: getArticleVisualBySlug(slug),
            tags,
          });
        })
        .filter((item) => item.slug && item.title);

      const mergedBySlug = new Map<string, BlogCardView>();

      for (const article of this.articleList) {
        mergedBySlug.set(article.slug, article);
      }

      for (const article of apiArticles) {
        mergedBySlug.set(article.slug, article);
      }

      this.articleList = [...mergedBySlug.values()].sort(
        (left, right) =>
          this.getPublishedTimestamp(right.publishedAt) -
          this.getPublishedTimestamp(left.publishedAt)
      );
    } catch {
      this.loadError =
        "No se pudo cargar el contenido dinámico del blog. Mostramos el archivo editorial principal.";
    }
  }

  formatDate(value: string): string {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return "Publicado recientemente";
    }

    return parsed.toLocaleDateString("es-ES", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  trackBySlug(_index: number, article: BlogCardView): string {
    return article.slug;
  }

  trackByClusterKey(_index: number, cluster: BlogClusterView): BlogClusterKey {
    return cluster.key;
  }

  getClusterDefinition(key: BlogClusterKey): BlogClusterDefinition {
    return BLOG_CLUSTER_MAP.get(key) ?? BLOG_CLUSTER_DEFINITIONS[0];
  }

  private buildClusterViews(articleList: BlogCardView[]): BlogClusterView[] {
    return BLOG_CLUSTER_DEFINITIONS.map((cluster) => {
      const clusterArticles = articleList.filter(
        (article) => article.clusterKey === cluster.key
      );
      const categories = [...new Set(clusterArticles.map((article) => article.category))];

      return {
        ...cluster,
        articles: clusterArticles,
        categories,
        topCategories: categories.slice(0, 3),
        latestPublishedAt: clusterArticles[0]?.publishedAt ?? "",
      };
    });
  }

  private createBlogCardView(input: {
    slug: string;
    category: string;
    title: string;
    summary: string;
    readingTime: string;
    path: string;
    publishedAt: string;
    image: BrandImage;
    tags?: string[];
  }): BlogCardView {
    return {
      slug: input.slug,
      category: input.category,
      title: input.title,
      summary: input.summary,
      readingTime: input.readingTime,
      path: input.path,
      publishedAt: input.publishedAt,
      image: input.image,
      clusterKey: this.resolveClusterKey(
        input.category,
        input.title,
        input.summary,
        input.tags ?? []
      ),
      tags: input.tags ?? [],
    };
  }

  private resolveClusterKey(
    category: string,
    title: string,
    summary: string,
    tags: string[] = []
  ): BlogClusterKey {
    const normalizedCategory = this.normalizeText(category);
    const haystack = this.normalizeText([title, summary, ...tags].join(" "));

    if (
      ["decision", "comparativa", "discovery", "gobierno", "adopcion"].includes(
        normalizedCategory
      )
    ) {
      return "strategy";
    }

    if (
      ["conversacional", "ia aplicada", "asistentes"].includes(
        normalizedCategory
      ) ||
      [
        "chatbot",
        "chatbots",
        "conversacional",
        "asistente",
        "asistentes",
        "copilot",
        "copiloto",
        "inteligencia artificial",
        "ia aplicada",
        "llm",
        "knowledge",
      ].some((token) => haystack.includes(token))
    ) {
      return "ai";
    }

    if (
      ["operacion", "integracion", "reporting"].includes(normalizedCategory) ||
      [
        "automatizacion",
        "operacion",
        "integracion",
        "erp",
        "crm",
        "documental",
        "backoffice",
        "reporting",
        "flujo",
        "proceso",
        "conectividad",
        "sincroniz",
        "ticket",
        "soporte",
      ].some((token) => haystack.includes(token))
    ) {
      return "automation";
    }

    if (
      ["producto", "arquitectura"].includes(normalizedCategory) ||
      [
        "software",
        "arquitectura",
        "legacy",
        "saas",
        "mvp",
        "producto",
        "build",
        "roadmap",
        "plataforma",
        "modulo",
        "modulos",
      ].some((token) => haystack.includes(token))
    ) {
      return "software";
    }

    return "strategy";
  }

  private normalizePublishedAt(value: unknown): string {
    if (typeof value === "string" && value.trim()) {
      return value;
    }

    if (
      value &&
      typeof value === "object" &&
      "toDate" in (value as Record<string, unknown>) &&
      typeof (value as { toDate: () => Date }).toDate === "function"
    ) {
      return (value as { toDate: () => Date }).toDate().toISOString();
    }

    if (value instanceof Date) {
      return value.toISOString();
    }

    return PUBLISH_DATE;
  }

  private getPublishedTimestamp(value: string): number {
    const parsed = new Date(value).getTime();
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  private normalizeText(value: string): string {
    return value
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "");
  }

  private estimateReadingTime(content: string): string {
    const text = content.replace(/<[^>]+>/g, " ").trim();
    const words = text.split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(4, Math.ceil(words / 180));
    return `${minutes} min`;
  }
}

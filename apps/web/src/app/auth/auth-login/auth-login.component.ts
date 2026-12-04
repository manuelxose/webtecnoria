import { CommonModule, isPlatformBrowser } from "@angular/common";
import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  NgZone,
  OnInit,
  PLATFORM_ID,
  ViewChild,
  inject,
} from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute, Router, RouterModule } from "@angular/router";
import {
  AUTH_REPOSITORY,
  AuthRepository,
} from "src/app/domain/repositories/auth.repository";
import { getPublicRuntimeConfig } from "src/app/infrastructure/runtime/public-runtime-config";
import { BrandLogoComponent } from "src/app/site/components/brand-logo.component";
import { SeoService } from "src/app/site/services/seo.service";
import { PrivateNavigationService } from "../private-navigation.service";
import { parseApiError } from "../parse-api-error";

let googleScriptPromise: Promise<void> | null = null;

@Component({
  selector: "app-auth-login",
  templateUrl: "./auth-login.component.html",
  styleUrls: ["./auth-login.component.css"],
  standalone: true,
  imports: [CommonModule, BrandLogoComponent, FormsModule, RouterModule],
})
export class AuthLoginComponent implements OnInit, AfterViewInit {
  @ViewChild("googleButtonHost")
  private readonly googleButtonHost?: ElementRef<HTMLDivElement>;

  email = "";
  password = "";
  loading = false;
  errorMessage = "";
  googleEnabled = false;
  googleConfigured = false;
  googleReady = false;
  googleLoading = false;
  googleErrorMessage = "";
  googleUnavailableMessage = "";
  returnUrl: string | null = null;

  private readonly isBrowser: boolean;
  private googleButtonRendered = false;

  constructor(
    @Inject(AUTH_REPOSITORY) private readonly authRepository: AuthRepository,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly privateNavigation: PrivateNavigationService,
    private readonly ngZone: NgZone,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    // Private pages: no index, no canonical, their own title (the server also sends X-Robots-Tag).
    inject(SeoService).update({
      title: "Acceso al área privada",
      description: "Acceso privado de TecnoRia para el equipo y para clientes con cuenta autorizada: panel interno, contenidos y portal cliente.",
      path: "/auth-login",
      noIndex: true,
    });
    this.isBrowser = isPlatformBrowser(platformId);
    this.returnUrl = this.privateNavigation.getReturnUrl(this.route);

    if (this.isBrowser) {
      this.googleConfigured = Boolean(getPublicRuntimeConfig().googleClientId?.trim());
    }
  }

  async ngOnInit(): Promise<void> {
    const user = await this.authRepository.me();
    if (user) {
      await this.router.navigateByUrl(this.privateNavigation.getPostLoginUrl(this.route, user));
    }
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) {
      return;
    }

    queueMicrotask(() => {
      void this.setupGoogleLogin();
    });
  }

  async signIn(): Promise<void> {
    this.errorMessage = "";

    if (!this.email || !this.password) {
      this.errorMessage = "Introduce email y password para continuar.";
      return;
    }

    this.loading = true;

    try {
      await this.authRepository.login(this.email, this.password);
      const user = await this.authRepository.me();
      await this.router.navigateByUrl(this.privateNavigation.getPostLoginUrl(this.route, user));
    } catch (error) {
      this.errorMessage = this.parseAuthError(error);
    } finally {
      this.loading = false;
    }
  }

  private async setupGoogleLogin(): Promise<void> {
    if (this.googleButtonRendered || !this.googleButtonHost?.nativeElement) {
      return;
    }

    const clientId = getPublicRuntimeConfig().googleClientId?.trim();
    if (!clientId) {
      this.googleUnavailableMessage =
        "El acceso con Google no esta disponible en este entorno.";
      return;
    }

    this.googleEnabled = true;
    this.googleConfigured = true;
    this.googleUnavailableMessage = "";

    try {
      await this.loadGoogleScript();

      const googleApi = (window as any).google;
      if (!googleApi?.accounts?.id) {
        throw new Error("Google Identity Services unavailable");
      }

      googleApi.accounts.id.initialize({
        client_id: clientId,
        callback: ({ credential }: { credential?: string }) => {
          if (!credential) {
            this.googleErrorMessage = "No se pudo validar el acceso con Google.";
            return;
          }

          void this.ngZone.run(async () => {
            await this.signInWithGoogle(credential);
          });
        },
      });

      this.googleButtonHost.nativeElement.innerHTML = "";
      googleApi.accounts.id.renderButton(this.googleButtonHost.nativeElement, {
        theme: "outline",
        size: "large",
        shape: "pill",
        text: "continue_with",
        width: this.getGoogleButtonWidth(),
      });

      this.googleButtonRendered = true;
      this.googleReady = true;
    } catch (error) {
      console.error("Google button setup failed:", error);
      this.googleEnabled = false;
      this.googleConfigured = true;
      this.googleReady = false;
      this.googleUnavailableMessage =
        "No se pudo cargar Google Sign-In. Revisa bloqueadores de scripts o vuelve a intentarlo.";
    }
  }

  private async signInWithGoogle(credential: string): Promise<void> {
    this.googleErrorMessage = "";
    this.googleLoading = true;

    try {
      await this.authRepository.loginWithGoogle(credential);
      const user = await this.authRepository.me();
      await this.router.navigateByUrl(this.privateNavigation.getPostLoginUrl(this.route, user));
    } catch (error) {
      this.googleErrorMessage = this.parseAuthError(error);
    } finally {
      this.googleLoading = false;
    }
  }

  async goBack(): Promise<void> {
    await this.privateNavigation.goBack(this.route, "/");
  }

  private parseAuthError(error: unknown): string {
    const parsed = parseApiError(error);
    if (parsed?.unavailable) {
      return "No se puede conectar con la API. Comprueba que el backend este levantado y vuelve a intentarlo.";
    }

    if (parsed?.code === "ACCESS_NOT_GRANTED") {
      return "Tu cuenta no tiene acceso autorizado al area privada.";
    }

    if (parsed?.code === "GOOGLE_ACCOUNT_MISMATCH") {
      return "La cuenta de Google no coincide con el usuario autorizado.";
    }

    if (parsed?.status === 401) {
      return "No se pudo iniciar sesion. Revisa las credenciales.";
    }

    if (parsed?.status === 403) {
      return parsed.message || "Tu usuario no tiene permisos para entrar al area privada.";
    }

    if (parsed?.message) {
      return parsed.message;
    }

    return "No se pudo iniciar sesion. Intentalo de nuevo.";
  }

  private loadGoogleScript(): Promise<void> {
    if ((window as any).google?.accounts?.id) {
      return Promise.resolve();
    }

    if (googleScriptPromise) {
      return googleScriptPromise;
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-google-identity="true"]'
    );

    if (existingScript) {
      googleScriptPromise = new Promise((resolve, reject) => {
        existingScript.addEventListener("load", () => resolve(), { once: true });
        existingScript.addEventListener(
          "error",
          () => reject(new Error("Failed to load Google Identity Services")),
          { once: true }
        );
      });
      return googleScriptPromise;
    }

    googleScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.dataset["googleIdentity"] = "true";
      script.onload = () => resolve();
      script.onerror = () =>
        reject(new Error("Failed to load Google Identity Services"));
      document.head.appendChild(script);
    });

    return googleScriptPromise;
  }

  private getGoogleButtonWidth(): number {
    const width = this.googleButtonHost?.nativeElement.clientWidth ?? 0;
    return Math.min(Math.max(width || 320, 280), 420);
  }
}

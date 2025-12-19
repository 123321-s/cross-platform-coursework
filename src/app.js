import { getTopNews } from "./api.js";
import { Share } from "@capacitor/share";
import { Preferences } from "@capacitor/preferences";
import { Browser } from "@capacitor/browser";

const CATEGORIES = [
  { id: "general", label: "Головне", icon: "🔥" },
  { id: "business", label: "Бізнес", icon: "💼" },
  { id: "technology", label: "Технології", icon: "💻" },
  { id: "entertainment", label: "Шоу-біз", icon: "🎬" },
  { id: "health", label: "Здоров'я", icon: "❤️" },
  { id: "science", label: "Наука", icon: "🚀" },
  { id: "sports", label: "Спорт", icon: "⚽" },
];

class HomePage extends HTMLElement {
  constructor() {
    super();
    this.category = "general";
  }

  connectedCallback() {
    this.render();
    this.renderCategories();
    this.loadNews();
  }

  renderCategories() {
    const container = this.querySelector("#category-container");
    if (!container) return;

    container.innerHTML = CATEGORIES.map(
      (cat) => `
        <button class="cat-chip ${cat.id === this.category ? "active" : ""}" data-id="${cat.id}">
            <span>${cat.icon}</span> ${cat.label}
        </button>
    `,
    ).join("");

    container.querySelectorAll(".cat-chip").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        container
          .querySelectorAll(".cat-chip")
          .forEach((b) => b.classList.remove("active"));
        const targetBtn = e.target.closest(".cat-chip");
        targetBtn.classList.add("active");
        targetBtn.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "center",
        });
        this.category = targetBtn.dataset.id;
        this.loadNews();
      });
    });
  }

  getSkeletonTemplate() {
    let skeletonHTML = "";
    for (let i = 0; i < 6; i++) {
      skeletonHTML += `
          <ion-col size="12" size-md="6" size-lg="4">
            <ion-card class="news-card">
              <div style="height: 200px; background: #eee;"><ion-skeleton-text animated style="width: 100%; height: 100%"></ion-skeleton-text></div>
              <ion-card-header>
                <ion-skeleton-text animated style="width: 50%"></ion-skeleton-text>
                <ion-skeleton-text animated style="width: 80%; height: 20px; margin-top: 10px;"></ion-skeleton-text>
              </ion-card-header>
              <ion-card-content>
                 <ion-skeleton-text animated style="width: 100%"></ion-skeleton-text>
                 <ion-skeleton-text animated style="width: 60%"></ion-skeleton-text>
              </ion-card-content>
            </ion-card>
          </ion-col>
        `;
    }
    return skeletonHTML;
  }

  async loadNews() {
    const row = this.querySelector("#news-row");
    if (!row) return;

    row.innerHTML = this.getSkeletonTemplate();

    const articles = await getTopNews(this.category);

    row.innerHTML = "";

    if (!articles || articles.length === 0) {
      row.innerHTML = `
        <ion-col size="12" class="ion-text-center" style="margin-top: 40px;">
            <ion-icon name="cloud-offline-outline" style="font-size: 4rem; color: #ccc;"></ion-icon>
            <h3 style="color: #666; margin-top: 10px;">Немає з'єднання</h3>
            <p style="color: #999; padding: 0 20px;">
                Не вдалося завантажити новини. Перевірте інтернет або спробуйте пізніше.
            </p>
            <ion-button fill="outline" color="dark" style="margin-top: 20px;" id="retry-btn">
                Оновити
                <ion-icon slot="end" name="refresh"></ion-icon>
            </ion-button>
        </ion-col>
      `;

      const retryBtn = row.querySelector("#retry-btn");
      if (retryBtn) {
        retryBtn.addEventListener("click", () => this.loadNews());
      }
      return;
    }

    this.renderArticles(row, articles);
  }

  renderArticles(container, articles) {
    articles.forEach((article) => {
      const col = document.createElement("ion-col");
      col.setAttribute("size", "12");
      col.setAttribute("size-md", "6");
      col.setAttribute("size-lg", "4");

      const imageUrl =
        article.urlToImage ||
        "https://ionicframework.com/docs/img/demos/card-media.png";

      col.innerHTML = `
        <div class="news-card ion-activatable ripple-parent">
            <div class="card-image-container">
                <img src="${imageUrl}" class="card-image" loading="lazy" />
                <div style="position: absolute; bottom: 10px; right: 10px; background: rgba(0,0,0,0.7); color: white; padding: 4px 8px; border-radius: 4px; font-size: 0.7rem; font-weight: bold;">
                    ${article.source.name}
                </div>
            </div>
            <div class="card-content">
                <div class="card-meta">
                    ${new Date(article.publishedAt).toLocaleDateString()}
                </div>
                <div class="card-title">${article.title}</div>
                <div class="read-more">Читати далі →</div>
            </div>
            <ion-ripple-effect></ion-ripple-effect>
        </div>
      `;

      col.querySelector(".news-card").addEventListener("click", () => {
        document.querySelector("ion-nav").push("page-detail", { article });
      });

      container.appendChild(col);
    });
  }

  render() {
    this.innerHTML = `
      <ion-header class="ion-no-border">
        <ion-toolbar>
          <ion-title style="font-size: 1.4rem; padding-left: 8px; font-weight: 800;">News Feed 📰</ion-title>
          <ion-buttons slot="end">
            <ion-button id="go-to-favs" color="primary">
                <ion-icon slot="icon-only" name="bookmarks"></ion-icon>
            </ion-button>
          </ion-buttons>
        </ion-toolbar>
        
        <div class="category-wrapper">
            <div class="category-scroll" id="category-container"></div>
        </div>
      </ion-header>

      <ion-content>
        <ion-grid fixed>
            <ion-row id="news-row"></ion-row>
        </ion-grid>
      </ion-content>
    `;

    this.querySelector("#go-to-favs").addEventListener("click", () => {
      document.querySelector("ion-nav").push("page-favorites");
    });
  }
}

class FavoritesPage extends HTMLElement {
  async connectedCallback() {
    this.innerHTML = `
            <ion-header class="ion-no-border">
                <ion-toolbar>
                    <ion-buttons slot="start">
                        <ion-back-button default-href="/"></ion-back-button>
                    </ion-buttons>
                    <ion-title style="font-weight: 800;">Збережені ❤️</ion-title>
                </ion-toolbar>
            </ion-header>
            <ion-content>
                <ion-grid fixed>
                    <ion-row id="fav-row">
                        <ion-col class="ion-text-center ion-padding">
                            <ion-spinner></ion-spinner>
                        </ion-col>
                    </ion-row>
                </ion-grid>
            </ion-content>
        `;

    await this.loadFavorites();
  }

  async loadFavorites() {
    const { value } = await Preferences.get({ key: "favorites" });
    const favorites = value ? JSON.parse(value) : [];
    const row = this.querySelector("#fav-row");
    row.innerHTML = "";

    if (favorites.length === 0) {
      row.innerHTML = `
                <ion-col size="12" class="ion-text-center" style="margin-top: 50px;">
                    <div style="font-size: 4rem;">📭</div>
                    <h3>Тут поки порожньо</h3>
                    <p style="color: #666;">Зберігайте цікаві статті, щоб прочитати їх пізніше.</p>
                </ion-col>
            `;
      return;
    }

    favorites.forEach((article) => {
      const col = document.createElement("ion-col");
      col.setAttribute("size", "12");
      col.setAttribute("size-md", "6");
      col.setAttribute("size-lg", "4");

      const imageUrl =
        article.urlToImage ||
        "https://ionicframework.com/docs/img/demos/card-media.png";

      col.innerHTML = `
              <div class="news-card ion-activatable ripple-parent">
                  <div class="card-image-container">
                      <img src="${imageUrl}" class="card-image" loading="lazy" />
                  </div>
                  <div class="card-content">
                      <div class="card-title">${article.title}</div>
                      <div class="read-more">Читати далі →</div>
                  </div>
                  <ion-ripple-effect></ion-ripple-effect>
              </div>
            `;

      col.querySelector(".news-card").addEventListener("click", () => {
        document.querySelector("ion-nav").push("page-detail", { article });
      });

      row.appendChild(col);
    });
  }
}

class DetailPage extends HTMLElement {
  async connectedCallback() {
    this.article = this.article;

    const isFav = await this.checkIfFavorite();

    this.render(isFav);
    this.addEventListeners();
  }

  async checkIfFavorite() {
    const { value } = await Preferences.get({ key: "favorites" });
    const saved = value ? JSON.parse(value) : [];
    return saved.some((item) => item.url === this.article.url);
  }

  render(isFav) {
    const iconName = isFav ? "bookmark" : "bookmark-outline";
    const iconColor = isFav ? "primary" : "dark";

    this.innerHTML = `
      <ion-header class="ion-no-border">
        <ion-toolbar>
          <ion-buttons slot="start">
            <ion-back-button default-href="/" text="" color="dark"></ion-back-button>
          </ion-buttons>
          <ion-buttons slot="end">
             <ion-button id="share-btn" color="dark"><ion-icon slot="icon-only" name="share-social-outline"></ion-icon></ion-button>
             
             <ion-button id="fav-btn" color="${iconColor}">
                <ion-icon slot="icon-only" name="${iconName}"></ion-icon>
             </ion-button>

          </ion-buttons>
        </ion-toolbar>
      </ion-header>
      <ion-content class="ion-padding">
        <ion-grid fixed>
            <ion-row class="ion-justify-content-center">
                <ion-col size="12" size-md="10" size-lg="8">
                    <h1 style="font-weight: 800; font-size: 1.8rem; margin-top: 0;">${this.article.title}</h1>
                    
                    <div style="display: flex; justify-content: space-between; color: #666; margin-bottom: 20px; font-size: 0.9rem;">
                        <span>${this.article.source.name}</span>
                        <span>${new Date(this.article.publishedAt).toLocaleString()}</span>
                    </div>

                    ${this.article.urlToImage ? `<img src="${this.article.urlToImage}" style="width: 100%; border-radius: 12px; margin-bottom: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);" />` : ""}
                    
                    <p style="font-size: 1.1rem; line-height: 1.6; color: #333;">
                        ${this.article.content || this.article.description || "Повний текст доступний на сайті джерела."}
                    </p>
                    
                    <ion-button id="open-browser-btn" expand="block" fill="solid" color="dark" style="margin-top: 30px; --border-radius: 12px; height: 50px; font-weight: 600;">
                      Читати повну версію
                      <ion-icon slot="end" name="globe-outline"></ion-icon>
                    </ion-button>
                </ion-col>
            </ion-row>
        </ion-grid>
      </ion-content>
    `;
  }

  addEventListeners() {
    this.querySelector("#open-browser-btn").addEventListener(
      "click",
      async () => {
        try {
          await Browser.open({ url: this.article.url });
        } catch (e) {
          window.open(this.article.url, "_blank");
        }
      },
    );

    this.querySelector("#share-btn").addEventListener("click", async () => {
      try {
        await Share.share({
          title: this.article.title,
          text: this.article.description,
          url: this.article.url,
        });
      } catch (err) {
        console.log("Share cancelled");
      }
    });

    this.querySelector("#fav-btn").addEventListener("click", async () => {
      const { value } = await Preferences.get({ key: "favorites" });
      let saved = value ? JSON.parse(value) : [];

      const index = saved.findIndex((item) => item.url === this.article.url);

      let message = "";
      const btnIcon = this.querySelector("#fav-btn ion-icon");
      const btn = this.querySelector("#fav-btn");

      if (index >= 0) {
        saved.splice(index, 1);
        message = "Видалено з обраного";
        btnIcon.name = "bookmark-outline";
        btn.color = "dark";
      } else {
        saved.push(this.article);
        message = "Збережено в обране";
        btnIcon.name = "bookmark";
        btn.color = "primary";
      }

      await Preferences.set({ key: "favorites", value: JSON.stringify(saved) });

      const toast = document.createElement("ion-toast");
      toast.message = message;
      toast.duration = 1000;
      toast.color = "dark";
      document.body.appendChild(toast);
      await toast.present();
    });
  }
}

customElements.define("page-home", HomePage);
customElements.define("page-favorites", FavoritesPage);
customElements.define("page-detail", DetailPage);


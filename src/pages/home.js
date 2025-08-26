import React, { useState } from "react";
import { styles } from "./style";
import Navbar from "./nav";
const Homepage = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const features = [
    {
      icon: (
        <img
          src="https://cdn-icons-png.flaticon.com/512/9464/9464454.png"
          alt="Analytics B2B"
          style={{ width: "80px", marginBottom: "0.5rem" }}
        />
      ),
      title: "Analytics B2B",
      description:
        "Analysez vos données entreprises avec des graphiques interactifs et des insights métiers avancés.",
    },
    {
      icon: (
        <img
          src="https://cdn-icons-png.flaticon.com/512/9422/9422885.png"
          alt="Analytics Icon"
          style={{ width: "80px", height: "80px", marginRight: "8px" }}
        />
      ),
      title: "Analytics B2C",
      description:
        "Comprenez vos clients avec des analyses démographiques, comportementales et géographiques.",
    },
    {
      icon: (
        <img
          src="https://cdn-icons-png.flaticon.com/512/8242/8242984.png"
          alt="CSV Uploader"
          style={{ width: "80px", height: "80px", marginBottom: "0.5rem" }}
        />
      ),
      title: "CSV Uploader",
      description:
        "CSV Uploader qui transforme Data chargées en visuals/charts avec une mise à jour automatique de vos tableaux de bord.",
    },
    {
      icon: "🔒",
      title: "Sécurisé",
      description:
        "Vos données sont protégées avec un chiffrement de niveau entreprise et conformité RGPD.",
    },
    {
      icon: (
        <img
          src="https://cdn-icons-png.flaticon.com/512/2257/2257295.png"
          alt="CSV Uploader"
          style={{ width: "80px", height: "80px", marginBottom: "0.5rem" }}
        />
      ),
      title: "Responsive",
      description:
        "Interface adaptative interactive qui repond parfaitement à vous besoins en tant que B2B/B2C.",
    },
    {
      icon: (
        <img
          src="https://cdn-icons-png.flaticon.com/512/9732/9732828.png"
          alt="Good Feedback"
          style={{ width: "80px", height: "80px", marginBottom: "0.5rem" }}
        />
      ),
      title: "Performance",
      description:
        "Volume de ventes par entreprise ou par région Chiffre d’affaires moyen par client B2B fréquence des commandes (clients actifs vs inactifs).",
    },
  ];

  const stats = [
    { number: "10K+", label: "Entreprises Analysées" },
    { number: "1M+", label: "Points de Données" },
    { number: "99.9%", label: "Disponibilité" },
    { number: "24/7", label: "Support" },
  ];

  return (
    <div style={styles.container}>
      {/* Navigation */}
      <Navbar />

      {/* Hero Section */}
      <section style={styles.hero}>
        <div style={styles.heroBackground}></div>
        <div style={styles.heroContent}>
          {/* Text Section */}
          <div style={styles.heroText}>
            <h1 style={styles.heroTitle}>
              Transformez vos données en insights business
            </h1>
            <p style={styles.heroSubtitle}>
              Analysez vos données B2B et B2C grâce à notre plateforme moderne
              d'analytics. Visualisations interactives, rapports intelligents et
              décisions éclairées à portée de main.
            </p>
            <div style={styles.heroButtons}>
              <a href="/stab2b" style={styles.primaryButton}>
                <img
                  src="https://cdn-icons-png.flaticon.com/512/9139/9139670.png"
                  alt="B2B"
                  style={{
                    width: "45px",
                    marginRight: "18px",
                    verticalAlign: "middle",
                  }}
                />
                Dashboard B2B
              </a>
              <a href="/stab2c" style={styles.secondaryButton}>
                <img
                  src="https://cdn-icons-png.flaticon.com/512/1077/1077114.png"
                  alt="B2C"
                  style={{
                    width: "20px",
                    marginRight: "8px",
                    verticalAlign: "middle",
                  }}
                />
                Dashboard B2C
              </a>
            </div>
          </div>

          {/* Visual Section */}
          <div style={styles.heroVisual}>
            <div
              style={styles.dashboardPreview}
              onMouseEnter={(e) => {
                e.target.style.transform =
                  "perspective(1000px) rotateY(0deg) rotateX(0deg) scale(1.05)";
              }}
              onMouseLeave={(e) => {
                e.target.style.transform =
                  "perspective(1000px) rotateY(-5deg) rotateX(5deg) scale(1)";
              }}
            >
              <div style={styles.previewCards}>
                <div style={styles.previewCard}>
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/548/548133.png" // Chart icon
                    alt="Statistiques"
                    style={{ width: "45px", marginBottom: "0.5rem" }}
                  />
                  <div style={{ fontSize: "0.9rem" }}>Statistiques</div>
                </div>
                <div style={styles.previewCard}>
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/1077/1077012.png"
                    alt="User Analytics"
                    style={{ width: "45px", marginBottom: "0.5rem" }}
                  />
                  <div style={{ fontSize: "0.9rem" }}>User Analytics</div>
                </div>
              </div>
              <div style={styles.previewChart}>
                <img
                  src="https://cdn-icons-png.flaticon.com/512/5371/5371138.png"
                  alt="Interactive Charts"
                  style={{
                    width: "49px",
                    marginRight: "8px",
                    verticalAlign: "middle",
                  }}
                />
                Interactive Charts & Reports
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={styles.features} id="features">
        <div style={styles.featuresContainer}>
          <h2 style={styles.sectionTitle}>Fonctionnalités Puissantes</h2>
          <p style={styles.sectionSubtitle}>
            Des outils d'analyse avancés pour transformer vos données B2B/B2C.
          </p>
          <div style={styles.featuresGrid}>
            {features.map((feature, index) => (
              <div
                key={index}
                style={styles.featureCard}
                onMouseEnter={(e) => {
                  e.target.style.transform = "translateY(-10px)";
                  e.target.style.boxShadow = "0 20px 40px rgba(0, 0, 0, 0.15)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = "translateY(0)";
                  e.target.style.boxShadow = "0 10px 30px rgba(0, 0, 0, 0.1)";
                }}
              >
                <span style={styles.featureIcon}>{feature.icon}</span>
                <h3 style={styles.featureTitle}>{feature.title}</h3>
                <p style={styles.featureDescription}>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section style={styles.stats}>
        <div style={styles.statsContainer}>
          <div style={styles.statsGrid}>
            {stats.map((stat, index) => (
              <div key={index}>
                <div style={styles.statNumber}>{stat.number}</div>
                <div style={styles.statLabel}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={styles.cta}>
        <div style={styles.ctaContainer}>
          <h2 style={styles.ctaTitle}>Prêt à commencer ?</h2>
          <p style={styles.ctaDescription}>
            Commencez à transformez vos données en avantage concurrentiel
            aujourd'hui avec DataVisuals.
          </p>
          <div style={styles.heroButtons}>
            <a href="#contact" style={styles.primaryButton}>
              💬 Nous Contacter
            </a>
          </div>
        </div>
      </section>
      {/* About Us Section */}
      <section id="about" style={styles.about}>
        <div style={styles.aboutContainer}>
          <h2 style={styles.sectionTitle}>À propos de nous</h2>
          <p style={styles.sectionSubtitle}>
            Nous sommes une équipe dédiée à la visualisation et à l'analyse des
            données, créant des solutions innovantes pour B2B et B2C.
          </p>
          <div style={styles.aboutContent}>
            <img
              src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
              alt="About Icon"
              style={{ width: "80px", marginBottom: "20px" }}
            />
            <p style={styles.aboutText}>
              Notre mission est de transformer des données complexes en insights
              clairs et exploitables pour booster la prise de décision
              stratégique.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" style={styles.contact}>
        <div style={styles.contactContainer}>
          <h2 style={styles.sectionTitle}>Contactez-nous</h2>
          <p style={styles.sectionSubtitle}>
            Une question ? Une idée ? Laissez-nous un message, nous vous
            répondrons rapidement.
          </p>
          <form style={styles.contactForm}>
            <input
              type="text"
              placeholder="Votre nom"
              style={styles.contactInput}
            />
            <input
              type="email"
              placeholder="Votre email"
              style={styles.contactInput}
            />
            <textarea
              placeholder="Votre message"
              style={styles.contactTextarea}
            ></textarea>
            <button type="submit" style={styles.primaryButton}>
              <img
                src="https://cdn-icons-png.flaticon.com/512/561/561127.png"
                alt="Send"
                style={{ width: "20px", height: "20px", marginRight: "8px" }}
              />
              Envoyer
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer style={styles.footer}>
        <div style={styles.footerContainer}>
          <div style={styles.footerContent}>
            <div style={styles.footerSection}>
              <h4 style={styles.footerTitle}>DataVisuals</h4>
              <p style={{ color: "#94a3b8", lineHeight: "1.6" }}>
                Plateforme de visualisation de données B2B/B2C moderne qui
                transforme vos données en insights business ( fichiers CSV
                transform en Dashboard ).
              </p>
            </div>
            <div style={styles.footerSection}>
              <h4 style={styles.footerTitle}>📊Dashboards</h4>
              <ul style={styles.footerLinks}>
                <li>
                  <a href="/stab2b" style={styles.footerLink}>
                    Dashboard B2B
                  </a>
                </li>
                <li>
                  <a href="/stab2c" style={styles.footerLink}>
                    Dashboard B2C
                  </a>
                </li>
              </ul>
            </div>
            <div style={styles.footerSection}>
              <h4 style={styles.footerTitle}>Support</h4>
              <ul style={styles.footerLinks}>
                <li>
                  <a href="/docs" style={styles.footerLink}>
                    Documentation
                  </a>
                </li>
                <li>
                  <a href="/support" style={styles.footerLink}>
                    Centre d'aide
                  </a>
                </li>
                <li>
                  <a href="#contact" style={styles.footerLink}>
                    Contact
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div style={styles.footerBottom}>
            <p>&copy; 2025 DataVisuals . Tous les droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Homepage;

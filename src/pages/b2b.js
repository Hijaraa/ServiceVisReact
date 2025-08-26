import React, { useState, useEffect } from "react";
import Navbar from "./nav";

const B2BDashboard = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [error, setError] = useState("");
  const [dashboardData, setDashboardData] = useState(null);
  const [charts, setCharts] = useState({});
  const [loading, setLoading] = useState(false);

  const API_BASE = "http://localhost:5001";

  // Upload du fichier CSV
  const handleFileUpload = async () => {
    if (!file) {
      setError("Veuillez sélectionner un fichier CSV");
      return;
    }

    setUploading(true);
    setError("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${API_BASE}/upload`, {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        setUploaded(true);
        setError("");
        loadDashboardData();
      } else {
        setError(result.error || "Erreur lors de l'upload");
      }
    } catch (err) {
      setError("Erreur de connexion à l'API");
    } finally {
      setUploading(false);
    }
  };

  // Charger les données du dashboard
  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/charts/dashboard-summary`);
      const data = await response.json();
      setDashboardData(data);
      loadCharts();
    } catch (err) {
      setError("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  // Charger tous les graphiques
  const loadCharts = async () => {
    const chartEndpoints = [
      { key: "categoriesPie", url: "/api/charts/categories-pie?limit=8" },
      { key: "citiesBar", url: "/api/charts/top-cities-bar?limit=10" },
      { key: "scoresPie", url: "/api/charts/score-categories-pie" },
      { key: "ratingsBar", url: "/api/charts/ratings-distribution-bar" },
      // 🆕 NOUVEAUX CHARTS CRÉATIFS
      { key: "maturityBubble", url: "/api/charts/business-maturity-bubble" },
      { key: "marketDonut", url: "/api/charts/market-share-donut?limit=6" },
      {
        key: "performanceMatrix",
        url: "/api/charts/performance-matrix?city_limit=8&category_limit=6",
      },
      { key: "growthFunnel", url: "/api/charts/growth-potential-funnel" },
      {
        key: "competitiveTreemap",
        url: "/api/charts/competitive-landscape-treemap",
      },
      { key: "evolutionArea", url: "/api/charts/market-evolution-area" },
      {
        key: "qualityQuadrant",
        url: "/api/charts/quality-vs-popularity-quadrant",
      },
    ];

    const chartData = {};

    for (const chart of chartEndpoints) {
      try {
        const response = await fetch(`${API_BASE}${chart.url}`);
        chartData[chart.key] = await response.json();
      } catch (err) {
        console.error(`Erreur chargement ${chart.key}:`, err);
      }
    }

    setCharts(chartData);
  };

  // Vérifier si l'API est disponible au chargement
  useEffect(() => {
    const checkAPI = async () => {
      try {
        const response = await fetch(`${API_BASE}/`);
        const data = await response.json();
        if (data.total_companies > 0) {
          setUploaded(true);
          loadDashboardData();
        }
      } catch (err) {
        console.log("API non disponible ou pas de données");
      }
    };
    checkAPI();
  }, []);

  // Composant KPI Card
  const KPICard = ({ title, value, subtitle, color = "#758aa1ff" }) => (
    <div style={styles.kpiCard}>
      <div style={styles.kpiTitle}>{title}</div>
      <div style={{ ...styles.kpiValue, color: color }}>{value}</div>
      {subtitle && <div style={styles.kpiSubtitle}>{subtitle}</div>}
    </div>
  );

  // Composant Simple Bar Chart
  const SimpleBarChart = ({ data, title }) => {
    if (!data || !data.data)
      return <div style={styles.noData}>Pas de données</div>;

    const maxValue = Math.max(...data.data.values);

    return (
      <div style={styles.chartCard}>
        <h3 style={styles.chartTitle}>{title}</h3>
        <div style={styles.chartContent}>
          {data.data.labels.slice(0, 8).map((label, index) => {
            const value = data.data.values[index];
            const percentage = (value / maxValue) * 100;

            return (
              <div key={index} style={styles.barItem}>
                <div style={styles.barLabel} title={label}>
                  {label}
                </div>
                <div style={styles.barContainer}>
                  <div
                    style={{
                      ...styles.barFill,
                      width: `${percentage}%`,
                    }}
                  />
                  <span style={styles.barValue}>{value}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };
  // Composant Vertical Bar Chart pour Top Villes
  const VerticalBarChart = ({ data, title }) => {
    if (!data || !data.data)
      return <div style={styles.noData}>Pas de données</div>;

    const maxValue = Math.max(...data.data.values);

    return (
      <div style={styles.chartCard}>
        <h3 style={styles.chartTitle}>{title}</h3>
        <div style={styles.verticalChartContent}>
          {data.data.labels.slice(0, 8).map((label, index) => {
            const value = data.data.values[index];
            const percentage = (value / maxValue) * 100;

            return (
              <div key={index} style={styles.verticalBarItem}>
                <div style={styles.verticalBarContainer}>
                  <div
                    style={{
                      ...styles.verticalBarFill,
                      height: `${percentage}%`,
                    }}
                  />
                  <span style={styles.verticalBarValue}>{value}</span>
                </div>
                <div style={styles.verticalBarLabel} title={label}>
                  {label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Composant Simple Pie Chart
  const SimplePieChart = ({ data, title }) => {
    if (!data || !data.data)
      return <div style={styles.noData}>Pas de données</div>;

    const colors = [
      "#261b66ff",
      "#116324ff",
      "#a88012ff",
      "#6b1441ff",
      "#224761ff",
      "#67360eff",
      "#1a664bff",
      "#676d71ff",
    ];

    return (
      <div style={styles.chartCard}>
        <h3 style={styles.chartTitle}>{title}</h3>
        <div style={styles.pieContent}>
          <div style={styles.pieLegend}>
            {data.data.labels.slice(0, 6).map((label, index) => (
              <div key={index} style={styles.pieItem}>
                <div
                  style={{
                    ...styles.pieColor,
                    backgroundColor: colors[index % colors.length],
                  }}
                />
                <span style={styles.pieLabel} title={label}>
                  {label}
                </span>
                <span style={styles.pieValue}>
                  {data.percentages
                    ? `${data.percentages[index]}%`
                    : data.data.values[index]}
                </span>
              </div>
            ))}
          </div>
          <div style={styles.pieChart}>
            <svg
              width="120"
              height="120"
              viewBox="0 0 42 42"
              style={styles.pieSvg}
            >
              {data.data.values.slice(0, 6).map((value, index) => {
                const total =
                  data.data.total ||
                  data.data.values.reduce((a, b) => a + b, 0);
                const percentage = (value / total) * 100;
                const strokeDasharray = `${percentage} ${100 - percentage}`;
                const rotation = data.data.values
                  .slice(0, index)
                  .reduce((acc, val) => acc + (val / total) * 100, 0);

                return (
                  <circle
                    key={index}
                    cx="21"
                    cy="21"
                    r="15.915494309189533"
                    fill="transparent"
                    stroke={colors[index % colors.length]}
                    strokeWidth="3"
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={-rotation}
                    transform="rotate(-90 21 21)"
                  />
                );
              })}
            </svg>
          </div>
        </div>
      </div>
    );
  };
  // Composant Bubble Chart
  const BubbleChart = ({ data, title }) => {
    if (!data || !data.data || !data.data.bubbles)
      return <div style={styles.noData}>Pas de données</div>;

    const bubbles = data.data.bubbles.slice(0, 20); // Limiter pour l'affichage
    const maxSize = Math.max(...bubbles.map((b) => b.size));

    return (
      <div style={styles.chartCard}>
        <h3 style={styles.chartTitle}>{title}</h3>
        <div style={styles.bubbleContainer}>
          <svg width="100%" height="300" viewBox="0 0 400 250">
            {bubbles.map((bubble, index) => {
              const x = (bubble.x / 5) * 350 + 25; // Scale rating 0-5 to width
              const y = 225 - (bubble.y / 100) * 200; // Scale score 0-100 to height
              const radius = Math.max((bubble.size / maxSize) * 15, 3);
              const color = `hsl(${(bubble.y / 100) * 120}, 70%, 50%)`; // Color by score

              return (
                <g key={index}>
                  <circle
                    cx={x}
                    cy={y}
                    r={radius}
                    fill={color}
                    fillOpacity="0.7"
                    stroke="#fff"
                    strokeWidth="1"
                  />
                  <title>{`${bubble.name}\nRating: ${bubble.x}\nScore: ${bubble.y}\nReviews: ${bubble.reviews}`}</title>
                </g>
              );
            })}
            {/* Axes */}
            <line
              x1="25"
              y1="225"
              x2="375"
              y2="225"
              stroke="#ccc"
              strokeWidth="1"
            />
            <line
              x1="25"
              y1="25"
              x2="25"
              y2="225"
              stroke="#ccc"
              strokeWidth="1"
            />
            <text x="200" y="245" textAnchor="middle" fontSize="12" fill="#666">
              Rating
            </text>
            <text
              x="15"
              y="130"
              textAnchor="middle"
              fontSize="12"
              fill="#666"
              transform="rotate(-90, 15, 130)"
            >
              Score
            </text>
          </svg>
        </div>
        <div style={styles.bubbleLegend}>
          <small>
            💡 Taille = Nombre de reviews | Couleur = Score de qualité
          </small>
        </div>
      </div>
    );
  };

  // Composant Donut Chart Avancé
  const DonutChart = ({ data, title }) => {
    if (!data || !data.data || !data.data.segments)
      return <div style={styles.noData}>Pas de données</div>;

    const colors = [
      "#3336e2ff",
      "#8e8cceff",
      "#82be70ff",
      "#f83447dc",
      "#834ee6ff",
      "#7524e6ff",
      "#21a8f7ff",
      "#8394a5ff",
    ];
    const segments = data.data.segments.slice(0, 6);

    return (
      <div style={styles.chartCard}>
        <h3 style={styles.chartTitle}>{title}</h3>
        <div style={styles.donutContent}>
          <div style={styles.donutChart}>
            <svg width="160" height="160" viewBox="0 0 42 42">
              {segments.map((segment, index) => {
                const percentage = segment.percentage;
                const strokeDasharray = `${percentage} ${100 - percentage}`;
                const rotation = segments
                  .slice(0, index)
                  .reduce((acc, seg) => acc + seg.percentage, 0);

                return (
                  <circle
                    key={index}
                    cx="21"
                    cy="21"
                    r="15.915494309189533"
                    fill="transparent"
                    stroke={colors[index % colors.length]}
                    strokeWidth="4"
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={-rotation}
                    transform="rotate(-90 21 21)"
                  />
                );
              })}
              <text
                x="21"
                y="18"
                textAnchor="middle"
                fontSize="6"
                fill="#333"
                fontWeight="bold"
              >
                {data.data.total}
              </text>
              <text x="21" y="25" textAnchor="middle" fontSize="3" fill="#666">
                Total
              </text>
            </svg>
          </div>
          <div style={styles.donutLegend}>
            {segments.map((segment, index) => (
              <div key={index} style={styles.donutItem}>
                <div
                  style={{
                    ...styles.pieColor,
                    backgroundColor: colors[index % colors.length],
                  }}
                />
                <div style={styles.donutItemContent}>
                  <div style={styles.donutLabel} title={segment.label}>
                    {segment.label}
                  </div>
                  <div style={styles.donutMetrics}>
                    <span style={styles.donutValue}>{segment.value}</span>
                    <span style={styles.donutPercentage}>
                      ({segment.percentage}%)
                    </span>
                  </div>
                  {segment.avg_score !== "N/A" && (
                    <div style={styles.donutSubMetric}>
                      Score: {segment.avg_score} | Rating: {segment.avg_rating}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // Composant Matrix Heatmap
  const MatrixChart = ({ data, title }) => {
    if (!data || !data.data || !data.data.matrix)
      return <div style={styles.noData}>Pas de données</div>;

    const matrix = data.data.matrix;
    const maxValue = Math.max(...matrix.map((m) => m.value));

    return (
      <div style={styles.chartCard}>
        <h3 style={styles.chartTitle}>{title}</h3>
        <div style={styles.matrixContainer}>
          <div style={styles.matrixGrid}>
            {data.data.y_labels.map((yLabel, y) => (
              <div key={y} style={styles.matrixRow}>
                <div style={styles.matrixYLabel}>{yLabel}</div>
                {data.data.x_labels.map((xLabel, x) => {
                  const cell = matrix.find((m) => m.x === x && m.y === y);
                  const intensity = cell ? cell.value / maxValue : 0;
                  const color = cell
                    ? `rgba(0, 123, 255, ${intensity})`
                    : "#f8f9fa";

                  return (
                    <div
                      key={x}
                      style={{
                        ...styles.matrixCell,
                        backgroundColor: color,
                      }}
                      title={
                        cell
                          ? `${cell.city} - ${cell.category}\nScore: ${cell.value}\nEntreprises: ${cell.count}`
                          : "Pas de données"
                      }
                    >
                      {cell ? cell.value : ""}
                    </div>
                  );
                })}
              </div>
            ))}
            <div style={styles.matrixXLabels}>
              <div style={styles.matrixYLabel}></div>
              {data.data.x_labels.map((label, index) => (
                <div key={index} style={styles.matrixXLabel} title={label}>
                  {label.substring(0, 8)}...
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Composant Funnel Chart
  const FunnelChart = ({ data, title }) => {
    if (!data || !data.data || !data.data.stages)
      return <div style={styles.noData}>Pas de données</div>;

    const stages = data.data.stages;
    const maxValue = Math.max(...stages.map((s) => s.value));

    return (
      <div style={styles.chartCard}>
        <h3 style={styles.chartTitle}>{title}</h3>
        <div style={styles.funnelContainer}>
          {stages.map((stage, index) => {
            const width = (stage.value / maxValue) * 100;
            return (
              <div key={index} style={styles.funnelStage}>
                <div style={styles.funnelStageInfo}>
                  <span style={styles.funnelLabel}>{stage.label}</span>
                  <span style={styles.funnelValue}>
                    {stage.value} ({stage.percentage}%)
                  </span>
                </div>
                <div style={styles.funnelBar}>
                  <div
                    style={{
                      ...styles.funnelBarFill,
                      width: `${width}%`,
                      backgroundColor: stage.color || "#007bff",
                    }}
                  />
                </div>
                {stage.avg_rating !== "N/A" && (
                  <div style={styles.funnelSubInfo}>
                    Rating: {stage.avg_rating} | Reviews: {stage.avg_reviews}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Composant Quadrant Chart
  const QuadrantChart = ({ data, title }) => {
    if (!data || !data.data || !data.data.quadrants)
      return <div style={styles.noData}>Pas de données</div>;

    const quadrants = data.data.quadrants;
    const colors = {
      stars: "#28a745",
      hidden_gems: "#6f42c1",
      popular: "#ffc107",
      laggards: "#dc3545",
    };

    return (
      <div style={styles.chartCard}>
        <h3 style={styles.chartTitle}>{title}</h3>
        <div style={styles.quadrantContainer}>
          <svg width="100%" height="280" viewBox="0 0 320 250">
            {/* Grid lines */}
            <line
              x1="160"
              y1="25"
              x2="160"
              y2="225"
              stroke="#ddd"
              strokeWidth="1"
            />
            <line
              x1="25"
              y1="125"
              x2="295"
              y2="125"
              stroke="#ddd"
              strokeWidth="1"
            />

            {/* Quadrant labels */}
            <text x="227" y="45" fontSize="10" fill="#28a745" fontWeight="bold">
              ⭐ Stars
            </text>
            <text x="50" y="45" fontSize="10" fill="#6f42c1" fontWeight="bold">
              💎 Hidden Gems
            </text>
            <text
              x="227"
              y="210"
              fontSize="10"
              fill="#ffc107"
              fontWeight="bold"
            >
              📈 Popular
            </text>
            <text x="50" y="210" fontSize="10" fill="#dc3545" fontWeight="bold">
              📉 Laggards
            </text>

            {/* Points */}
            {Object.entries(quadrants).map(([quadrant, points]) =>
              points.slice(0, 15).map((point, index) => {
                const x = Math.min(
                  Math.max((point.reviews / 1000) * 135 + 25, 25),
                  295
                );
                const y = Math.min(
                  Math.max(225 - (point.score / 100) * 200, 25),
                  225
                );

                return (
                  <circle
                    key={`${quadrant}-${index}`}
                    cx={x}
                    cy={y}
                    r="3"
                    fill={colors[quadrant]}
                    fillOpacity="0.7"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <title>{`${point.name}\nScore: ${point.score}\nReviews: ${point.reviews}\nVille: ${point.city}`}</title>
                  </circle>
                );
              })
            )}

            {/* Axes labels */}
            <text x="160" y="245" textAnchor="middle" fontSize="11" fill="#666">
              Reviews (Popularité)
            </text>
            <text
              x="15"
              y="130"
              textAnchor="middle"
              fontSize="11"
              fill="#666"
              transform="rotate(-90, 15, 130)"
            >
              Score
            </text>
          </svg>

          <div style={styles.quadrantLegend}>
            {Object.entries(data.counts).map(([key, count]) => (
              <div key={key} style={styles.quadrantLegendItem}>
                <div
                  style={{ ...styles.pieColor, backgroundColor: colors[key] }}
                />
                <span>
                  {data.data.labels[key]}: {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // Styles CSS
  // 🎨 OBJET STYLES COMPLET POUR LE DASHBOARD B2B
  const styles = {
    // === STYLES GÉNÉRAUX ===
    container: {
      fontFamily: "Arial, sans-serif",
      backgroundColor: "#f8f9fa",
      minHeight: "100vh",
      margin: 0,
      padding: 0,
    },
    header: {
      backgroundColor: "white",
      borderBottom: "1px solid #e0e0e0",
      marginBottom: "50px",
      marginTop: "5px",
      padding: "20px 0",
      boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
    },
    headerContent: {
      maxWidth: "1200px",
      margin: "0 auto",
      marginBottom: "30px",
      padding: "0 20px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    },
    title: {
      fontSize: "32px",
      fontWeight: "bold",
      color: "#1c0b8cff",
      margin: 0,
      display: "flex",
      alignItems: "center",
      gap: "12px",
      textShadow: "1px 1px 2px rgba(0,0,0,0.1)",
    },
    icon: {
      width: "40px",
      height: "40px",
    },
    statusBadge: {
      isplay: "flex",
      alignItems: "center",
      gap: "8px",
      backgroundColor: "#e6f4ea",
      color: "#2e7d32",
      fontSize: "14px",
      fontWeight: "600",
      padding: "6px 12px",
      borderRadius: "20px",
      boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
    },
    main: {
      maxWidth: "1200px",
      margin: "0 auto",
      padding: "0 20px",
    },

    // === SECTION UPLOAD ===
    uploadSection: {
      background: "linear-gradient(135deg, #3d348dff 5%, #707a8dff)",
      borderRadius: "16px",
      padding: "40px",
      textAlign: "center",
      marginBottom: "30px",
      boxShadow: "0 6px 16px rgba(0,0,0,0.08)",
      transition: "transform 0.3s ease, box-shadow 0.3s ease",
    },
    uploadTitle: {
      fontSize: "22px",
      fontWeight: "700",
      color: "#fbfdffff",
      marginBottom: "12px",
      letterSpacing: "0.5px",
    },
    uploadDescription: {
      color: "#ffffffff",
      fontSize: "15px",
      marginBottom: "24px",
      lineHeight: "1.5",
    },

    fileInput: {
      marginBottom: "20px",
      padding: "10px",
      border: "1px solid #d1d5db",
      borderRadius: "8px",
      width: "300px",
      maxWidth: "100%",
      fontSize: "14px",
      color: "#374151",
      backgroundColor: "rgba(255,255,255,0.1)",
      boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
    },

    fileName: {
      fontSize: "14px",
      color: "#dfe4efff",
      marginBottom: "18px",
      fontStyle: "italic",
      backgroundColor: "rgba(255,255,255,0.1)",
      padding: "8px 16px",
      borderRadius: "20px",
      display: "inline-block",
    },

    // === BUTTONS ===
    button: {
      background: "linear-gradient(90deg, #3b82f6, #2563eb)",
      color: "white",
      padding: "12px 28px",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
      fontSize: "16px",
      fontWeight: "600",
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
      boxShadow: "0 4px 10px rgba(59,130,246,0.3)",
      transition: "background 0.3s ease, transform 0.2s ease",
    },
    buttonHover: {
      background: "linear-gradient(90deg, #2563eb, #1d4ed8)",
      transform: "translateY(-2px)",
    },
    buttonSecondary: {
      backgroundColor: "#6b7280",
      text: "bold",
      color: "white",
      padding: "10px 12px",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
      fontSize: "14px",
      fontWeight: "500",
      marginTop: "50px",
      transition: "background 0.3s ease",
    },
    buttonSecondaryHover: {
      backgroundColor: "#4b5563",
    },

    // === MESSAGES D'ÉTAT ===
    error: {
      color: "#ce747dff",
      backgroundColor: "#cacae4ff",
      border: "1px solid #cacae4ff",
      padding: "12px",
      borderRadius: "6px",
      marginTop: "15px",
      display: "flex",
      alignItems: "center",
      gap: "8px",
    },
    loading: {
      textAlign: "center",
      padding: "40px",
      fontSize: "16px",
      color: "#666",
    },
    noData: {
      color: "#666",
      fontStyle: "italic",
      textAlign: "center",
      padding: "20px",
    },

    // === KPI CARDS ===
    kpiGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
      gap: "20px",
      marginBottom: "30px",
    },
    kpiCard: {
      backgroundColor: "white",
      padding: "24px",
      borderRadius: "12px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
      textAlign: "center",
      border: "1px solid #e0e0e0",
    },
    kpiTitle: {
      fontSize: "14px",
      color: "#666",
      marginBottom: "8px",
      fontWeight: "500",
    },
    kpiValue: {
      fontSize: "32px",
      fontWeight: "bold",
      marginBottom: "4px",
    },
    kpiSubtitle: {
      fontSize: "12px",
      color: "#888",
    },

    // === GRILLE DES GRAPHIQUES ===
    chartsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
      gap: "20px",
      marginBottom: "30px",
    },
    chartCard: {
      backgroundColor: "white",
      padding: "24px",
      borderRadius: "12px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
      border: "1px solid #e0e0e0",
    },
    chartTitle: {
      fontSize: "18px",
      fontWeight: "600",
      marginBottom: "20px",
      color: "#333",
    },
    chartContent: {
      display: "flex",
      flexDirection: "column",
      gap: "12px",
    },

    // === BAR CHARTS ===
    barItem: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
    },
    barLabel: {
      width: "100px",
      fontSize: "12px",
      color: "#666",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      flexShrink: 0,
    },
    barContainer: {
      flex: 1,
      height: "20px",
      backgroundColor: "#f0f0f0",
      borderRadius: "10px",
      position: "relative",
      display: "flex",
      alignItems: "center",
    },
    barFill: {
      height: "100%",
      backgroundColor: " #2a1fbbff",
      borderRadius: "10px",
      transition: "width 0.5s ease",
      minWidth: "2px",
      position: "relative",
    },
    barValue: {
      position: "absolute",
      right: "8px",
      fontSize: "12px",
      fontWeight: "600",
      color: "#333",
    },

    // Add these new styles for vertical bars:
    verticalChartContent: {
      display: "flex",
      alignItems: "flex-end",
      justifyContent: "space-around",
      gap: "2px",
      height: "220px",
      padding: "20px 10px 10px 10px",
      borderBottom: "2px solid #e0e0e0",
      borderLeft: "2px solid #e0e0e0",
      marginBottom: "10px",
    },
    verticalBarItem: {
      display: "grid",
      flexDirection: "column",
      alignItems: "center",
      flex: 1,
      maxWidth: "60px",
    },
    verticalBarContainer: {
      width: "28px",
      height: "180px",
      backgroundColor: "#f0f0f0",
      borderRadius: "4px 4px 0 0",
      position: "relative",
      display: "flex",
      flexDirection: "column",
      justifyContent: "flex-end",
      marginBottom: "8px",
    },
    verticalBarFill: {
      width: "100%",
      backgroundColor: "#2a1fbbff",
      borderRadius: "4px 4px 0 0",
      transition: "height 0.8s ease",
      minHeight: "4px",
      position: "relative",
    },
    verticalBarValue: {
      position: "absolute",
      top: "-25px",
      left: "50%",
      transform: "translateX(-50%)",
      fontSize: "10px",
      fontWeight: "600",
      color: "#333",
      backgroundColor: "white",
      padding: "2px 4px",
      borderRadius: "4px",
      boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
      whiteSpace: "nowrap",
    },
    verticalBarLabel: {
      fontSize: "11px",
      color: "#666",
      textAlign: "center",
      transform: "rotate(-45deg)",
      transformOrigin: "center",
      width: "50px",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      marginTop: "15px",
    },
    // === PIE CHARTS ===
    pieContent: {
      display: "grid",
      gridTemplateColumns: "1fr auto",
      gap: "20px",
      alignItems: "center",
    },
    pieLegend: {
      display: "flex",
      flexDirection: "column",
      gap: "8px",
    },
    pieItem: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
    },
    pieColor: {
      width: "12px",
      height: "12px",
      borderRadius: "50%",
      flexShrink: 0,
    },
    pieLabel: {
      fontSize: "12px",
      color: "#666",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      flex: 1,
    },
    pieValue: {
      fontSize: "12px",
      fontWeight: "600",
      color: "#333",
      minWidth: "40px",
      textAlign: "right",
    },
    pieChart: {
      display: "flex",
      justifyContent: "center",
    },
    pieSvg: {
      transform: "rotate(-90deg)",
    },

    // === BUBBLE CHART ===
    bubbleContainer: {
      width: "100%",
      marginBottom: "10px",
    },
    bubbleLegend: {
      textAlign: "center",
      color: "#666",
      fontSize: "11px",
    },

    // === DONUT CHART ===
    donutContent: {
      display: "flex",
      alignItems: "center",
      gap: "20px",
    },
    donutChart: {
      flexShrink: 0,
    },
    donutLegend: {
      flex: 1,
      display: "flex",
      flexDirection: "column",
      gap: "8px",
    },
    donutItem: {
      display: "flex",
      alignItems: "flex-start",
      gap: "8px",
    },
    donutItemContent: {
      flex: 1,
    },
    donutLabel: {
      fontSize: "12px",
      fontWeight: "600",
      color: "#333",
      marginBottom: "2px",
    },
    donutMetrics: {
      display: "flex",
      gap: "6px",
      marginBottom: "2px",
    },
    donutValue: {
      fontSize: "12px",
      fontWeight: "bold",
      color: "#007bff",
    },
    donutPercentage: {
      fontSize: "11px",
      color: "#666",
    },
    donutSubMetric: {
      fontSize: "10px",
      color: "#888",
    },

    // === MATRIX CHART ===
    matrixContainer: {
      overflowX: "auto",
    },
    matrixGrid: {
      display: "flex",
      flexDirection: "column",
      minWidth: "400px",
    },
    matrixRow: {
      display: "flex",
      alignItems: "center",
    },
    matrixYLabel: {
      width: "80px",
      fontSize: "10px",
      color: "#666",
      textAlign: "right",
      paddingRight: "8px",
      flexShrink: 0,
    },
    matrixCell: {
      width: "40px",
      height: "30px",
      border: "1px solid #eee",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "9px",
      fontWeight: "bold",
      color: "#333",
      cursor: "pointer",
    },
    matrixXLabels: {
      display: "flex",
      alignItems: "center",
      marginTop: "5px",
    },
    matrixXLabel: {
      width: "40px",
      fontSize: "8px",
      color: "#666",
      textAlign: "center",
      transform: "rotate(-45deg)",
      transformOrigin: "center",
      height: "30px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },

    // === FUNNEL CHART ===
    funnelContainer: {
      display: "flex",
      flexDirection: "column",
      gap: "12px",
    },
    funnelStage: {
      display: "flex",
      flexDirection: "column",
      gap: "4px",
    },
    funnelStageInfo: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    },
    funnelLabel: {
      fontSize: "12px",
      fontWeight: "600",
      color: "#333",
    },
    funnelValue: {
      fontSize: "12px",
      fontWeight: "bold",
      color: "#007bff",
    },
    funnelBar: {
      height: "20px",
      backgroundColor: "#f0f0f0",
      borderRadius: "10px",
      overflow: "hidden",
    },
    funnelBarFill: {
      height: "100%",
      borderRadius: "10px",
      transition: "width 0.5s ease",
    },
    funnelSubInfo: {
      fontSize: "10px",
      color: "#666",
    },

    // === QUADRANT CHART ===
    quadrantContainer: {
      display: "flex",
      flexDirection: "column",
      gap: "10px",
    },
    quadrantLegend: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "8px",
      fontSize: "11px",
    },
    quadrantLegendItem: {
      display: "flex",
      alignItems: "center",
      gap: "6px",
    },

    // === DATA QUALITY SECTION ===
    dataQuality: {
      backgroundColor: "white",
      padding: "24px",
      borderRadius: "12px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
      border: "1px solid #e0e0e0",
      marginBottom: "30px",
    },
    dataQualityTitle: {
      fontSize: "18px",
      fontWeight: "600",
      marginBottom: "20px",
      color: "#333",
      display: "flex",
      alignItems: "center",
      gap: "8px",
    },
    dataQualityGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
      gap: "20px",
    },
    dataQualityItem: {
      textAlign: "center",
    },
    dataQualityValue: {
      fontSize: "24px",
      fontWeight: "bold",
      marginBottom: "4px",
    },
    dataQualityLabel: {
      fontSize: "12px",
      color: "#666",
    },

    // === SECTION RESET ===
    resetSection: {
      textAlign: "center",
      marginTop: "30px",
    },
  };
  return (
    <div style={styles.container}>
      {/* Header */}
      <Navbar />

      <div style={styles.header}></div>

      <div style={styles.main}>
        <div style={styles.headerContent}>
          <h1 style={styles.title}> Dashboard B2B - Business to Business </h1>
          {uploaded && <div style={styles.statusBadge}> Données chargées</div>}
        </div>
        {/* Section Upload */}
        {!uploaded && (
          <div style={styles.uploadSection}>
            <h3 style={styles.uploadTitle}>📤Uploader votre fichier CSV B2B</h3>
            <p style={styles.uploadDescription}>
              Sélectionnez un fichier CSV contenant les données des entreprises
            </p>

            <div>
              <input
                type="file"
                accept=".csv"
                onChange={(e) => setFile(e.target.files[0])}
                style={styles.fileInput}
              />

              {file && (
                <div style={styles.fileName}>
                  Fichier sélectionné: <strong>{file.name}</strong>
                </div>
              )}

              <button
                onClick={handleFileUpload}
                disabled={!file || uploading}
                style={{
                  ...styles.button,
                  ...(!file || uploading ? styles.buttonDisabled : {}),
                }}
              >
                {uploading ? " Upload en cours..." : " Uploader et Analyser"}
              </button>
            </div>

            {error && <div style={styles.error}>⚠️ {error}</div>}
          </div>
        )}
        {/* Dashboard Content */}
        {uploaded && (
          <>
            {loading ? (
              <div style={styles.loading}> Chargement des données...</div>
            ) : (
              <>
                {/* KPIs */}
                {dashboardData && (
                  <div style={styles.kpiGrid}>
                    <KPICard
                      title="Total Entreprises"
                      value={
                        dashboardData.kpis.total_companies?.toLocaleString() ||
                        "N/A"
                      }
                      subtitle="entreprises analysées"
                      color="#007bff"
                    />
                    <KPICard
                      title="Rating Moyen"
                      value={dashboardData.kpis.avg_rating || "N/A"}
                      subtitle="sur 5 étoiles"
                      color="#ffc107"
                    />
                    <KPICard
                      title="Score Moyen"
                      value={dashboardData.kpis.avg_score || "N/A"}
                      subtitle="score de qualité"
                      color="#28a745"
                    />
                    <KPICard
                      title="Villes Uniques"
                      value={dashboardData.kpis.unique_cities || "N/A"}
                      subtitle="zones géographiques"
                      color="#6f42c1"
                    />
                  </div>
                )}

                {/* Charts Grid */}
                {/* Dans votre JSX, remplacez la section Charts Grid par : */}
                <div style={styles.chartsGrid}>
                  {/* Charts existants */}
                  {charts.categoriesPie && (
                    <SimplePieChart
                      data={charts.categoriesPie}
                      title=" Distribution par Catégories"
                    />
                  )}

                  {charts.scoresPie && (
                    <SimplePieChart
                      data={charts.scoresPie}
                      title=" Qualité des Entreprises"
                    />
                  )}

                  {/* {charts.citiesBar && (
                    <SimpleBarChart
                      data={charts.citiesBar}
                      title=" Top Villes"
                    />
                  )} */}

                  {charts.citiesBar && (
                    <VerticalBarChart
                      data={charts.citiesBar}
                      title=" Top Villes"
                    />
                  )}

                  {charts.ratingsBar && (
                    <SimpleBarChart
                      data={charts.ratingsBar}
                      title=" Distribution des Ratings"
                    />
                  )}

                  {/* 🆕 NOUVEAUX CHARTS CRÉATIFS */}
                  {charts.maturityBubble && (
                    <BubbleChart
                      data={charts.maturityBubble}
                      title=" Maturité des Entreprises"
                    />
                  )}

                  {charts.marketDonut && (
                    <DonutChart
                      data={charts.marketDonut}
                      title=" Parts de Marché Détaillées"
                    />
                  )}

                  {/**  {charts.performanceMatrix && (
                    <MatrixChart
                      data={charts.performanceMatrix}
                      title=" Performance par Zone/Secteur"
                    />
                  )}**/}

                  {charts.growthFunnel && (
                    <FunnelChart
                      data={charts.growthFunnel}
                      title=" Potentiel de Croissance"
                    />
                  )}

                  {charts.qualityQuadrant && (
                    <QuadrantChart
                      data={charts.qualityQuadrant}
                      title=" Matrice Qualité vs Popularité"
                    />
                  )}
                </div>

                {/* Data Quality Section */}
                {dashboardData && (
                  <div style={styles.dataQuality}>
                    <h3 style={styles.dataQualityTitle}>
                      {
                        <img
                          src="https://cdn-icons-png.flaticon.com/512/8071/8071280.png"
                          alt="Pictogram Icon"
                          style={{
                            width: "38px",
                            height: "38px",
                            marginBottom: "0.5rem",
                          }}
                        />
                      }
                      Qualité des Données
                    </h3>
                    <div style={styles.dataQualityGrid}>
                      <div style={styles.dataQualityItem}>
                        <div
                          style={{
                            ...styles.dataQualityValue,
                            color: "#007bff",
                          }}
                        >
                          {Math.round(
                            (dashboardData.data_quality.companies_with_rating /
                              dashboardData.kpis.total_companies) *
                              100
                          )}
                          %
                        </div>
                        <div style={styles.dataQualityLabel}>Avec Rating</div>
                      </div>
                      <div style={styles.dataQualityItem}>
                        <div
                          style={{
                            ...styles.dataQualityValue,
                            color: "#28a745",
                          }}
                        >
                          {Math.round(
                            (dashboardData.data_quality.companies_with_score /
                              dashboardData.kpis.total_companies) *
                              100
                          )}
                          %
                        </div>
                        <div style={styles.dataQualityLabel}>Avec Score</div>
                      </div>
                      <div style={styles.dataQualityItem}>
                        <div
                          style={{
                            ...styles.dataQualityValue,
                            color: "#6f42c1",
                          }}
                        >
                          {Math.round(
                            (dashboardData.data_quality.companies_with_reviews /
                              dashboardData.kpis.total_companies) *
                              100
                          )}
                          %
                        </div>
                        <div style={styles.dataQualityLabel}>Avec Reviews</div>
                      </div>
                      <div style={styles.dataQualityItem}>
                        <div
                          style={{
                            ...styles.dataQualityValue,
                            color: "#fd7e14",
                          }}
                        >
                          {Math.round(
                            (dashboardData.data_quality.companies_with_website /
                              dashboardData.kpis.total_companies) *
                              100
                          )}
                          %
                        </div>
                        <div style={styles.dataQualityLabel}>Avec Website</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Reset Button */}
                <div style={styles.resetSection}>
                  <button
                    onClick={() => {
                      setUploaded(false);
                      setFile(null);
                      setDashboardData(null);
                      setCharts({});
                      setError("");
                    }}
                    style={{
                      ...styles.buttonSecondary,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      lineHeight: "1.2",
                      padding: "8px 12px",
                    }}
                  >
                    <span style={{ marginTop: "-2px" }}>
                      Uploader un nouveau fichier
                    </span>
                    <img
                      src="https://cdn-icons-png.flaticon.com/64/1092/1092220.png"
                      alt="Upload File"
                      style={{
                        width: "24px",
                        height: "24px",
                      }}
                    />
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default B2BDashboard;

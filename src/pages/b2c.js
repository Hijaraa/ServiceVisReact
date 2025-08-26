import React, { useState, useEffect } from "react";
import Navbar from "./nav";

const B2CDashboard = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [error, setError] = useState("");
  const [dashboardData, setDashboardData] = useState(null);
  const [charts, setCharts] = useState({});
  const [loading, setLoading] = useState(false);

  const API_BASE = "http://localhost:5002"; // Port 5001 pour B2C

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

  // Charger tous les graphiques B2C
  const loadCharts = async () => {
    const chartEndpoints = [
      { key: "genderPie", url: "/api/charts/gender-pie" },
      { key: "citiesBar", url: "/api/charts/top-cities-bar?limit=10" },
      { key: "relationshipPie", url: "/api/charts/relationship-pie" },
      { key: "workplacePie", url: "/api/charts/workplace-pie?limit=8" },
      { key: "migrationAnalysis", url: "/api/charts/migration-analysis" },
      { key: "employmentStats", url: "/api/charts/employment-stats" },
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
        if (data.total_clients > 0) {
          setUploaded(true);
          loadDashboardData();
        }
      } catch (err) {
        console.log("API B2C non disponible ou pas de données");
      }
    };
    checkAPI();
  }, []);

  // Composant KPI Card
  const KPICard = ({
    title,
    value,
    subtitle,
    color = "#007bff",
    icon = "*",
  }) => (
    <div style={styles.kpiCard}>
      <div style={styles.kpiHeader}>
        <span style={styles.kpiIcon}>{icon}</span>
        <div style={styles.kpiTitle}>{title}</div>
      </div>
      <div style={{ ...styles.kpiValue, color: color }}>{value}</div>
      {subtitle && <div style={styles.kpiSubtitle}>{subtitle}</div>}
    </div>
  );

  // Composant Simple Bar Chart
  const SimpleBarChart = ({ data, title, icon = "*" }) => {
    if (!data || !data.data)
      return <div style={styles.noData}>Pas de données</div>;

    const maxValue = Math.max(...data.data.values);

    return (
      <div style={styles.chartCard}>
        <h3 style={styles.chartTitle}>
          <span style={styles.chartIcon}>{icon}</span>
          {title}
        </h3>
        <div style={styles.chartContent}>
          {data.data.labels.slice(0, 10).map((label, index) => {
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

  // Composant Simple Pie Chart
  const SimplePieChart = ({ data, title, icon = "*" }) => {
    if (!data || !data.data)
      return <div style={styles.noData}>Pas de données</div>;

    const colors = data.colors || [
      "#007bff",
      "#28a745",
      "#ffc107",
      "#dc3545",
      "#6f42c1",
      "#fd7e14",
      "#20c997",
      "#6c757d",
    ];

    return (
      <div style={styles.chartCard}>
        <h3 style={styles.chartTitle}>
          <span style={styles.chartIcon}>{icon}</span>
          {title}
        </h3>
        <div style={styles.pieContent}>
          <div style={styles.pieLegend}>
            {data.data.labels.slice(0, 8).map((label, index) => (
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
              {data.data.values.slice(0, 8).map((value, index) => {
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

  // Composant Special Stats
  const SpecialStatsCard = ({ data, title, icon = "📈" }) => {
    if (!data) return <div style={styles.noData}>Pas de données</div>;

    return (
      <div style={styles.chartCard}>
        <h3 style={styles.chartTitle}>
          <span style={styles.chartIcon}>{icon}</span>
          {title}
        </h3>
        <div style={styles.specialStatsContent}>
          {data.migration_stats && (
            <div style={styles.statGrid}>
              <div style={styles.statItem}>
                <div style={{ ...styles.statValue, color: "#007bff" }}>
                  {data.migration_stats.internal_migration_rate}%
                </div>
                <div style={styles.statLabel}>Taux de migration interne</div>
              </div>
              <div style={styles.statItem}>
                <div style={{ ...styles.statValue, color: "#28a745" }}>
                  {data.migration_stats.clients_with_hometown_data}
                </div>
                <div style={styles.statLabel}>Clients avec données origine</div>
              </div>
              <div style={styles.statItem}>
                <div style={{ ...styles.statValue, color: "#ffc107" }}>
                  {data.migration_stats.international_migration_rate}%
                </div>
                <div style={styles.statLabel}>Migration internationale</div>
              </div>
            </div>
          )}
          {data.employment_overview && (
            <div style={styles.statGrid}>
              <div style={styles.statItem}>
                <div style={{ ...styles.statValue, color: "#28a745" }}>
                  {data.employment_overview.employment_rate}%
                </div>
                <div style={styles.statLabel}>Taux d'emploi</div>
              </div>
              <div style={styles.statItem}>
                <div style={{ ...styles.statValue, color: "#007bff" }}>
                  {data.employment_overview.employed}
                </div>
                <div style={styles.statLabel}>Clients employés</div>
              </div>
              <div style={styles.statItem}>
                <div style={{ ...styles.statValue, color: "#dc3545" }}>
                  {data.employment_overview.unemployed_or_unspecified}
                </div>
                <div style={styles.statLabel}>Sans emploi spécifié</div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Styles CSS pour B2C
  const styles = {
    container: {
      fontFamily: "Arial, sans-serif",
      backgroundColor: "#f8f8f8ff",
      minHeight: "100vh",
      margin: 0,
      padding: 0,
    },
    header: {
      background: "",
      color: "black",
      padding: "20px 0",
      marginBottom: "0px",
      marginTop: "10px",
    },
    headerContent: {
      maxWidth: "1200px",
      margin: "0 auto",
      padding: "0 20px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "0px",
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
    uploadSection: {
      background: "linear-gradient(135deg, #3d348dff 5%, #707a8dff)",
      color: "white",
      borderRadius: "16px",
      padding: "40px",
      textAlign: "center",
      marginBottom: "30px",
    },
    uploadTitle: {
      fontSize: "24px",
      fontWeight: "600",
      marginBottom: "10px",
    },
    uploadDescription: {
      fontSize: "16px",
      marginBottom: "20px",
      opacity: 0.9,
    },
    fileInput: {
      marginBottom: "20px",
      padding: "12px",
      border: "2px solid rgba(255,255,255,0.3)",
      borderRadius: "8px",
      width: "300px",
      maxWidth: "100%",
      backgroundColor: "rgba(255,255,255,0.1)",
      color: "white",
    },
    fileName: {
      fontSize: "14px",
      marginBottom: "15px",
      backgroundColor: "rgba(255,255,255,0.1)",
      padding: "8px 16px",
      borderRadius: "20px",
      display: "inline-block",
    },
    button: {
      background: "linear-gradient(90deg, #3b82f6, #2563eb)",
      color: "white",
      padding: "14px 28px",
      border: "none",
      borderRadius: "25px",
      cursor: "pointer",
      fontSize: "16px",
      fontWeight: "600",
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
      transition: "transform 0.2s, box-shadow 0.2s",
      boxShadow: "0 4px 15px rgba(102, 126, 234, 0.4)",
    },
    buttonDisabled: {
      background: "#ccc",
      cursor: "not-allowed",
      boxShadow: "none",
    },
    buttonSecondary: {
      background: "linear-gradient(135deg, #afaeb5f7 0%, #9d99c0ff 100%)",
      color: "#333",
      padding: "12px 24px",
      border: "none",
      borderRadius: "20px",
      cursor: "pointer",
      fontSize: "14px",
      fontWeight: "600",
      marginTop: "20px",
    },
    error: {
      color: "#ce747dff",
      backgroundColor: "#cacae4ff",
      border: "1px solid #cacae4ff",
      padding: "12px 16px",
      borderRadius: "8px",
      marginTop: "15px",
      display: "flex",
      alignItems: "center",
      gap: "8px",
    },
    loading: {
      textAlign: "center",
      padding: "40px",
      fontSize: "16px",
      color: "#667eea",
    },
    kpiGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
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
    kpiHeader: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      marginBottom: "12px",
    },
    kpiIcon: {
      fontSize: "20px",
    },
    kpiTitle: {
      fontSize: "14px",
      fontWeight: "500",
      opacity: 0.9,
    },
    kpiValue: {
      fontSize: "32px",
      fontWeight: "bold",
      marginBottom: "4px",
    },
    kpiSubtitle: {
      fontSize: "12px",
      opacity: 0.8,
    },
    chartsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
      gap: "24px",
      marginBottom: "30px",
    },
    chartCard: {
      backgroundColor: "white",
      padding: "24px",
      borderRadius: "16px",
      boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
      border: "1px solid #e8ecef",
      transition: "transform 0.2s, box-shadow 0.2s",
    },
    chartTitle: {
      fontSize: "18px",
      fontWeight: "600",
      marginBottom: "20px",
      color: "#333",
      display: "flex",
      alignItems: "center",
      gap: "8px",
    },
    chartIcon: {
      fontSize: "20px",
    },
    chartContent: {
      display: "flex",
      flexDirection: "column",
      gap: "12px",
    },
    barItem: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
    },
    barLabel: {
      width: "140px",
      fontSize: "12px",
      color: "#666",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      flexShrink: 0,
    },
    barContainer: {
      flex: 1,
      height: "24px",
      backgroundColor: "#f8f9fa",
      borderRadius: "12px",
      position: "relative",
      display: "flex",
      alignItems: "center",
      overflow: "hidden",
    },
    barFill: {
      height: "100%",
      background: "linear-gradient(90deg, #667eea, #764ba2)",
      borderRadius: "12px",
      transition: "width 0.8s ease",
      minWidth: "2px",
    },
    barValue: {
      position: "absolute",
      right: "8px",
      fontSize: "12px",
      fontWeight: "600",
      color: "#333",
    },

    pieContent: {
      display: "grid",
      gridTemplateColumns: "1fr auto",
      gap: "24px",
      alignItems: "center",
    },
    pieLegend: {
      display: "flex",
      flexDirection: "column",
      gap: "10px",
    },
    pieItem: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
    },
    pieColor: {
      width: "14px",
      height: "14px",
      borderRadius: "50%",
      flexShrink: 0,
    },
    pieLabel: {
      fontSize: "13px",
      color: "#666",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      flex: 1,
    },
    pieValue: {
      fontSize: "13px",
      fontWeight: "600",
      color: "#333",
      minWidth: "45px",
      textAlign: "right",
    },
    pieChart: {
      display: "flex",
      justifyContent: "center",
    },
    pieSvg: {
      transform: "rotate(-90deg)",
    },
    specialStatsContent: {
      padding: "10px 0",
    },
    statGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
      gap: "16px",
    },
    statItem: {
      textAlign: "center",
      padding: "16px",
      backgroundColor: "#f8f9fa",
      borderRadius: "12px",
      border: "1px solid #e9ecef",
    },
    statValue: {
      fontSize: "24px",
      fontWeight: "bold",
      marginBottom: "4px",
    },
    statLabel: {
      fontSize: "12px",
      color: "#666",
      lineHeight: 1.3,
    },
    dataQuality: {
      backgroundColor: "white",
      padding: "24px",
      borderRadius: "16px",
      boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
      border: "1px solid #e8ecef",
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
      gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
      gap: "20px",
    },
    dataQualityItem: {
      textAlign: "center",
      padding: "20px",
      backgroundColor: "#f8f9fa",
      borderRadius: "12px",
      border: "1px solid #e9ecef",
    },
    dataQualityValue: {
      fontSize: "28px",
      fontWeight: "bold",
      marginBottom: "8px",
    },
    dataQualityLabel: {
      fontSize: "12px",
      color: "#666",
      lineHeight: 1.3,
    },
    resetSection: {
      textAlign: "center",
      marginTop: "40px",
      padding: "20px",
    },
    noData: {
      color: "#666",
      fontStyle: "italic",
      textAlign: "center",
      padding: "40px",
      backgroundColor: "#f8f9fa",
      borderRadius: "8px",
    },
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <Navbar />

      <div style={styles.header}></div>

      <div style={styles.header}>
        <div style={styles.headerContent}>
          <h1 style={styles.title}>Dashboard B2C - Business to Clients</h1>
          {uploaded && (
            <div style={styles.statusBadge}>
              {dashboardData?.kpis?.total_clients || 0} clients chargés
            </div>
          )}
        </div>
      </div>

      <div style={styles.main}>
        {/* Section Upload */}
        {!uploaded && (
          <div style={styles.uploadSection}>
            <h3 style={styles.uploadTitle}>📤Uploader votre fichier CSV B2C</h3>
            <p style={styles.uploadDescription}>
              Sélectionnez un fichier CSV contenant les données des clients :
            </p>

            <div>
              <input
                type="file"
                accept=".csv"
                onChange={(e) => setFile(e.target.files[0])}
                style={styles.fileInput}
                placeholder="Choisir fichier CSV..."
              />

              {file && <div style={styles.fileName}>📄 {file.name}</div>}

              <button
                onClick={handleFileUpload}
                disabled={!file || uploading}
                style={{
                  ...styles.button,
                  ...(!file || uploading ? styles.buttonDisabled : {}),
                }}
                onMouseEnter={(e) => {
                  if (!(!file || uploading)) {
                    e.target.style.transform = "translateY(-2px)";
                    e.target.style.boxShadow =
                      "0 6px 20px rgba(137, 155, 234, 0.6)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!(!file || uploading)) {
                    e.target.style.transform = "translateY(0)";
                    e.target.style.boxShadow =
                      "0 4px 15px rgba(102, 126, 234, 0.4)";
                  }
                }}
              >
                {uploading ? " Analyse en cours..." : " Analyser "}
              </button>
            </div>

            {error && <div style={styles.error}>⚠️ {error}</div>}
          </div>
        )}

        {/* Dashboard Content */}
        {uploaded && (
          <>
            {loading ? (
              <div style={styles.loading}>
                ⏳ Chargement des analyses clients...
              </div>
            ) : (
              <>
                {/* KPIs B2C */}
                {dashboardData && (
                  <div style={styles.kpiGrid}>
                    <KPICard
                      icon={
                        <img
                          src="https://cdn-icons-png.flaticon.com/512/3126/3126647.png"
                          alt="Total Clients"
                          style={{
                            width: "25px",
                            height: "25px",
                            marginBottom: "0.5rem",
                          }}
                        />
                      }
                      title="Total Clients"
                      value={
                        dashboardData.kpis.total_clients?.toLocaleString() ||
                        "N/A"
                      }
                      subtitle="clients analysés"
                    />
                    <KPICard
                      icon={
                        <img
                          src="https://cdn-icons-png.flaticon.com/512/4994/4994936.png"
                          alt="Suitcase Icon"
                          style={{
                            width: "25px",
                            height: "25px",
                            marginBottom: "0.5rem",
                          }}
                        />
                      }
                      title="Taux d'Emploi"
                      value={`${dashboardData.kpis.employment_rate || 0}%`}
                      subtitle="clients avec emploi"
                    />
                    <KPICard
                      icon={
                        <img
                          src="https://cdn-icons-png.flaticon.com/512/9985/9985768.png"
                          alt="Earth Icon"
                          style={{
                            width: "25px",
                            height: "25px",
                            marginBottom: "0.5rem",
                          }}
                        />
                      }
                      title="Mobilité"
                      value={`${dashboardData.kpis.migration_rate || 0}%`}
                      subtitle="taux de migration"
                    />
                    <KPICard
                      icon="📍"
                      title="Diversité Géo"
                      value={dashboardData.kpis.unique_cities || "N/A"}
                      subtitle="villes différentes"
                    />
                  </div>
                )}

                {/* Charts Grid B2C */}
                <div style={styles.chartsGrid}>
                  {/* Distribution par Genre */}
                  {charts.genderPie && (
                    <SimplePieChart
                      data={charts.genderPie}
                      title="Distribution par Genre"
                      icon={
                        <img
                          src="https://cdn-icons-png.flaticon.com/512/3304/3304289.png"
                          alt="Pictogram Icon"
                          style={{
                            width: "37px",
                            height: "36px",
                            marginBottom: "0.5rem",
                          }}
                        />
                      }
                    />
                  )}

                  {/* Statuts Relationnels */}
                  {charts.relationshipPie && (
                    <SimplePieChart
                      data={charts.relationshipPie}
                      title="Statuts Relationnels"
                      icon={
                        <img
                          src="https://cdn-icons-png.flaticon.com/512/7186/7186802.png"
                          alt="Relationship Icon"
                          style={{
                            width: "30px",
                            height: "30px",
                            marginBottom: "0.5rem",
                          }}
                        />
                      }
                    />
                  )}

                  {/* Top Villes */}
                  {charts.citiesBar && (
                    <SimpleBarChart
                      data={charts.citiesBar}
                      title="Top Villes Clients"
                      icon={
                        <img
                          src="https://cdn-icons-png.flaticon.com/512/2942/2942149.png"
                          alt="Suitcase Icon"
                          style={{
                            width: "35px",
                            height: "35px",
                            marginBottom: "0.5rem",
                          }}
                        />
                      }
                    />
                  )}

                  {/* Lieux de Travail */}
                  {charts.workplacePie && (
                    <SimplePieChart
                      data={charts.workplacePie}
                      title="Lieux de Travail"
                      icon={
                        <img
                          src= "https://cdn-icons-png.flaticon.com/512/9985/9985768.png"
                          alt="Suitcase Icon"
                          style={{
                            width: "35px",
                            height: "35px",
                            marginBottom: "0.5rem",
                          }}
                        />
                      }
                    />
                  )}

                  {/* Analyse Migration */}
                  {charts.migrationAnalysis && (
                    <SpecialStatsCard
                      data={charts.migrationAnalysis}
                      title="Analyse de Migration"
                      icon="✈️"
                    />
                  )}

                  {/* Statistiques Emploi */}
                  {charts.employmentStats && (
                    <SpecialStatsCard
                      data={charts.employmentStats}
                      title="Statistiques d'Emploi"
                       icon={
                        <img
                          src="https://cdn-icons-png.flaticon.com/512/4994/4994936.png"
                          alt="Suitcase Icon"
                          style={{
                            width: "25px",
                            height: "25px",
                            marginBottom: "0.5rem",
                          }}
                        />
                      }
                    />
                  )}
                </div>

                {/* Data Quality Section */}
                {dashboardData && (
                  <div style={styles.dataQuality}>
                    <h3 style={styles.dataQualityTitle}>
                      📋 Complétude des Données Clients
                    </h3>
                    <div style={styles.dataQualityGrid}>
                      <div style={styles.dataQualityItem}>
                        <div
                          style={{
                            ...styles.dataQualityValue,
                            color: "#28a745",
                          }}
                        >
                          {Math.round(
                            (dashboardData.data_quality.clients_with_workplace /
                              dashboardData.kpis.total_clients) *
                              100
                          )}
                          %
                        </div>
                        <div style={styles.dataQualityLabel}>
                          Avec Lieu de Travail
                        </div>
                      </div>
                      <div style={styles.dataQualityItem}>
                        <div
                          style={{
                            ...styles.dataQualityValue,
                            color: "#e91e63",
                          }}
                        >
                          {Math.round(
                            (dashboardData.data_quality
                              .clients_with_relationship_status /
                              dashboardData.kpis.total_clients) *
                              100
                          )}
                          %
                        </div>
                        <div style={styles.dataQualityLabel}>
                          Avec Statut Relationnel
                        </div>
                      </div>
                      <div style={styles.dataQualityItem}>
                        <div
                          style={{
                            ...styles.dataQualityValue,
                            color: "#ff9800",
                          }}
                        >
                          {Math.round(
                            (dashboardData.data_quality.clients_with_hometown /
                              dashboardData.kpis.total_clients) *
                              100
                          )}
                          %
                        </div>
                        <div style={styles.dataQualityLabel}>
                          Avec Ville d'Origine
                        </div>
                      </div>
                      <div style={styles.dataQualityItem}>
                        <div
                          style={{
                            ...styles.dataQualityValue,
                            color: "#2196f3",
                          }}
                        >
                          {Math.round(
                            (dashboardData.data_quality.clients_with_phone /
                              dashboardData.kpis.total_clients) *
                              100
                          )}
                          %
                        </div>
                        <div style={styles.dataQualityLabel}>
                          Avec Téléphone
                        </div>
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

export default B2CDashboard;

/* Interactivitatea dosarului digital */
document.addEventListener("DOMContentLoaded", async () => {
  const $ = selector => document.querySelector(selector);
  const html = (selector, value) => $(selector).innerHTML = value;

  try {
    const response = await fetch("date.json");
    if (!response.ok) throw new Error("date.json nu a putut fi încărcat.");
    const data = await response.json();

    html("#rezumat", data.introducere.rezumat);
    html("#localizare", `<p>${data.localizare.text}</p>`);

    html("#orase", data.orase.map(city => `
      <article class="card">
        <img src="${city.imagine}" alt="Imagine reprezentativă pentru ${city.nume}">
        <h3>${city.nume}</h3>
        <p><strong>Populație metropolitană:</strong> ${city.populatie}</p>
        <p>${city.rol}</p>
      </article>`).join(""));

    html("#infrastructura-content", data.infrastructura.map(item => `
      <article class="card">
        <h3>${item.titlu}</h3>
        <p>${item.text}</p>
      </article>`).join(""));

html("#mediu-content", `
  <table>
    <thead>
      <tr>
        <th>Problemă</th>
        <th>Cauze</th>
        <th>Efecte</th>
        <th>Soluții</th>
        <th>Exemple</th>
        <th>Surse</th>
      </tr>
    </thead>
    <tbody>
      ${data.mediu.map(item => `
        <tr>
          <td>${item.problema}</td>
          <td>${item.cauze}</td>
          <td>${item.efecte}</td>
          <td>${item.solutii}</td>
          <td>${item.exemple}</td>
          <td>${item.surse}</td>
        </tr>
      `).join("")}
    </tbody>
  </table>
`);

    html("#concluzii-content", `<p>${data.concluzii.text}</p>`);

    html("#surse-list", data.surse.map(source =>
      `<li><a href="${source.url}" target="_blank" rel="noopener">
      ${source.nume}</a> — ${source.an}</li>`).join(""));

    html("#tabel-statistici", `
      <table>
        <thead><tr>
          <th>Indicator</th><th>Valoare</th><th>An</th><th>Sursă</th>
        </tr></thead>
        <tbody>${data.statistici.map(row => `
          <tr><td>${row.indicator}</td><td>${row.valoare}</td>
          <td>${row.an}</td><td>${row.sursa}</td></tr>`).join("")}
        </tbody>
      </table>`);

    const map = L.map("map").setView([50.5, 7.5], 5);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      { attribution: "&copy; OpenStreetMap contributors" }).addTo(map);

    const urban = L.layerGroup(), transport = L.layerGroup(),
      polarizare = L.layerGroup();

    data.orase.forEach(city => L.marker(city.coordonate)
      .bindPopup(`<b>${city.nume}</b><br>${city.populatie}<br>${city.rol}`)
      .addTo(urban));

    data.transport.forEach(line => L.polyline(line.coordonate, {
      color: line.tip === "naval" ? "#2196d3" : "#e74c3c",
      weight: 5
    }).bindPopup(line.nume).addTo(transport));

    L.polygon(data.ariaPolarizare, {
      color: "#82b440", fillColor: "#82b440",
      fillOpacity: .28, weight: 2
    }).bindPopup("Aria aproximativă de polarizare").addTo(polarizare);

    urban.addTo(map); transport.addTo(map); polarizare.addTo(map);
    L.control.layers(null, {
      "Nuclee urbane principale": urban,
      "Axe de transport": transport,
      "Aria de polarizare": polarizare
    }).addTo(map);

    const chart = (id, config) => new Chart($(id), config);
const labels = data.grafice.populatie.ani;
/* Graficul evoluției populației */
chart("#populatieChart", {
  type: "line",
  data: {
    labels: labels,
    datasets: [{
      label: "Populație estimată (milioane)",
      data: data.grafice.populatie.valori,
      borderColor: "#0d5ca8",
      backgroundColor: "#0d5ca833",
      pointBackgroundColor: "#f5c542",
      pointBorderColor: "#082b59",
      pointRadius: 5,
      borderWidth: 3,
      fill: true,
      tension: 0.3
    }]
  },
  options: {
    responsive: true,
    scales: {
      y: {
        min: 70,
        max: 120,
        ticks: {
          callback: value => value + " mil."
        }
      }
    },
    plugins: {
      title: {
        display: true,
        text: "Evoluția populației, 1975–2023"
      },
      tooltip: {
        callbacks: {
          label: context => context.raw + " milioane de locuitori"
        }
      }
    }
  }
});
/* Graficul structurii economice */
chart("#sectoareChart", {
  type: "doughnut",
  data: {
    labels: data.grafice.sectoare.etichete,
    datasets: [{
      data: data.grafice.sectoare.valori,
      backgroundColor: [
        "#082b59",
        "#0d5ca8",
        "#f5c542",
        "#22a6d5"
      ]
    }]
  },
  options: {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: "Structura economică pe sectoare"
      },
      legend: {
        position: "bottom"
      }
    }
  }
});
/* Comparația populației și a PIB-ului, cu două axe verticale */
chart("#comparatieChart", {
  type: "bar",
  data: {
    labels: data.grafice.comparatie.orase,
    datasets: [
      {
        label: "Populație metropolitană (milioane)",
        data: data.grafice.comparatie.populatie,
        backgroundColor: "#0d5ca8",
        yAxisID: "yPopulatie"
      },
      {
        label: "PIB (miliarde euro)",
        data: data.grafice.comparatie.pib,
        backgroundColor: "#f5c542",
        yAxisID: "yPib"
      }
    ]
  },
  options: {
    responsive: true,
    interaction: {
      mode: "index",
      intersect: false
    },
    scales: {
      yPopulatie: {
        type: "linear",
        position: "left",
        min: 0,
        max: 16,
        title: {
          display: true,
          text: "Populație, milioane"
        }
      },
      yPib: {
        type: "linear",
        position: "right",
        min: 0,
        max: 900,
        grid: {
          drawOnChartArea: false
        },
        title: {
          display: true,
          text: "PIB, miliarde euro"
        }
      }
    },
    plugins: {
      title: {
        display: true,
        text: "Comparația principalelor nuclee urbane"
      }
    }
  }
});
html("#proiectie2050", `
  <h3>Proiecție pentru anul 2050</h3>
  <p>${data.proiectie2050}</p>
`);
  } catch (error) {
    document.querySelector("main").prepend(
      Object.assign(document.createElement("p"), {
        className: "error",
        textContent: error.message
      }));
  }

  $(".menu-toggle").addEventListener("click", () =>
    $(".nav-links").classList.toggle("open"));

  const top = $("#backTop");
  window.addEventListener("scroll", () =>
    top.classList.toggle("show", scrollY > 500));
  top.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" }));
});

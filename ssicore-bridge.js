/**
 * SSICORE Universal Tak-Çalıştır Köprüsü & 5 Günlük Keep-Alive Motoru (ssicore-bridge.js)
 * AtlasVerse Digitalia Group Ltd • CLOUDAEFRE • Dorytimer REF-13
 */
(function () {
  const currentScript = document.currentScript;
  const brand = (currentScript?.getAttribute("data-brand") || "SSICORE").toUpperCase();
  const containerName = currentScript?.getAttribute("data-container") || "Sefer Tası";
  const targetId = currentScript?.getAttribute("data-target") || "ssicore-widget";
  const verifyBaseUrl = currentScript?.getAttribute("data-verify-url") || "./esnaf-dogrulama.html";

  // 5 Günlük Otomatik Supabase Uyandırma (Keep-Alive) Kontrolü
  const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;
  function runFiveDayKeepAlive() {
    const sbUrl = currentScript?.getAttribute("data-supabase-url") || localStorage.getItem("hadibill_sb_url");
    const sbKey = currentScript?.getAttribute("data-supabase-key") || localStorage.getItem("hadibill_sb_key");
    if (!sbUrl || !sbKey) return;

    const lastPing = Number(localStorage.getItem("ssicore_sb_last_ping") || "0");
    const now = Date.now();

    if (now - lastPing >= FIVE_DAYS_MS) {
      fetch(`${sbUrl.replace(/\/$/, "")}/rest/v1/`, {
        method: "GET",
        headers: {
          apikey: sbKey,
          Authorization: `Bearer ${sbKey}`
        }
      })
        .then(() => {
          localStorage.setItem("ssicore_sb_last_ping", String(now));
        })
        .catch(() => {});
    }
  }

  function generateCode(tier) {
    const chars = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";
    let rand4 = "";
    for (let i = 0; i < 4; i++) {
      rand4 += chars[Math.floor(Math.random() * chars.length)];
    }
    const cleanContainer = containerName
      .toUpperCase()
      .replace(/Ğ/g, "G")
      .replace(/Ü/g, "U")
      .replace(/Ş/g, "S")
      .replace(/İ/g, "I")
      .replace(/Ö/g, "O")
      .replace(/Ç/g, "C")
      .replace(/\s+/g, "");

    return `${brand}-${cleanContainer}-${rand4}-${tier}`;
  }

  function renderBridgeWidget() {
    let host = document.getElementById(targetId);
    if (!host) {
      host = document.createElement("div");
      host.id = targetId;
      host.style.maxWidth = "600px";
      host.style.margin = "16px auto";
      host.style.padding = "0 16px";
      const footer = document.querySelector("footer");
      if (footer && footer.parentNode) {
        footer.parentNode.insertBefore(host, footer);
      } else {
        document.body.appendChild(host);
      }
    }

    host.innerHTML = `
      <div style="
        background: var(--surface, #ffffff);
        border: 1.5px solid var(--primary, #2e7d5b);
        border-radius: 18px;
        padding: 16px;
        box-shadow: 0 6px 20px rgba(0,0,0,0.05);
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        color: var(--text, #16261f);
      ">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
          <strong style="font-size:0.95rem; color:var(--primary, #2e7d5b);">
            🛡️ ${brand} • ${containerName} Avantaj Bileti
          </strong>
          <span style="
            font-family:monospace;
            font-size:0.72rem;
            font-weight:800;
            padding:3px 8px;
            border-radius:8px;
            border:1px solid var(--primary, #2e7d5b);
            color:var(--primary, #2e7d5b);
          ">SSICORE • REF-13</span>
        </div>

        <p style="font-size:0.8rem; color:var(--muted, #556b60); margin-bottom:12px; line-height:1.45;">
          "İhtiyacıma evet, yetere evet, israfa hayır." — Yerel esnaf ve üretici ağında geçerli anlık REF-13 doğrulama biletinizi oluşturun.
        </p>

        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" id="ssiGen2X" style="
            flex:1;
            min-width:130px;
            background:var(--surface-alt, #eaf3ee);
            color:var(--primary, #2e7d5b);
            border:1px solid var(--border, #cde0d6);
            padding:10px 12px;
            border-radius:12px;
            font-weight:800;
            font-size:0.8rem;
            cursor:pointer;
          ">🎟️ %10 Bilet Üret (2X)</button>

          <button type="button" id="ssiGen3X" style="
            flex:1;
            min-width:130px;
            background:var(--primary, #2e7d5b);
            color:#ffffff;
            border:none;
            padding:10px 12px;
            border-radius:12px;
            font-weight:800;
            font-size:0.8rem;
            cursor:pointer;
          ">🌟 %15 Tam Bilet (3X)</button>
        </div>

        <div id="ssiTicketOutput" style="display:none; margin-top:12px; padding:12px; border-radius:12px; background:var(--bg, #f4f8f6); border:1px dashed var(--primary, #2e7d5b); text-align:center;">
          <div style="font-size:0.72rem; color:var(--muted, #556b60);">Dorytimer Zaman Damgalı Kodunuz:</div>
          <div id="ssiTicketCode" style="font-family:monospace; font-size:1.05rem; font-weight:900; color:var(--primary, #2e7d5b); margin:6px 0;"></div>
          <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin-top:8px;">
            <button type="button" id="ssiCopyBtn" style="
              padding:7px 12px;
              border-radius:10px;
              border:1px solid var(--border, #cde0d6);
              background:var(--surface, #ffffff);
              color:var(--text, #16261f);
              font-size:0.76rem;
              font-weight:700;
              cursor:pointer;
            ">📋 Kodu Kopyala</button>
            <a id="ssiVerifyLink" href="#" style="
              padding:7px 12px;
              border-radius:10px;
              background:var(--primary, #2e7d5b);
              color:#ffffff;
              text-decoration:none;
              font-size:0.76rem;
              font-weight:800;
            ">🔍 Tezgahta / Kuryede Doğrula →</a>
          </div>
        </div>
      </div>
    `;

    function issueTicket(tier) {
      const code = generateCode(tier);
      const outBox = document.getElementById("ssiTicketOutput");
      const codeEl = document.getElementById("ssiTicketCode");
      const linkEl = document.getElementById("ssiVerifyLink");

      codeEl.textContent = code;
      linkEl.href = `${verifyBaseUrl}?code=${encodeURIComponent(code)}`;
      outBox.style.display = "block";

      const logs = JSON.parse(localStorage.getItem("ssicore_issued_tickets") || "[]");
      logs.unshift({
        code,
        brand,
        container: containerName,
        tier,
        issuedAt: new Date().toISOString()
      });
      localStorage.setItem("ssicore_issued_tickets", JSON.stringify(logs));
    }

    document.getElementById("ssiGen2X").addEventListener("click", () => issueTicket("2X"));
    document.getElementById("ssiGen3X").addEventListener("click", () => issueTicket("3X"));
    document.getElementById("ssiCopyBtn").addEventListener("click", () => {
      const txt = document.getElementById("ssiTicketCode").textContent;
      if (txt) {
        navigator.clipboard.writeText(txt);
        document.getElementById("ssiCopyBtn").textContent = "✓ Kopyalandı";
        setTimeout(() => {
          document.getElementById("ssiCopyBtn").textContent = "📋 Kodu Kopyala";
        }, 1800);
      }
    });
  }

  runFiveDayKeepAlive();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderBridgeWidget);
  } else {
    renderBridgeWidget();
  }
})();

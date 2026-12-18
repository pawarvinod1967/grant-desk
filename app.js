export const GRANTS_CATALOG = [
  {
    id: "superteam-india-bounties",
    title: "Superteam Earn India Bounties",
    sponsor: "Superteam India",
    category: "Web3 & AI",
    payoutUsd: 1500,
    indiaEligible: true,
    deadline: "2027-01-15",
    summary: "Fast-turnaround USDC/USDG bounties for Indian developers building Solana, AI agents, and frontend tools."
  },
  {
    id: "solana-india-grant",
    title: "Solana Foundation India Grants",
    sponsor: "Solana Foundation",
    category: "Web3",
    payoutUsd: 10000,
    indiaEligible: true,
    deadline: "2027-02-28",
    summary: "Equity-free USDG grants up to $10k for Indian builders shipping open-source public goods and consumer apps."
  },
  {
    id: "agentic-eng-grant",
    title: "Agentic Engineering Micro-Grant",
    sponsor: "Superteam / AI Ecosystem",
    category: "AI Agents",
    payoutUsd: 200,
    indiaEligible: true,
    deadline: "2027-01-31",
    summary: "Quick 200 USDG micro-grant for open-source AI agent tooling, MCP integrations, and developer utilities."
  },
  {
    id: "stellar-community-fund",
    title: "Stellar Community Fund Build Award",
    sponsor: "Stellar Development Foundation",
    category: "Web3 & Payments",
    payoutUsd: 50000,
    indiaEligible: true,
    deadline: "2027-02-10",
    summary: "Milestone-based XLM awards for cross-border payments, stablecoin settlement, and Soroban DeFi infrastructure."
  },
  {
    id: "mozilla-otari-credits",
    title: "Mozilla Otari Open-Weight AI Credits",
    sponsor: "Mozilla AI",
    category: "AI Agents",
    payoutUsd: 500,
    indiaEligible: true,
    deadline: "2027-01-11",
    summary: "Hosted open-weight LLM inference credits for builders creating interoperable Open Agentic Web applications."
  }
];

export class App {
  static USD_TO_INR = 84.5;
  static shortlist = [];
  static lockedPackets = [];

  static readState() {
    const totalUsd = App.shortlist.reduce((sum, item) => sum + item.payoutUsd, 0);
    return {
      today: "2026-12-18",
      usdToInrRate: App.USD_TO_INR,
      catalogCount: GRANTS_CATALOG.length,
      grants: GRANTS_CATALOG,
      shortlist: App.shortlist.map(g => ({ ...g })),
      shortlistTotalUsd: totalUsd,
      shortlistTotalInr: Math.round(totalUsd * App.USD_TO_INR),
      lockedPackets: App.lockedPackets.map(p => ({ ...p }))
    };
  }

  static filterGrants({ category = "ALL", minPayoutUsd = 0 } = {}) {
    const cat = String(category || "ALL").toUpperCase();
    const minVal = Number(minPayoutUsd) || 0;
    const matches = GRANTS_CATALOG.filter(g => {
      const catOk = cat === "ALL" || g.category.toUpperCase().includes(cat);
      return catOk && g.payoutUsd >= minVal;
    });
    return { ok: true, count: matches.length, matches };
  }

  static addToShortlist({ grantId }) {
    const found = GRANTS_CATALOG.find(g => g.id === grantId);
    if (!found) {
      return { ok: false, reason: `Unknown grantId "${grantId}". Call website_get_desk_state first to see valid IDs.` };
    }
    if (App.shortlist.some(g => g.id === grantId)) {
      return { ok: false, reason: `"${found.title}" is already in your shortlist.` };
    }
    App.shortlist.push(found);
    if (typeof window !== "undefined") App.renderUI();
    return { ok: true, added: found, shortlistCount: App.shortlist.length };
  }

  static checkLockPacket({ applicantName, projectTitle }) {
    if (!applicantName || !String(applicantName).trim()) {
      return { ok: false, reason: "Applicant name is required before locking an application packet." };
    }
    if (!projectTitle || !String(projectTitle).trim()) {
      return { ok: false, reason: "Project title is required before locking an application packet." };
    }
    if (App.shortlist.length === 0) {
      return { ok: false, reason: "Shortlist is empty. Add at least one grant before locking an application packet." };
    }
    const totalUsd = App.shortlist.reduce((s, g) => s + g.payoutUsd, 0);
    return {
      ok: true,
      applicantName: String(applicantName).trim(),
      projectTitle: String(projectTitle).trim(),
      grants: App.shortlist.map(g => g.title),
      totalUsd,
      totalInr: Math.round(totalUsd * App.USD_TO_INR)
    };
  }

  static lockApplicationPacket(args) {
    const check = App.checkLockPacket(args);
    if (!check.ok) return check;
    const packetId = "GD-" + Math.random().toString(36).substring(2, 7).toUpperCase();
    const record = {
      packetId,
      createdAt: new Date().toISOString(),
      applicantName: check.applicantName,
      projectTitle: check.projectTitle,
      grants: check.grants,
      totalUsd: check.totalUsd,
      totalInr: check.totalInr
    };
    App.lockedPackets.push(record);
    if (typeof window !== "undefined") App.renderUI();
    return { ok: true, packet: record };
  }

  static renderUI() {
    const listEl = document.getElementById("shortlist-body");
    const totalEl = document.getElementById("shortlist-total");
    const packetEl = document.getElementById("locked-packets");
    if (!listEl) return;

    const totalUsd = App.shortlist.reduce((s, g) => s + g.payoutUsd, 0);
    listEl.innerHTML = App.shortlist.length === 0
      ? '<tr><td colspan="4" class="muted">No grants shortlisted yet. Click "+ Shortlist" above or ask the AI assistant.</td></tr>'
      : App.shortlist.map(g =>
          `<tr><td><strong>${g.title}</strong></td><td>${g.category}</td><td>$${g.payoutUsd.toLocaleString()} (₹${Math.round(g.payoutUsd * App.USD_TO_INR).toLocaleString("en-IN")})</td><td>${g.deadline}</td></tr>`
        ).join("");

    if (totalEl) {
      totalEl.textContent = `Shortlisted Potential Funding: $${totalUsd.toLocaleString()} USD (≈ ₹${Math.round(totalUsd * App.USD_TO_INR).toLocaleString("en-IN")} INR)`;
    }

    if (packetEl) {
      packetEl.innerHTML = App.lockedPackets.length === 0
        ? '<p class="muted">No application packets locked yet.</p>'
        : App.lockedPackets.map(p =>
            `<div class="packet-card"><strong>Packet ${p.packetId}</strong> — ${p.projectTitle} (${p.applicantName})<br/>Grants: ${p.grants.join(", ")} · Total: $${p.totalUsd.toLocaleString()} (₹${p.totalInr.toLocaleString("en-IN")})</div>`
          ).join("");
    }
  }
}

if (typeof window !== "undefined") {
  window.App = App;
}

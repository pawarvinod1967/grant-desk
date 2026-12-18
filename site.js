import { App } from "./js/app.js";
import { ChatFollow } from "./chat-follow.js";

export class AssistantMount {
  static GREETING = "Welcome to GrantDesk India! Ask me about equity-free Web3/AI grants for Indian builders, convert USD payouts to INR, add grants to your shortlist, or lock a verified application packet.";

  static DIALOGS = {
    "lock_application_packet": {
      title: "Lock this grant application packet?",
      sentence: "We will lock your shortlisted grants and generate an official packet ID and budget summary.",
      confirm: "Lock application packet",
      decline: "Keep editing"
    }
  };

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href
      });
      AssistantMount.engine = booted.engine;
      AssistantMount.defaultReview = booted.engine.onActionConfirm;
      booted.engine.onActionConfirm = AssistantMount.review;
      AssistantMount.defaultConsent = booted.engine.onConsent;
      booted.engine.onConsent = AssistantMount.consent;
      ChatFollow.start(document.querySelector("#agent-app"));
      const needsKey = !booted.engine.mockLLM && !booted.engine.publisherFundedLLM && (!booted.engine.byokKey || booted.engine.byokKey === "demo");
      status.textContent = needsKey
        ? "Assistant needs your AI provider key (Otari / OpenRouter / OpenAI) in AI model settings below."
        : "Assistant connected to GrantDesk India.";
      if (!needsKey) {
        const first = document.querySelector("#ns-msgs .ns-msg.bot");
        if (first) first.textContent = AssistantMount.GREETING;
      }
      return booted.engine;
    } catch (err) {
      status.textContent = "Assistant could not load. You can still use the GrantDesk workbench directly.";
      console.error("Assistant startup failed", err);
      return null;
    }
  }

  static async review(items) {
    const pageOrigin = new URL(document.URL).origin;
    if (items.length === 1 && items[0].origin === pageOrigin && Object.hasOwn(AssistantMount.DIALOGS, items[0].action)) {
      const check = App.checkLockPacket(items[0].arguments);
      if (!check.ok) throw new Error(check.reason);
      const cfg = AssistantMount.DIALOGS[items[0].action];
      const details = {
        "Applicant": check.applicantName,
        "Project": check.projectTitle,
        "Shortlisted Grants": check.grants.join(", "),
        "Total Funding": `$${check.totalUsd.toLocaleString()} USD (₹${check.totalInr.toLocaleString("en-IN")} INR)`
      };
      return new Promise((resolve) => {
        const dialog = document.createElement("dialog");
        dialog.style.cssText = "background:#111827;color:#f8fafc;border:1px solid #334155;border-radius:12px;padding:22px;max-width:460px;";
        dialog.innerHTML = `<h3 style="margin-top:0;color:#38bdf8;">${cfg.title}</h3><p>${cfg.sentence}</p><dl style="font-size:0.9rem;line-height:1.6;">` +
          Object.entries(details).map(([k, v]) => `<dt style="color:#94a3b8;font-weight:600;">${k}</dt><dd style="margin:0 0 8px 0;">${v}</dd>`).join("") +
          `</dl><div style="display:flex;gap:10px;margin-top:16px;"><button id="dlg-ok" style="background:#0f766e;color:#fff;border:none;padding:9px 14px;border-radius:6px;cursor:pointer;font-weight:600;">${cfg.confirm}</button><button id="dlg-no" style="background:#334155;color:#fff;border:none;padding:9px 14px;border-radius:6px;cursor:pointer;">${cfg.decline}</button></div>`;
        document.body.appendChild(dialog);
        dialog.querySelector("#dlg-ok").onclick = () => { dialog.close("confirm"); };
        dialog.querySelector("#dlg-no").onclick = () => { dialog.close("decline"); };
        dialog.addEventListener("close", () => { const ok = dialog.returnValue === "confirm"; dialog.remove(); resolve(ok); });
        dialog.showModal();
      });
    }
    return AssistantMount.defaultReview(items);
  }

  static async consent(info) {
    return AssistantMount.defaultConsent(info);
  }
}

if (typeof window !== "undefined") {
  await AssistantMount.start();
}

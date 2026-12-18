import { App, GRANTS_CATALOG } from "./js/app.js";

class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "get_desk_state",
      description: "Read the live catalog of India-eligible grants and bounties, USD/INR rate, current shortlist, and locked application packets.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.readState()
    });

    actions.register({
      name: "filter_grants",
      description: "Filter grants by category (Web3, AI, Payments, or ALL) and minimum USD payout.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          category: { type: "string", description: "Category keyword such as AI, Web3, Payments, or ALL." },
          minPayoutUsd: { type: "number", minimum: 0, description: "Minimum payout in USD." }
        }
      },
      execute: (args) => App.filterGrants(args)
    });

    actions.register({
      name: "add_to_shortlist",
      description: "Add a grant to the visitor's shortlist on the page by its grantId.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["grantId"],
        properties: {
          grantId: {
            type: "string",
            enum: GRANTS_CATALOG.map(g => g.id),
            description: "Valid grant ID from website_get_desk_state."
          }
        }
      },
      execute: (args) => App.addToShortlist(args)
    });

    actions.register({
      name: "lock_application_packet",
      description: "Lock a verified grant application packet and budget receipt for the current shortlist. Opens a browser confirmation dialog first.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["applicantName", "projectTitle"],
        properties: {
          applicantName: { type: "string", minLength: 1, maxLength: 80, description: "Builder or team lead name." },
          projectTitle: { type: "string", minLength: 1, maxLength: 120, description: "Project title for the grant application." }
        }
      },
      execute: (args) => App.lockApplicationPacket(args)
    });
  }
}

export const registerActions = SiteActions.registerActions;

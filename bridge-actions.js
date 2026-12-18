import { App } from "../js/app.js";

export function registerBridgeActions(actions) {
  actions.register({
    name: "get_desk_state",
    description: "Read the live catalog of India-eligible Web3 and AI grants and USD/INR rate.",
    effect: "read",
    callerOrigins: ["*"],
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => App.readState()
  });
  actions.register({
    name: "filter_grants",
    description: "Filter India-eligible grants by category and minimum USD payout.",
    effect: "read",
    callerOrigins: ["*"],
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        category: { type: "string" },
        minPayoutUsd: { type: "number", minimum: 0 }
      }
    },
    execute: (args) => App.filterGrants(args)
  });
}
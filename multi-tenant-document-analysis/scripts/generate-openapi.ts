// Regenerates public/api/v1/openapi.json from @openapi JSDoc blocks in
// app/api/v1/**/route.ts. Route handlers are the source of truth — this
// script keeps the Swagger page (app/docs) from drifting out of sync with
// them. Run after adding/changing a route:
//   pnpm exec tsx scripts/generate-openapi.ts
import { writeFileSync } from "node:fs";
import swaggerJsdoc from "swagger-jsdoc";

const spec = swaggerJsdoc({
  definition: {
    openapi: "3.1.0",
    info: {
      title: "Multi-Tenant Document Analysis API",
      description:
        "Read-only external API for org/company/project data. See API_DESIGN.md in the repo for the design decisions behind this contract.",
      version: "1.0.0",
    },
    servers: [{ url: "/api/v1" }],
    security: [{ ApiKeyAuth: [] }],
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: "http",
          scheme: "bearer",
          description:
            "Org-scoped API key. Resolves to a synthetic user that must be explicitly granted project access via project_members — a new key sees no projects until granted.",
        },
      },
      // Shared response/DTO shapes, kept here (not scattered per-route) since
      // they're reused across multiple endpoints. Route-specific @openapi
      // blocks in app/api/v1/**/route.ts reference these by $ref.
      schemas: {
        Error: {
          type: "object",
          properties: {
            error: {
              type: "object",
              properties: { code: { type: "string" }, message: { type: "string" } },
              required: ["code", "message"],
            },
          },
          required: ["error"],
        },
        Company: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            name: { type: "string" },
            createdAt: { type: "string", format: "date-time" },
          },
          required: ["id", "name", "createdAt"],
        },
        ProjectSummary: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            name: { type: "string" },
            status: { type: "string", enum: ["prospect", "in_rehab", "listed", "closed"] },
          },
          required: ["id", "name", "status"],
        },
        Property: {
          type: "object",
          properties: {
            streetAddress: { type: "string" },
            city: { type: "string" },
            state: { type: "string" },
            zip: { type: "string" },
            apnParcel: { type: ["string", "null"] },
            yearBuilt: { type: ["integer", "null"] },
            beds: { type: ["integer", "null"] },
            baths: { type: ["integer", "null"] },
            sqft: { type: ["integer", "null"] },
            propertyType: { type: ["string", "null"] },
            hoaMonthlyFee: { type: ["integer", "null"], description: "USD cents" },
            annualTaxes: { type: ["integer", "null"], description: "USD cents" },
          },
          required: ["streetAddress", "city", "state", "zip"],
        },
        Valuation: {
          type: "object",
          properties: {
            purchasePriceCents: { type: ["integer", "null"] },
            asIsValueCents: { type: ["integer", "null"] },
            arvCents: { type: ["integer", "null"] },
            holdingPeriodMonths: { type: ["integer", "null"] },
            closingCostsInCents: { type: ["integer", "null"] },
            closingCostsOutCents: { type: ["integer", "null"] },
            defaultContingencyRate: {
              type: ["number", "null"],
              description: "Decimal fraction, e.g. 0.1 = 10%",
            },
          },
        },
        ProjectDetail: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            companyId: { type: "string", format: "uuid" },
            name: { type: "string" },
            status: { type: "string", enum: ["prospect", "in_rehab", "listed", "closed"] },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
            property: { oneOf: [{ $ref: "#/components/schemas/Property" }, { type: "null" }] },
            valuation: { oneOf: [{ $ref: "#/components/schemas/Valuation" }, { type: "null" }] },
          },
          required: ["id", "companyId", "name", "status", "createdAt", "updatedAt"],
        },
        Lender: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            lenderName: { type: "string" },
            lenderType: { type: "string" },
            loanAmountCents: { type: "integer" },
            interestRate: { type: "number", description: "Decimal fraction, e.g. 0.085 = 8.5%" },
            pointsOrigination: { type: ["number", "null"] },
            termMonths: { type: ["integer", "null"] },
            position: { type: ["integer", "null"] },
          },
          required: ["id", "lenderName", "lenderType", "loanAmountCents", "interestRate"],
        },
        Investor: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            investorName: { type: "string" },
            equityCommittedCents: { type: "integer" },
            equitySharePercentage: { type: ["number", "null"], description: "Decimal fraction" },
            preferredReturnRate: { type: ["number", "null"], description: "Decimal fraction" },
          },
          required: ["id", "investorName", "equityCommittedCents"],
        },
        RehabItem: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            category: { type: "string" },
            itemName: { type: "string" },
            estimatedCostCents: { type: "integer" },
            actualCostCents: { type: ["integer", "null"] },
          },
          required: ["id", "category", "itemName", "estimatedCostCents"],
        },
        Analysis: {
          type: "object",
          properties: {
            requiredFundingTotalCents: { type: ["integer", "null"] },
            projectedProfitCents: { type: ["integer", "null"] },
            projectedRoi: { type: ["number", "null"], description: "Decimal fraction" },
            annualizedReturn: { type: ["number", "null"], description: "Decimal fraction" },
          },
        },
      },
      responses: {
        Unauthorized: {
          description: "Missing or invalid API key",
          content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
        },
        NotFound: {
          description: "Resource not found, or not visible to this key's scope (same response either way)",
          content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
        },
      },
    },
  },
  apis: ["app/api/v1/**/route.ts"],
});

writeFileSync("public/api/v1/openapi.json", JSON.stringify(spec, null, 2) + "\n");
console.log("Wrote public/api/v1/openapi.json");

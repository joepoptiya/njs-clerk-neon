export const metadata = { title: "API Docs" };

// Swagger UI via CDN, pointed at the static spec in public/api/v1/openapi.json.
// Public route (no Clerk gate) — external integrators need this without a
// dashboard login. See API_DESIGN.md.
export default function ApiDocsPage() {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui.min.css"
      />
      <div id="swagger-ui" />
      <script src="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-bundle.min.js" />
      <script
        dangerouslySetInnerHTML={{
          __html: `
            window.addEventListener('load', function () {
              window.SwaggerUIBundle({
                url: '/api/v1/openapi.json',
                dom_id: '#swagger-ui',
              });
            });
          `,
        }}
      />
    </>
  );
}

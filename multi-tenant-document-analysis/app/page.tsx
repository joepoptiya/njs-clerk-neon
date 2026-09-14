import { OrganizationSwitcher, UserButton, SignInButton, Show } from "@clerk/nextjs";
import { ThemeToggle } from "@/components/theme-toggle";

export default function HomePage() {
  return (
    <div className="min-h-screen w-full flex flex-col">
      {/* min-h-screen px-4 py-6 sm:px-6 md:px-8 max-w-7xl mx-auto w-full */}
      {/* 1. Header: Stacks vertically on small mobile, rows out on tablet/desktop */}
      <header className="w-full border-b border-border bg-card/60 backdrop-blur px-4 sm:px-6 lg:px-8">
        {/* flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-4 mb-8 */}
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 py-3 sm:py-0">
          {/* text-lg sm:text-xl font-bold tracking-tight */}
          <h1 className="text-base sm:text-lg font-bold tracking-tight">
            Multi-Tenant Document Analysis
          </h1>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* flex flex-wrap items-center gap-3 sm:gap-4 */}
            <ThemeToggle />

            {/* Signed-in controls */}
            <Show when="signed-in">
              <div className="flex items-center gap-2">
                <OrganizationSwitcher
                  afterCreateOrganizationUrl="/"
                  afterSelectOrganizationUrl="/"
                  afterLeaveOrganizationUrl="/"
                  />
                <UserButton />
              </div>
            </Show>

            {/* Signed-out action */}
            <Show when="signed-out">
              <SignInButton mode="modal">
                <button className="bg-primary text-primary-foreground font-medium text-sm h-9 px-4 rounded-md cursor-pointer hover:opacity-90 transition">
                  Sign In
                </button>
              </SignInButton>
            </Show>
          </div>
        </div>
      </header>

      {/* 2. Main content area */}
      <main className="flex-1 w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <p className="text-sm sm:text-base text-muted-foreground">
          Welcome! Create an organization or select an existing workspace above to get started.
        </p>
      </main>
    </div>
  );
}

import { OrganizationSwitcher, UserButton, SignInButton, Show } from "@clerk/nextjs";
import { ThemeToggle } from "@/components/theme-toggle";

export default function HomePage() {
  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 md:px-8 max-w-7xl mx-auto w-full">
      {/* 1. Header: Stacks vertically on small mobile, rows out on tablet/desktop */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-4 mb-8">
        <h1 className="text-lg sm:text-xl font-bold tracking-tight">
          Multi-Tenant Document Analysis
        </h1>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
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
      </header>

      {/* 2. Main content area */}
      <main>
        <p className="text-sm sm:text-base text-muted-foreground">
          Welcome! Create an organization or select an existing workspace above to get started.
        </p>
      </main>
    </div>
  );
}

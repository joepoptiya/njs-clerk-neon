import { OrganizationSwitcher, UserButton, SignInButton, Show } from "@clerk/nextjs";
import { ThemeToggle } from "@/components/theme-toggle";

export default function HomePage() {
  return (
    <div className="p-8">
      {/* 1. Header area with user action */}
      <header className="flex items-center justify-between border-b pb-4 md-8">
        <h1 className="text-xl font-boad tracking-tight">
          Multi-Tenant Document Analysis
        </h1>

        <div className="flex items-center gap-4">
          <ThemeToggle />
          
          {/* If the user is signed in, show the Org switcher and their profile icon */}
          <Show when="signed-in">
            <OrganizationSwitcher
              afterCreateOrganizationUrl="/"
              afterSelectOrganizationUrl="/"
              afterLeaveOrganizationUrl="/"
            />
            {/* REMOVED afterSignOutUrl to match Core 3 standards */}
            <UserButton />
          </Show>

          {/* If the user is signed out, show a clean Sign In button */}
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className="bg-blue-600 text-white font-medium text-sm h-10 px-4 rounded-md cursor-pointer hover:bg-blue-700 transition">
                Sign In
              </button>
            </SignInButton>
          </Show>
        </div>
      </header>

      {/* 2. Main content dashboard container */}
      <main>
        <p className="text-grey-600">
          Welcome! Create an organization or select an existing workspace above to get started.
        </p>
      </main>
    </div>
  );
}

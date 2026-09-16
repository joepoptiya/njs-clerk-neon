"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { createCompany } from "@/server/actions/companies";

export function CreateCompanyForm({ orgId }: { orgId: string }) {
  const [name, setName] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    startTransition(async () => {
      const formData = new FormData();
      formData.set("name", name);
      const result = await createCompany(orgId, formData);
      setError(result.error);
      if (!result.error) setName("");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-start gap-2 max-w-md">
      <div className="flex-1">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Company name"
          className="h-8 w-full rounded-md border border-border bg-background px-2.5 text-sm"
        />
        {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
      </div>
      <Button type="submit" disabled={isPending || !name.trim()}>
        Create company
      </Button>
    </form>
  );
}

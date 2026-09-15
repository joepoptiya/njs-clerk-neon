"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  createApiKey,
  revokeApiKey,
  grantApiKeyProject,
  revokeApiKeyProject,
  listProjectsForGrantPicker,
} from "@/server/actions/api-keys";

interface ApiKeyGrant {
  projectId: string;
  projectName: string;
}

interface ApiKeyRow {
  id: string;
  name: string;
  createdAt: Date;
  revokedAt: Date | null;
  grants: ApiKeyGrant[];
}

interface Company {
  id: string;
  name: string;
}

interface ApiKeysContentProps {
  orgId: string;
  keys: ApiKeyRow[];
  companies: Company[];
}

export function ApiKeysContent({ orgId, keys, companies }: ApiKeysContentProps) {
  const [newKeyName, setNewKeyName] = React.useState("");
  const [revealedKey, setRevealedKey] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newKeyName.trim()) return;
    startTransition(async () => {
      const { rawKey } = await createApiKey(orgId, newKeyName);
      setRevealedKey(rawKey);
      setNewKeyName("");
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight">API Keys</h1>
        <p className="text-sm text-muted-foreground">
          Keys for external automation. A new key sees no projects until explicitly granted below.
        </p>
      </div>

      {revealedKey && (
        <div className="rounded-lg border border-border bg-card p-4 max-w-2xl space-y-2">
          <p className="text-sm font-medium">
            Copy this key now — it will not be shown again.
          </p>
          <code className="block rounded-md bg-muted px-3 py-2 text-xs font-mono break-all">
            {revealedKey}
          </code>
          <Button size="sm" variant="outline" onClick={() => setRevealedKey(null)}>
            Done
          </Button>
        </div>
      )}

      <form onSubmit={handleCreate} className="flex items-center gap-2 max-w-md">
        <input
          type="text"
          value={newKeyName}
          onChange={(e) => setNewKeyName(e.target.value)}
          placeholder="Key name (e.g. Zapier integration)"
          className="flex-1 h-8 rounded-md border border-border bg-background px-2.5 text-sm"
        />
        <Button type="submit" disabled={isPending || !newKeyName.trim()}>
          Create key
        </Button>
      </form>

      <div className="space-y-3">
        {keys.length === 0 && (
          <p className="text-sm text-muted-foreground">No API keys yet.</p>
        )}
        {keys.map((key) => (
          <ApiKeyCard key={key.id} orgId={orgId} apiKey={key} companies={companies} />
        ))}
      </div>
    </div>
  );
}

function ApiKeyCard({
  orgId,
  apiKey,
  companies,
}: {
  orgId: string;
  apiKey: ApiKeyRow;
  companies: Company[];
}) {
  const [isPending, startTransition] = React.useTransition();
  const [selectedCompanyId, setSelectedCompanyId] = React.useState("");
  const [companyProjects, setCompanyProjects] = React.useState<
    { id: string; name: string; status: string }[]
  >([]);
  const [selectedProjectId, setSelectedProjectId] = React.useState("");

  function handleCompanyChange(companyId: string) {
    setSelectedCompanyId(companyId);
    setSelectedProjectId("");
    if (!companyId) {
      setCompanyProjects([]);
      return;
    }
    startTransition(async () => {
      const projects = await listProjectsForGrantPicker(orgId, companyId);
      setCompanyProjects(projects);
    });
  }

  function handleGrant() {
    if (!selectedProjectId) return;
    startTransition(async () => {
      await grantApiKeyProject(orgId, apiKey.id, selectedProjectId);
      setSelectedProjectId("");
    });
  }

  function handleRevokeGrant(projectId: string) {
    startTransition(() => revokeApiKeyProject(orgId, apiKey.id, projectId));
  }

  function handleRevokeKey() {
    startTransition(() => revokeApiKey(orgId, apiKey.id));
  }

  return (
    <div className="rounded-lg border border-border bg-card p-4 max-w-2xl space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">{apiKey.name}</p>
          <p className="text-xs text-muted-foreground">
            Created {apiKey.createdAt.toLocaleDateString()}
          </p>
        </div>
        <Button size="sm" variant="destructive" onClick={handleRevokeKey} disabled={isPending}>
          Revoke key
        </Button>
      </div>

      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Granted projects
        </p>
        {apiKey.grants.length === 0 && (
          <p className="text-xs text-muted-foreground">None — this key cannot see any projects.</p>
        )}
        {apiKey.grants.map((grant) => (
          <div key={grant.projectId} className="flex items-center justify-between text-sm">
            <span>{grant.projectName}</span>
            <Button
              size="xs"
              variant="ghost"
              disabled={isPending}
              onClick={() => handleRevokeGrant(grant.projectId)}
            >
              Remove
            </Button>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <select
          value={selectedCompanyId}
          onChange={(e) => handleCompanyChange(e.target.value)}
          className="h-7 rounded-md border border-border bg-background px-2 text-xs"
        >
          <option value="">Select company…</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={selectedProjectId}
          onChange={(e) => setSelectedProjectId(e.target.value)}
          disabled={!selectedCompanyId}
          className="h-7 rounded-md border border-border bg-background px-2 text-xs disabled:opacity-50"
        >
          <option value="">Select project…</option>
          {companyProjects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <Button size="xs" variant="outline" disabled={!selectedProjectId || isPending} onClick={handleGrant}>
          Grant
        </Button>
      </div>
    </div>
  );
}

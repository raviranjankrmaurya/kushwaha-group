"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Alert,
  Card,
  CardContent,
  EmptyState,
  Table,
  TableSkeleton,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from "@kushwaha/ui";
import { useAuth, describeError } from "../../../lib/auth";

export default function AuditPage() {
  const { api, can } = useAuth();
  const allowed = can("audit:read");

  const logs = useQuery({
    queryKey: ["audit-logs"],
    queryFn: () => api.admin.auditLogs({ size: 50 }),
    enabled: allowed,
  });

  if (!allowed) {
    return (
      <Alert tone="warning" title="Not permitted">
        Your role does not include <code>audit:read</code>.
      </Alert>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Audit log</h1>
        <p className="mt-1 text-sm text-stone-600">
          Append-only record of administrative actions. Entries are written by the API, never by
          the browser.
        </p>
      </div>

      {logs.isError ? <Alert tone="error">{describeError(logs.error)}</Alert> : null}

      <Card>
        <CardContent className="p-0">
          {logs.isLoading ? (
            <TableSkeleton rows={6} cols={4} />
          ) : !logs.data || logs.data.items.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No entries yet"
                description="Signing in and changing a booking both write an entry."
              />
            </div>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>When</TH>
                  <TH>Actor</TH>
                  <TH>Action</TH>
                  <TH>Entity</TH>
                </TR>
              </THead>
              <TBody>
                {logs.data.items.map((entry) => (
                  <TR key={entry.id}>
                    <TD className="whitespace-nowrap text-xs tabular-nums">
                      {new Date(entry.createdAt).toLocaleString("en-IN")}
                    </TD>
                    <TD className="text-xs">{entry.actorEmail ?? "system"}</TD>
                    <TD className="font-mono text-xs">{entry.action}</TD>
                    <TD className="text-xs">
                      {entry.entityType}
                      {entry.entityId ? ` · ${entry.entityId.slice(0, 8)}` : ""}
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

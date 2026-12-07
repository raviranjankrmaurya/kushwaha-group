"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Badge,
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

export default function MachineryPage() {
  const { api } = useAuth();
  const machines = useQuery({
    queryKey: ["machines"],
    queryFn: () => api.admin.machines({ size: 100, sort: "displayOrder,asc" }),
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Machinery</h1>
        <p className="mt-1 text-sm text-stone-600">
          Equipment records. Horsepower, rates and availability are entered by the owner — the
          platform never guesses them.
        </p>
      </div>

      {machines.isError ? <Card><CardContent className="p-6 text-sm text-red-700">{describeError(machines.error)}</CardContent></Card> : null}

      <Card>
        <CardContent className="p-0">
          {machines.isLoading ? (
            <TableSkeleton rows={5} cols={6} />
          ) : !machines.data || machines.data.items.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No equipment on record"
                description="Add machines through the machinery editor (Phase 3/5). The public catalogue stays empty until records exist."
              />
            </div>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Name</TH>
                  <TH>Division</TH>
                  <TH>Brand / model</TH>
                  <TH>HP</TH>
                  <TH>Rate</TH>
                  <TH>Availability</TH>
                </TR>
              </THead>
              <TBody>
                {machines.data.items.map((machine) => (
                  <TR key={machine.id}>
                    <TD className="font-medium">{machine.name}</TD>
                    <TD className="text-xs">{machine.division}</TD>
                    <TD className="text-xs">
                      {[machine.brand, machine.model].filter(Boolean).join(" · ") || "—"}
                    </TD>
                    <TD className="tabular-nums">{machine.horsepower ?? "—"}</TD>
                    <TD className="tabular-nums">
                      {machine.rentalRate
                        ? `₹${machine.rentalRate}${machine.rateUnit ? ` / ${machine.rateUnit}` : ""}`
                        : "—"}
                    </TD>
                    <TD>
                      <Badge variant={machine.availability === "AVAILABLE" ? "default" : "neutral"}>
                        {machine.availability}
                      </Badge>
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

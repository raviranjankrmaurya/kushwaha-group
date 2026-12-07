"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from "@kushwaha/ui";
import { useAuth, describeError } from "../../lib/auth";

function Metric({
  label,
  value,
  hint,
}: {
  label: string;
  value: number | undefined;
  hint?: string;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">{label}</p>
        <p className="mt-2 text-3xl font-semibold tabular-nums text-stone-900">
          {value === undefined ? <Skeleton className="h-8 w-16" /> : value}
        </p>
        {hint ? <p className="mt-1 text-xs text-stone-500">{hint}</p> : null}
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { api } = useAuth();
  const summary = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: () => api.admin.summary(),
  });

  if (summary.isError) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-red-700">{describeError(summary.error)}</CardContent>
      </Card>
    );
  }

  const data = summary.data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Dashboard</h1>
        <p className="mt-1 text-sm text-stone-600">
          Live figures from the database. Nothing here is sample data.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Pending bookings" value={data?.pendingBookings} hint="Awaiting your confirmation" />
        <Metric label="Total bookings" value={data?.totalBookings} />
        <Metric
          label="Machines available"
          value={data?.activeMachines}
          hint={data ? `of ${data.totalMachines} on record` : undefined}
        />
        <Metric
          label="Published pages"
          value={data?.publishedPages}
          hint={data ? `of ${data.totalPages} pages` : undefined}
        />
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Recent bookings</CardTitle>
          <Link href="/bookings" className="text-sm font-medium text-emerald-800 hover:underline">
            All bookings →
          </Link>
        </CardHeader>
        <CardContent className="px-0">
          {summary.isLoading ? (
            <div className="space-y-2 px-6">
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-full" />
            </div>
          ) : !data || data.recentBookings.length === 0 ? (
            <div className="px-6">
              <EmptyState
                title="No bookings yet"
                description="Bookings appear here the moment a visitor submits the form on the website."
              />
            </div>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Reference</TH>
                  <TH>Customer</TH>
                  <TH>Phone</TH>
                  <TH>Status</TH>
                </TR>
              </THead>
              <TBody>
                {data.recentBookings.map((booking) => (
                  <TR key={booking.id}>
                    <TD className="font-mono text-xs">{booking.reference}</TD>
                    <TD>{booking.customerName}</TD>
                    <TD className="tabular-nums">{booking.phone}</TD>
                    <TD>
                      <Badge variant={booking.status === "PENDING" ? "warning" : "neutral"}>
                        {booking.status}
                      </Badge>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Not built yet</CardTitle>
        </CardHeader>
        <CardContent className="text-sm leading-relaxed text-stone-600">
          The website CMS, media library, farming, warehouse, workshop, finance and AI
          workspaces are scheduled in later phases and are deliberately absent rather than
          shown as empty buttons. See <span className="font-medium">docs/ROADMAP.md</span>.
        </CardContent>
      </Card>
    </div>
  );
}

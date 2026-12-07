"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BookingStatus } from "@kushwaha/types";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Select,
  Table,
  TableSkeleton,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from "@kushwaha/ui";
import { useAuth, describeError } from "../../../lib/auth";

const STATUSES: BookingStatus[] = [
  "PENDING",
  "CONFIRMED",
  "ASSIGNED",
  "IN_PROGRESS",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
];

const tone: Record<BookingStatus, "warning" | "info" | "neutral" | "default" | "danger"> = {
  PENDING: "warning",
  CONFIRMED: "info",
  ASSIGNED: "info",
  IN_PROGRESS: "info",
  COMPLETED: "default",
  REJECTED: "danger",
  CANCELLED: "neutral",
};

export default function BookingsPage() {
  const { api, can } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState<BookingStatus | "">("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const bookings = useQuery({
    queryKey: ["bookings", page, status],
    queryFn: () => api.admin.bookings({ page, size: 20, ...(status ? { status } : {}) }),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, next }: { id: string; next: BookingStatus }) =>
      api.admin.updateBookingStatus(id, next),
    onSuccess: (booking) => {
      setFeedback(`Booking ${booking.reference} is now ${booking.status}.`);
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
    },
    onError: (error) => setFeedback(describeError(error)),
  });

  const canUpdate = can("booking:update");
  const totalPages = bookings.data?.totalPages ?? 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Bookings</h1>
          <p className="mt-1 text-sm text-stone-600">
            Enquiries from the website. Confirm by phone before assigning a machine.
          </p>
        </div>
        <div className="w-48">
          <Select
            aria-label="Filter by status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as BookingStatus | "");
              setPage(0);
            }}
          >
            <option value="">All statuses</option>
            {STATUSES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {feedback ? <Alert tone="info">{feedback}</Alert> : null}
      {bookings.isError ? <Alert tone="error">{describeError(bookings.error)}</Alert> : null}

      <Card>
        <CardContent className="p-0">
          {bookings.isLoading ? (
            <TableSkeleton rows={6} cols={5} />
          ) : !bookings.data || bookings.data.items.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No bookings match this filter"
                description="Nothing has been submitted yet, or every booking in this status has been cleared."
              />
            </div>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Reference</TH>
                  <TH>Customer</TH>
                  <TH>Division / machine</TH>
                  <TH>Preferred date</TH>
                  <TH>Status</TH>
                  {canUpdate ? <TH>Change status</TH> : null}
                </TR>
              </THead>
              <TBody>
                {bookings.data.items.map((booking) => (
                  <TR key={booking.id}>
                    <TD className="font-mono text-xs">{booking.reference}</TD>
                    <TD>
                      <p className="font-medium text-stone-900">{booking.customerName}</p>
                      <p className="text-xs tabular-nums text-stone-500">{booking.phone}</p>
                      {booking.village ? (
                        <p className="text-xs text-stone-500">{booking.village}</p>
                      ) : null}
                    </TD>
                    <TD className="text-xs">
                      <p>{booking.serviceCategory ?? "—"}</p>
                      <p className="text-stone-500">{booking.machineOrService ?? "—"}</p>
                    </TD>
                    <TD className="text-xs tabular-nums">{booking.preferredDate ?? "—"}</TD>
                    <TD>
                      <Badge variant={tone[booking.status]}>{booking.status}</Badge>
                    </TD>
                    {canUpdate ? (
                      <TD>
                        <Select
                          aria-label={`Change status of ${booking.reference}`}
                          value={booking.status}
                          disabled={updateStatus.isPending}
                          onChange={(event) =>
                            updateStatus.mutate({
                              id: booking.id,
                              next: event.target.value as BookingStatus,
                            })
                          }
                        >
                          {STATUSES.map((value) => (
                            <option key={value} value={value}>
                              {value}
                            </option>
                          ))}
                        </Select>
                      </TD>
                    ) : null}
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {totalPages > 1 ? (
        <div className="flex items-center justify-between text-sm text-stone-600">
          <p>
            Page {page + 1} of {totalPages} · {bookings.data?.total ?? 0} bookings
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0}
              onClick={() => setPage((value) => Math.max(0, value - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((value) => value + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Alert,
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

export default function UsersPage() {
  const { api, can } = useAuth();
  const allowed = can("user:read");

  const users = useQuery({
    queryKey: ["users"],
    queryFn: () => api.admin.users({ size: 50 }),
    enabled: allowed,
  });

  if (!allowed) {
    return (
      <Alert tone="warning" title="Not permitted">
        Your role does not include <code>user:read</code>.
      </Alert>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
          Users and permissions
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Every account is created by the owner. Roles carry permissions; the backend enforces
          them on every request.
        </p>
      </div>

      {users.isError ? <Alert tone="error">{describeError(users.error)}</Alert> : null}

      <Card>
        <CardContent className="p-0">
          {users.isLoading ? (
            <TableSkeleton rows={4} cols={3} />
          ) : !users.data || users.data.items.length === 0 ? (
            <div className="p-6">
              <EmptyState title="No users" description="Create the owner account via bootstrap." />
            </div>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Name</TH>
                  <TH>Email</TH>
                  <TH>Roles</TH>
                </TR>
              </THead>
              <TBody>
                {users.data.items.map((user) => (
                  <TR key={user.id}>
                    <TD className="font-medium">{user.fullName}</TD>
                    <TD className="text-xs">{user.email}</TD>
                    <TD>
                      <div className="flex flex-wrap gap-1">
                        {user.roles.map((role) => (
                          <Badge key={role} variant="neutral">
                            {role}
                          </Badge>
                        ))}
                      </div>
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

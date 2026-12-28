"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Loader2, Mail, Trash2, UserPlus } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useWorkspaces } from "@/features/tenant/useTenantQueries";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import type {
  IApiResponse,
  IOrganization,
  IUserSummary,
  OrgRole,
  WorkspaceRole,
} from "@/types";

interface IOrgMemberRow {
  id: string;
  userId: string;
  role: OrgRole;
  joinedAt: string;
  user: IUserSummary;
}

interface IInviteRow {
  id: string;
  email: string;
  orgRole: OrgRole;
  workspaceRole: WorkspaceRole | null;
  token: string;
  expiresAt: string;
  workspace?: { id: string; name: string } | null;
}

export default function OrgSettingsPage() {
  const { orgId } = useParams<{ orgId: string }>();
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((s) => s.user);

  const { data: org, isLoading: orgLoading } = useQuery({
    queryKey: ["org", orgId],
    enabled: Boolean(orgId),
    queryFn: async () => {
      const res = await api.get<IApiResponse<IOrganization>>(`/orgs/${orgId}`);
      return res.data.data;
    },
  });

  const { data: members = [] } = useQuery({
    queryKey: ["org-members", orgId],
    enabled: Boolean(orgId),
    queryFn: async () => {
      const res = await api.get<IApiResponse<IOrgMemberRow[]>>(
        `/orgs/${orgId}/members`,
      );
      return res.data.data;
    },
  });

  const { data: workspaces = [] } = useWorkspaces(orgId);

  const canManage = org?.myRole === "ORG_OWNER" || org?.myRole === "ORG_ADMIN";
  const isOwner = org?.myRole === "ORG_OWNER";

  const { data: invites = [] } = useQuery({
    queryKey: ["org-invites", orgId],
    enabled: Boolean(orgId && canManage),
    queryFn: async () => {
      const res = await api.get<IApiResponse<IInviteRow[]>>(
        `/orgs/${orgId}/invites`,
      );
      return res.data.data;
    },
  });

  const [orgName, setOrgName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteOrgRole, setInviteOrgRole] = useState<OrgRole>("ORG_MEMBER");
  const [inviteWsId, setInviteWsId] = useState("");
  const [inviteWsRole, setInviteWsRole] = useState<WorkspaceRole>("MEMBER");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (org?.name) setOrgName(org.name);
  }, [org?.name]);

  const updateOrg = useMutation({
    mutationFn: async () => {
      await api.patch(`/orgs/${orgId}`, { name: orgName });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org", orgId] });
      queryClient.invalidateQueries({ queryKey: ["orgs"] });
      toast.success("Organization updated");
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const sendInvite = useMutation({
    mutationFn: async (e: React.FormEvent) => {
      e.preventDefault();
      const res = await api.post<
        IApiResponse<{ invite: IInviteRow; inviteUrl: string }>
      >(`/orgs/${orgId}/invites`, {
        email: inviteEmail,
        orgRole: inviteOrgRole,
        ...(inviteWsId
          ? { workspaceId: inviteWsId, workspaceRole: inviteWsRole }
          : {}),
      });
      return res.data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["org-invites", orgId] });
      setInviteEmail("");
      navigator.clipboard?.writeText(data.inviteUrl).catch(() => {});
      toast.success("Invite sent! Invite link copied to clipboard.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const revokeInvite = useMutation({
    mutationFn: async (inviteId: string) => {
      await api.delete(`/orgs/${orgId}/invites/${inviteId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org-invites", orgId] });
      toast.success("Invitation revoked");
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const updateRole = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: OrgRole }) => {
      await api.patch(`/orgs/${orgId}/members/${userId}/role`, { role });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org-members", orgId] });
      toast.success("Role updated");
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const removeMember = useMutation({
    mutationFn: async (userId: string) => {
      await api.delete(`/orgs/${orgId}/members/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org-members", orgId] });
      toast.success("Member removed");
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  if (orgLoading) {
    return (
      <DashboardShell>
        <div className="flex py-16 justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell>
      <div className="w-full space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              {org?.name} — Organization Settings
            </h1>
            <p className="text-sm text-slate-500">
              Manage tenant details, team invitations, and member permissions.
            </p>
          </div>
          <span className="rounded-md bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
            Your Role: {org?.myRole}
          </span>
        </div>

        {/* Top Grid: Org Profile & Invite Form */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Organization Profile */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
            <h2 className="text-base font-semibold text-slate-900">
              Organization Details
            </h2>
            <div className="mt-4 space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="orgName">Name</Label>
                <Input
                  id="orgName"
                  value={orgName}
                  disabled={!canManage}
                  onChange={(e) => setOrgName(e.target.value)}
                  className="h-10"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Slug</Label>
                <Input
                  value={org?.slug ?? ""}
                  disabled
                  className="h-10 bg-slate-50 font-mono text-xs"
                />
              </div>
              {canManage && (
                <Button
                  onClick={() => updateOrg.mutate()}
                  disabled={updateOrg.isPending || !orgName.trim()}
                  className="bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  Save changes
                </Button>
              )}
            </div>
          </div>

          {/* Invite Form */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
            <div className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-semibold text-slate-900">
                Invite Team Member
              </h2>
            </div>

            {!canManage ? (
              <p className="mt-3 text-sm text-slate-500">
                Only organization owners and admins can send invitations.
              </p>
            ) : (
              <form onSubmit={sendInvite.mutate} className="mt-4 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Email address</Label>
                    <Input
                      type="email"
                      required
                      placeholder="teammate@company.com"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className="h-10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Organization Role</Label>
                    <select
                      value={inviteOrgRole}
                      onChange={(e) =>
                        setInviteOrgRole(e.target.value as OrgRole)
                      }
                      className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                    >
                      <option value="ORG_MEMBER">ORG_MEMBER</option>
                      <option value="ORG_ADMIN">ORG_ADMIN</option>
                      {isOwner && <option value="ORG_OWNER">ORG_OWNER</option>}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Also add to Workspace (optional)</Label>
                    <select
                      value={inviteWsId}
                      onChange={(e) => setInviteWsId(e.target.value)}
                      className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                    >
                      <option value="">None</option>
                      {workspaces.map((ws) => (
                        <option key={ws.id} value={ws.id}>
                          {ws.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {inviteWsId && (
                    <div className="space-y-1.5">
                      <Label>Workspace Role</Label>
                      <select
                        value={inviteWsRole}
                        onChange={(e) =>
                          setInviteWsRole(e.target.value as WorkspaceRole)
                        }
                        className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                      >
                        <option value="MEMBER">MEMBER</option>
                        <option value="ADMIN">ADMIN</option>
                        <option value="VIEWER">VIEWER</option>
                      </select>
                    </div>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={sendInvite.isPending}
                  className="bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  {sendInvite.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Send Invitation
                </Button>
              </form>
            )}
          </div>
        </div>

        {/* Members Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-base font-semibold text-slate-900">
              Organization Members ({members.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Member</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {members.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-900">
                        {m.user.name}
                      </p>
                      <p className="text-xs text-slate-500">{m.user.email}</p>
                    </td>
                    <td className="px-5 py-3">
                      {isOwner && m.userId !== currentUser?.id ? (
                        <select
                          value={m.role}
                          onChange={(e) =>
                            updateRole.mutate({
                              userId: m.userId,
                              role: e.target.value as OrgRole,
                            })
                          }
                          className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium"
                        >
                          <option value="ORG_OWNER">ORG_OWNER</option>
                          <option value="ORG_ADMIN">ORG_ADMIN</option>
                          <option value="ORG_MEMBER">ORG_MEMBER</option>
                        </select>
                      ) : (
                        <span className="rounded bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                          {m.role}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {isOwner && m.userId !== currentUser?.id && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeMember.mutate(m.userId)}
                          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pending Invites */}
        {canManage && invites.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3.5">
              <Mail className="h-4 w-4 text-amber-600" />
              <h2 className="text-base font-semibold text-slate-900">
                Pending Invitations ({invites.length})
              </h2>
            </div>
            <div className="divide-y divide-slate-100">
              {invites.map((inv) => {
                const link =
                  typeof window !== "undefined"
                    ? `${window.location.origin}/invite/${inv.token}`
                    : `/invite/${inv.token}`;
                return (
                  <div
                    key={inv.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{inv.email}</p>
                      <p className="text-xs text-slate-500">
                        Role: {inv.orgRole}
                        {inv.workspace
                          ? ` · Workspace: ${inv.workspace.name} (${inv.workspaceRole})`
                          : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          navigator.clipboard.writeText(link);
                          toast.success("Invite link copied!");
                        }}
                      >
                        <Copy className="mr-1.5 h-3.5 w-3.5" />
                        Copy Link
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => revokeInvite.mutate(inv.id)}
                        className="text-rose-600 hover:bg-rose-50"
                      >
                        Revoke
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

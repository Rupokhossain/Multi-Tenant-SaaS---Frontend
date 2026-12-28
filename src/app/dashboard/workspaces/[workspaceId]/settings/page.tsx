"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash2, UserPlus } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import type {
  IApiResponse,
  IUserSummary,
  IWorkspace,
  WorkspaceRole,
} from "@/types";

interface IWsMemberRow {
  id: string;
  userId: string;
  role: WorkspaceRole;
  joinedAt: string;
  user: IUserSummary;
}

interface IOrgMemberOption {
  userId: string;
  user: IUserSummary;
}

export default function WorkspaceSettingsPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((s) => s.user);

  const { data: workspace, isLoading } = useQuery({
    queryKey: ["workspace", workspaceId],
    enabled: Boolean(workspaceId),
    queryFn: async () => {
      const res = await api.get<IApiResponse<IWorkspace>>(
        `/workspaces/${workspaceId}`,
      );
      return res.data.data;
    },
  });

  const { data: members = [] } = useQuery({
    queryKey: ["workspace-members", workspaceId],
    enabled: Boolean(workspaceId),
    queryFn: async () => {
      const res = await api.get<IApiResponse<IWsMemberRow[]>>(
        `/workspaces/${workspaceId}/members`,
      );
      return res.data.data;
    },
  });

  const { data: orgMembers = [] } = useQuery({
    queryKey: ["org-members", workspace?.organizationId],
    enabled: Boolean(workspace?.organizationId),
    queryFn: async () => {
      const res = await api.get<IApiResponse<IOrgMemberOption[]>>(
        `/orgs/${workspace?.organizationId}/members`,
      );
      return res.data.data;
    },
  });

  const isAdmin = workspace?.myRole === "ADMIN";
  const existingMemberIds = new Set(members.map((m) => m.userId));
  const availableOrgMembers = orgMembers.filter(
    (om) => !existingMemberIds.has(om.userId),
  );

  const [wsName, setWsName] = useState("");
  const [wsDesc, setWsDesc] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedRole, setSelectedRole] = useState<WorkspaceRole>("MEMBER");

  useEffect(() => {
    if (workspace) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setWsName(workspace.name);
      setWsDesc(workspace.description ?? "");
    }
  }, [workspace]);

  const updateWs = useMutation({
    mutationFn: async () => {
      await api.patch(`/workspaces/${workspaceId}`, {
        name: wsName,
        description: wsDesc || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId] });
      queryClient.invalidateQueries({
        queryKey: ["workspaces", workspace?.organizationId],
      });
      toast.success("Workspace updated");
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const addMember = useMutation({
    mutationFn: async (e: React.FormEvent) => {
      e.preventDefault();
      await api.post(`/workspaces/${workspaceId}/members`, {
        userId: selectedUserId,
        role: selectedRole,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["workspace-members", workspaceId],
      });
      setSelectedUserId("");
      toast.success("Member added to workspace");
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const updateRole = useMutation({
    mutationFn: async ({
      userId,
      role,
    }: {
      userId: string;
      role: WorkspaceRole;
    }) => {
      await api.patch(`/workspaces/${workspaceId}/members/${userId}/role`, {
        role,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["workspace-members", workspaceId],
      });
      toast.success("Workspace role updated");
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const removeMember = useMutation({
    mutationFn: async (userId: string) => {
      await api.delete(`/workspaces/${workspaceId}/members/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["workspace-members", workspaceId],
      });
      toast.success("Member removed from workspace");
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  if (isLoading) {
    return (
      <DashboardShell>
        <div className="flex justify-center py-16">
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
              {workspace?.name} — Workspace Settings
            </h1>
            <p className="text-sm text-slate-500">
              Control who has access to this isolated workspace and their role.
            </p>
          </div>
          <span className="rounded-md bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
            Your Role: {workspace?.myRole}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Workspace Details */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
            <h2 className="text-base font-semibold text-slate-900">
              General Details
            </h2>
            <div className="mt-4 space-y-3">
              <div className="space-y-1.5">
                <Label>Workspace Name</Label>
                <Input
                  value={wsName}
                  disabled={!isAdmin}
                  onChange={(e) => setWsName(e.target.value)}
                  className="h-10"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Description</Label>
                <Input
                  value={wsDesc}
                  disabled={!isAdmin}
                  onChange={(e) => setWsDesc(e.target.value)}
                  className="h-10"
                />
              </div>
              {isAdmin && (
                <Button
                  onClick={() => updateWs.mutate()}
                  disabled={updateWs.isPending || !wsName.trim()}
                  className="bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  Save changes
                </Button>
              )}
            </div>
          </div>

          {/* Add Org Member to Workspace */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
            <div className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-blue-600" />
              <h2 className="text-base font-semibold text-slate-900">
                Add Organization Member
              </h2>
            </div>

            {!isAdmin ? (
              <p className="mt-3 text-sm text-slate-500">
                Only workspace admins can add or manage members.
              </p>
            ) : availableOrgMembers.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                All organization members are already in this workspace. Invite
                more members in Org Settings first.
              </p>
            ) : (
              <form onSubmit={addMember.mutate} className="mt-4 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Select Org Member</Label>
                    <select
                      required
                      value={selectedUserId}
                      onChange={(e) => setSelectedUserId(e.target.value)}
                      className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                    >
                      <option value="">Choose a member...</option>
                      {availableOrgMembers.map((om) => (
                        <option key={om.userId} value={om.userId}>
                          {om.user.name} ({om.user.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Workspace Role</Label>
                    <select
                      value={selectedRole}
                      onChange={(e) =>
                        setSelectedRole(e.target.value as WorkspaceRole)
                      }
                      className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                    >
                      <option value="MEMBER">MEMBER</option>
                      <option value="ADMIN">ADMIN</option>
                      <option value="VIEWER">VIEWER (Read-only)</option>
                    </select>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={addMember.isPending || !selectedUserId}
                  className="bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  Add to workspace
                </Button>
              </form>
            )}
          </div>
        </div>

        {/* Workspace Members Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-base font-semibold text-slate-900">
              Workspace Members ({members.length})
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
                      {isAdmin && m.userId !== currentUser?.id ? (
                        <select
                          value={m.role}
                          onChange={(e) =>
                            updateRole.mutate({
                              userId: m.userId,
                              role: e.target.value as WorkspaceRole,
                            })
                          }
                          className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium"
                        >
                          <option value="ADMIN">ADMIN</option>
                          <option value="MEMBER">MEMBER</option>
                          <option value="VIEWER">VIEWER</option>
                        </select>
                      ) : (
                        <span className="rounded bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                          {m.role}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {isAdmin && m.userId !== currentUser?.id && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeMember.mutate(m.userId)}
                          className="text-rose-600 hover:bg-rose-50"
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
      </div>
    </DashboardShell>
  );
}

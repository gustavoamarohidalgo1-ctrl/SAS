import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Search,
  Mail,
  Phone,
  MoreVertical,
  Shield,
  UserPlus,
  Users,
  Crown,
  Settings,
  Trash2,
} from 'lucide-react';
import { api } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { getInitials } from '@/utils/cn';
import { useToast } from '@/components/ui/Toast';
import type { User } from '@/types';

const roleConfig = {
  ADMIN: { label: 'Admin', color: 'bg-violet-50 text-violet-600', icon: Crown },
  MANAGER: { label: 'Manager', color: 'bg-blue-50 text-blue-600', icon: Settings },
  MEMBER: { label: 'Member', color: 'bg-gray-100 text-gray-600', icon: Users },
  VIEWER: { label: 'Viewer', color: 'bg-emerald-50 text-emerald-600', icon: Shield },
};

export default function TeamPage() {
  const [search, setSearch] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<string>('MEMBER');
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: membersData, isLoading } = useQuery({
    queryKey: ['members', search],
    queryFn: () => {
      const params = search ? `?search=${search}` : '';
      return api.get(`/users/${params}`).then((res) => res.data);
    },
  });

  const inviteMutation = useMutation({
    mutationFn: (data: { email: string; role: string }) => api.post('/users/invite/', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      setShowInviteModal(false);
      setInviteEmail('');
      setInviteRole('MEMBER');
      showToast('success', 'Invitation sent successfully!');
    },
    onError: () => {
      showToast('error', 'Failed to send invitation');
    },
  });

  const members: User[] = membersData?.results || [];

  const stats = {
    total: members.length,
    admins: members.filter((m) => m.role === 'ADMIN').length,
    managers: members.filter((m) => m.role === 'MANAGER').length,
    active: members.filter((m) => m.is_active).length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Team Members</h1>
          <p className="text-gray-500">Manage your team and permissions</p>
        </div>
        <Button
          className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-500/25 rounded-xl"
          onClick={() => setShowInviteModal(true)}
        >
          <UserPlus className="h-4 w-4 mr-2" />
          Invite Member
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Members', value: stats.total, color: 'from-violet-500 to-purple-400' },
          { label: 'Admins', value: stats.admins, color: 'from-amber-500 to-orange-400' },
          { label: 'Managers', value: stats.managers, color: 'from-blue-500 to-cyan-400' },
          { label: 'Active', value: stats.active, color: 'from-emerald-500 to-green-400' },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                  <Users className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-500">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search members..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
        />
      </div>

      {/* Members Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : members.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Users className="h-10 w-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No team members yet</h3>
            <p className="text-gray-500 mb-6">Invite your team to get started</p>
            <Button onClick={() => setShowInviteModal(true)}>
              <UserPlus className="h-4 w-4 mr-2" />
              Invite Member
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((member) => {
            const role = roleConfig[member.role];
            return (
              <Card key={member.id} className="hover:shadow-lg transition-all group">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white font-bold text-lg">
                          {getInitials(member.first_name, member.last_name)}
                        </div>
                        {member.is_active && (
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white" />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{member.full_name || member.username}</p>
                        <p className="text-sm text-gray-500">{member.email}</p>
                      </div>
                    </div>
                    <button className="p-2 rounded-lg hover:bg-gray-100 opacity-0 group-hover:opacity-100 transition-all">
                      <MoreVertical className="h-4 w-4 text-gray-400" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className={`px-3 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 ${role.color}`}>
                      <role.icon className="h-3.5 w-3.5" />
                      {role.label}
                    </span>
                    <div className="flex items-center gap-2">
                      {member.phone && (
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5" />
                        </span>
                      )}
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>

                  {member.job_title && (
                    <p className="mt-3 text-sm text-gray-500">{member.job_title}</p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Invite Modal */}
      <Modal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        title="Invite Team Member"
        size="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            inviteMutation.mutate({ email: inviteEmail, role: inviteRole });
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              placeholder="colleague@company.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="ADMIN">Admin - Full access</option>
              <option value="MANAGER">Manager - Can manage projects</option>
              <option value="MEMBER">Member - Can contribute</option>
              <option value="VIEWER">Viewer - Read only</option>
            </select>
          </div>
          <div className="flex gap-3 justify-end pt-4">
            <Button type="button" variant="outline" onClick={() => setShowInviteModal(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={inviteMutation.isPending}>
              {inviteMutation.isPending ? 'Sending...' : 'Send Invitation'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

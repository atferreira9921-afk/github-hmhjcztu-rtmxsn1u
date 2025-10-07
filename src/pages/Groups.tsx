import { useState } from "react";
import { Users, Plus, Pencil, Trash2, UserPlus, ChevronLeft } from "lucide-react";
import { Header } from "@/components/Layout/Header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import BottomNavigation from "@/components/Layout/BottomNavigation";
import { useNavigate } from "react-router-dom";
import { 
  useGroups, 
  useGroupMembers,
  useCreateGroup, 
  useUpdateGroup, 
  useDeleteGroup,
  useAddGroupMember,
  useRemoveGroupMember 
} from "@/hooks/useGroups";
import { useAuth } from "@/hooks/useAuth";

export default function Groups() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: groups } = useGroups();
  const createGroup = useCreateGroup();
  const updateGroup = useUpdateGroup();
  const deleteGroup = useDeleteGroup();

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<any>(null);
  const [selectedGroup, setSelectedGroup] = useState<any>(null);
  const [newGroupName, setNewGroupName] = useState("");

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    await createGroup.mutateAsync(newGroupName);
    setNewGroupName("");
    setCreateDialogOpen(false);
  };

  const handleUpdateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingGroup) {
      await updateGroup.mutateAsync({ 
        id: editingGroup.id, 
        name: editingGroup.name 
      });
      setEditingGroup(null);
    }
  };

  const handleDeleteGroup = async (id: string) => {
    if (confirm("Are you sure you want to delete this group? This action cannot be undone.")) {
      await deleteGroup.mutateAsync(id);
    }
  };

  const isOwner = (group: any) => {
    return group.owner_user_id === user?.id;
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header title="Groups" subtitle="Manage your financial groups">
        <Button variant="ghost" size="icon" onClick={() => navigate("/settings")}>
          <ChevronLeft size={20} />
        </Button>
      </Header>

      {/* Content */}
      <main className="max-w-md mx-auto p-4 space-y-4">
        {/* Create Group Button */}
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full" size="lg">
              <Plus size={20} className="mr-2" />
              Create New Group
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Group</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateGroup} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="group-name">Group Name</Label>
                <Input
                  id="group-name"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="Family Budget, Roommates, etc."
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={createGroup.isPending}>
                {createGroup.isPending ? "Creating..." : "Create Group"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Groups List */}
        <div className="space-y-3">
          {!groups || groups.length === 0 ? (
            <Card className="p-8 text-center">
              <Users size={48} className="mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No groups yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Create a group to share finances with family or roommates
              </p>
            </Card>
          ) : (
            groups.map((group) => (
              <Card key={group.id} className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold">{group.name}</h3>
                      {isOwner(group) && (
                        <Badge variant="secondary">Owner</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Created {new Date(group.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  
                  {isOwner(group) && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingGroup(group)}
                      >
                        <Pencil size={16} />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteGroup(group.id)}
                      >
                        <Trash2 size={16} className="text-destructive" />
                      </Button>
                    </div>
                  )}
                </div>

                <Separator className="my-3" />

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setSelectedGroup(group)}
                >
                  <Users size={16} className="mr-2" />
                  Manage Members
                </Button>
              </Card>
            ))
          )}
        </div>

        {/* Edit Group Dialog */}
        {editingGroup && (
          <Dialog open={!!editingGroup} onOpenChange={() => setEditingGroup(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Group</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleUpdateGroup} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-group-name">Group Name</Label>
                  <Input
                    id="edit-group-name"
                    value={editingGroup.name}
                    onChange={(e) => setEditingGroup({ ...editingGroup, name: e.target.value })}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={updateGroup.isPending}>
                  {updateGroup.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}

        {/* Group Members Dialog */}
        {selectedGroup && (
          <GroupMembersDialog 
            group={selectedGroup}
            isOwner={isOwner(selectedGroup)}
            onClose={() => setSelectedGroup(null)}
          />
        )}
      </main>

      <BottomNavigation />
    </div>
  );
}

function GroupMembersDialog({ 
  group, 
  isOwner,
  onClose 
}: { 
  group: any; 
  isOwner: boolean;
  onClose: () => void;
}) {
  const { data: members } = useGroupMembers(group.id);
  const addMember = useAddGroupMember();
  const removeMember = useRemoveGroupMember();

  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [newMemberRole, setNewMemberRole] = useState<"editor" | "viewer">("viewer");

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    await addMember.mutateAsync({
      groupId: group.id,
      email: newMemberEmail,
      role: newMemberRole,
    });
    setNewMemberEmail("");
    setNewMemberRole("viewer");
    setAddMemberOpen(false);
  };

  const handleRemoveMember = async (memberId: string) => {
    if (confirm("Remove this member from the group?")) {
      await removeMember.mutateAsync({ groupId: group.id, memberId });
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Group Members - {group.name}</DialogTitle>
        </DialogHeader>

        {isOwner && (
          <Dialog open={addMemberOpen} onOpenChange={setAddMemberOpen}>
            <DialogTrigger asChild>
              <Button className="w-full mb-4">
                <UserPlus size={16} className="mr-2" />
                Add Member
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Group Member</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddMember} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="member-email">Email Address</Label>
                  <Input
                    id="member-email"
                    type="email"
                    value={newMemberEmail}
                    onChange={(e) => setNewMemberEmail(e.target.value)}
                    placeholder="user@example.com"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="member-role">Role</Label>
                  <Select value={newMemberRole} onValueChange={(value: "editor" | "viewer") => setNewMemberRole(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="viewer">Viewer (Read-only)</SelectItem>
                      <SelectItem value="editor">Editor (Can edit)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full" disabled={addMember.isPending}>
                  {addMember.isPending ? "Adding..." : "Add Member"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}

        <div className="space-y-2">
          {members?.map((member: any) => (
            <Card key={member.id} className="p-3">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="font-medium">{member.profiles?.name || "Unknown"}</p>
                  <p className="text-sm text-muted-foreground">{member.profiles?.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={member.role === "owner" ? "default" : "secondary"}>
                    {member.role}
                  </Badge>
                  {isOwner && member.role !== "owner" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleRemoveMember(member.id)}
                    >
                      <Trash2 size={14} className="text-destructive" />
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

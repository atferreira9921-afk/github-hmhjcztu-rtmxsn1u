import { Users } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useProfile } from "@/contexts/ProfileContext";
import { useGroups, useGroupMembers } from "@/hooks/useGroups";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/useDashboardStats";

export function ProfileSelector() {
  const { user } = useAuth();
  const { selectedUserId, isJointView, setSelectedUserId, setIsJointView } = useProfile();
  const { data: groups } = useGroups();
  const { data: currentUserProfile } = useUserProfile();
  
  // Get all unique members from all groups
  const groupIds = groups?.map(g => g.id) || [];
  const { data: allMembers } = useGroupMembers(groupIds[0]); // For now, use first group
  const members = (allMembers as any) || [];

  const handleValueChange = (value: string) => {
    if (value === "joint") {
      setIsJointView(true);
      setSelectedUserId(null);
    } else {
      setIsJointView(false);
      setSelectedUserId(value);
    }
  };

  const currentValue = isJointView ? "joint" : (selectedUserId || user?.id || "");
  
  // Get the display name for the selected profile
  const getDisplayName = () => {
    if (isJointView) return "Joint Profile";
    if (!selectedUserId || selectedUserId === user?.id) {
      return currentUserProfile?.name || currentUserProfile?.email?.split('@')[0] || "My Profile";
    }
    const member = members.find((m: any) => m.user_id === selectedUserId);
    const profile = member?.profiles as any;
    return profile?.name || profile?.email?.split('@')[0] || "Member";
  };

  return (
    <div className="w-full">
      <Select value={currentValue} onValueChange={handleValueChange}>
        <SelectTrigger className="w-full bg-card">
          <div className="flex items-center gap-2 w-full">
            <Users size={16} className="shrink-0" />
            <span className="truncate flex-1 text-left">{getDisplayName()}</span>
          </div>
        </SelectTrigger>
        <SelectContent className="bg-popover z-50">
          <SelectItem value={user?.id || ""}>
            {currentUserProfile?.name || currentUserProfile?.email?.split('@')[0] || "My Profile"}
          </SelectItem>
          <SelectItem value="joint">Joint Profile</SelectItem>
          {members.filter((m: any) => m.user_id !== user?.id).map((member: any) => {
            const profile = member.profiles as any;
            return (
              <SelectItem key={member.user_id} value={member.user_id}>
                {profile?.name || profile?.email?.split('@')[0] || "Member"}
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
}

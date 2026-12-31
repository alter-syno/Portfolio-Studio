export interface AdminRoleItem {
  id: string;
  name: string;
  description: string;
  permissions: string[];
}

export interface AdminRow {
  id: string;
  username: string;
  name: string;
  email: string;
  profilePhoto: string | null;
  isActive: boolean;
  isSeededPrimary?: boolean;
  roleId: string;
  role: { id: string; name: string; description: string };
}

export const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Owner (Full Access)",
  EDITOR: "Editor (Content Only)",
  VIEWER: "Viewer (Read Only)",
};

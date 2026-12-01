import { create } from "zustand";

interface useCurrentProjectDataHeaderProps {
  data: Partial<{
    project_name: string;
    is_owner: boolean;
    members_seed: string[];
  }>;
}

export const useCurrentProjectDataHeader =
  create<useCurrentProjectDataHeaderProps>((set) => ({
    data: {},
  }));

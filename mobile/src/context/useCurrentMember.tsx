import { create } from "zustand";

import type { ProjectDetailAndCurrentMemberInfo } from "@/types/data";

interface useCurrentMemberProp {
  data: ProjectDetailAndCurrentMemberInfo | null;
  setCurrentProjectData: (
    param: ProjectDetailAndCurrentMemberInfo | null,
  ) => void;
}

export const useCurrentMember = create<useCurrentMemberProp>((set) => ({
  data: null,

  setCurrentProjectData: (data) => {
    set({ data: data });
  },
}));

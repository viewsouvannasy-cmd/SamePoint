import { create } from "zustand";

import type { ProjectDetail } from "@/types/data";

interface useCurrentMemberProp {
  data: ProjectDetail | null;
  setCurrentProjectData: (param: ProjectDetail | null) => void;
}

export const useCurrentMember = create<useCurrentMemberProp>((set) => ({
  data: null,

  setCurrentProjectData: (data) => {
    set({ data: data });
  },
}));

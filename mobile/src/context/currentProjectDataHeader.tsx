import { create } from "zustand";

import type { ProjectDetail } from "@/types/data";

interface useCurrentProjectDataHeaderProps {
  data: ProjectDetail | null;
  setCurrentProjectData: (param: ProjectDetail | null) => void;
}

export const useCurrentProjectDataHeader =
  create<useCurrentProjectDataHeaderProps>((set) => ({
    data: null,

    setCurrentProjectData: (data) => {
      set({ data: data });
    },
  }));

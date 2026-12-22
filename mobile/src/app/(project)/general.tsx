// library
import { useState } from "react";
import { isAxiosError } from "axios";
import { useRouter } from "expo-router";

// component
import { ProjectGeneral } from "@/components/app/project/ProjectGeneral";

// context
import { useCurrentMember } from "@/context/useCurrentMember";

// api
import { useUpdateProject } from "@/api/project/project";

const General = () => {
  const { data } = useCurrentMember();

  const router = useRouter();

  const [inputProjectName, setInputProjectName] = useState(
    data?.project.project_name ?? "",
  );
  const [inputDescribe, setInputDescribe] = useState(
    data?.project.describe ?? "",
  );

  const [errorResponse, setErrorResponse] = useState<{
    point: string;
    content: string;
  } | null>(null);

  const { mutate, isPending } = useUpdateProject();

  const handleUpdateProject = () => {
    if (!data || !inputProjectName) return;
    mutate(
      {
        p_id: data.project.p_id,
        project_name: inputProjectName,
        describe: inputDescribe,
      },

      {
        onSuccess: () => {
          router.back();
        },
        onError: (error) => {
          if (isAxiosError(error) && error.response) {
            setErrorResponse(error.response.data.msg);
          }
        },
      },
    );
  };

  return (
    <ProjectGeneral
      func={handleUpdateProject}
      isPending={isPending}
      errorResponse={errorResponse}
      setErrorResponse={setErrorResponse}
      inputProjectName={inputProjectName}
      setInputProjectName={setInputProjectName}
      inputDescribe={inputDescribe}
      setInputDescribe={setInputDescribe}
      type="general"
      is_owner={data?.member.is_owner ?? false}
    />
  );
};

export default General;

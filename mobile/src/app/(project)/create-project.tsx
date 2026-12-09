// library
import { useState } from "react";
import { isAxiosError } from "axios";
import { useRouter } from "expo-router";

import { ProjectGeneral } from "@/components/app/project/ProjectGeneral";

// api
import { useCreateProject } from "@/api/project/project";

const CreateProject = () => {
  const router = useRouter();

  const [inputProjectName, setInputProjectName] = useState("");
  const [inputDescribe, setInputDescribe] = useState("");

  const { mutate, isPending } = useCreateProject();

  const [errorResponse, setErrorResponse] = useState<{
    point: string;
    content: string;
  } | null>(null);

  const handleCreateProject = () => {
    if (inputProjectName.length === 0) {
      setErrorResponse({
        point: "project_name",
        content: "Name must be at least 5 characters",
      });
      return;
    }

    mutate(
      {
        project_name: inputProjectName,
        describe: inputDescribe,
      },
      {
        onSuccess: () => {
          router.back();
          setInputDescribe("");
          setInputProjectName("");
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
      func={handleCreateProject}
      isPending={isPending}
      errorResponse={errorResponse}
      setErrorResponse={setErrorResponse}
      inputProjectName={inputProjectName}
      setInputProjectName={setInputProjectName}
      inputDescribe={inputDescribe}
      setInputDescribe={setInputDescribe}
      type="create"
      is_owner={true}
    />
  );
};

export default CreateProject;

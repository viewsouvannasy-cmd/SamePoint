// library
import { useState } from "react";

// component
import { ProjectGeneral } from "@/components/app/project/ProjectGeneral";

// context
import { useCurrentProjectDataHeader } from "@/context/currentProjectDataHeader";

const General = () => {
  const { data } = useCurrentProjectDataHeader();

  const [inputProjectName, setInputProjectName] = useState(
    data?.project_name ?? "",
  );
  const [inputDescribe, setInputDescribe] = useState(data?.describe ?? "");

  const [errorResponse, setErrorResponse] = useState<{
    point: string;
    content: string;
  } | null>(null);

  return (
    <ProjectGeneral
      func={() => console.log("sdf")}
      isPending={false}
      errorResponse={errorResponse}
      setErrorResponse={setErrorResponse}
      inputProjectName={inputProjectName}
      setInputProjectName={setInputProjectName}
      inputDescribe={inputDescribe}
      setInputDescribe={setInputDescribe}
      type="general"
      is_owner={data?.is_owner ?? false}
    />
  );
};

export default General;

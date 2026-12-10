import ProjectsTableView from "../../components/projects/ProjectsTableView";

export default function OngoingProjects() {
  return (
    <ProjectsTableView
      title="Ongoing Projects"
      subtitle="Active engineering engagements currently in sprint execution."
      fixedStatus="ONGOING"
    />
  );
}

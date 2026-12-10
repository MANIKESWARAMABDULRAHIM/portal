import ProjectsTableView from "../../components/projects/ProjectsTableView";

export default function CompletedProjects() {
  return (
    <ProjectsTableView
      title="Completed Projects"
      subtitle="Delivered and verified software systems in production."
      fixedStatus="COMPLETED"
    />
  );
}

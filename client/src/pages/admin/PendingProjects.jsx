import ProjectsTableView from "../../components/projects/ProjectsTableView";

export default function PendingProjects() {
  return (
    <ProjectsTableView
      title="Pending Projects"
      subtitle="Projects awaiting kickoff, blueprint approval, or initial resource allocation."
      fixedStatus="PENDING"
    />
  );
}

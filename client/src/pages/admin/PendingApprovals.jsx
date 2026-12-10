import ManageClients from "./ManageClients";

export default function PendingApprovals() {
  return (
    <ManageClients
      initialStatus="PENDING"
      pageTitle="Pending Client Approvals"
      pageSubtitle="Review newly registered organizations awaiting administrator verification."
    />
  );
}

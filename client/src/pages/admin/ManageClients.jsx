import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Edit3, Eye, Plus, RotateCcw, ShieldOff, Trash2, X } from "lucide-react";
import clientService from "../../services/clientService";
import { extractApiError } from "../../services/api";
import Loader from "../../components/common/Loader";
import Modal from "../../components/common/Modal";
import Pagination from "../../components/common/Pagination";
import SearchBar from "../../components/common/SearchBar";
import StatusBadge from "../../components/common/StatusBadge";

const EMPTY_CLIENT_FORM = {
  full_name: "",
  email: "",
  phone: "",
  company_name: "",
  requirements: "",
  account_status: "APPROVED",
  password: "",
};

export default function ManageClients({
  initialStatus = "",
  pageTitle = "Manage Clients",
  pageSubtitle = "Review client registrations, approve onboarding requests, and manage organization accounts.",
}) {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [form, setForm] = useState(EMPTY_CLIENT_FORM);

  const [rejectModalClient, setRejectModalClient] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const effectiveStatus = initialStatus || statusFilter;

  const loadClients = useCallback(async () => {
    try {
      const res = await clientService.listClients({ search, status: effectiveStatus, sort: sortBy, page, limit: 8 });
      setClients(res.items);
      setPagination(res.pagination);
      setError("");
    } catch (err) {
      setError(extractApiError(err, "Failed to load clients."));
    } finally {
      setLoading(false);
    }
  }, [search, effectiveStatus, sortBy, page]);

  useEffect(() => {
    let active = true;
    clientService
      .listClients({ search, status: effectiveStatus, sort: sortBy, page, limit: 8 })
      .then((res) => {
        if (!active) return;
        setClients(res.items);
        setPagination(res.pagination);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, "Failed to load clients."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, effectiveStatus, sortBy, page]);

  const openAddModal = () => {
    setEditingClient(null);
    setForm(EMPTY_CLIENT_FORM);
    setFormModalOpen(true);
  };

  const openEditModal = (client) => {
    setEditingClient(client);
    setForm({
      full_name: client.full_name,
      email: client.email,
      phone: client.phone || "",
      company_name: client.company_name,
      requirements: client.requirements || "",
      account_status: client.account_status,
      password: "",
    });
    setFormModalOpen(true);
  };

  const handleSaveClient = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    try {
      if (editingClient) {
        await clientService.updateClient(editingClient.client_id, {
          full_name: form.full_name,
          phone: form.phone,
          company_name: form.company_name,
          requirements: form.requirements,
          account_status: form.account_status,
        });
        setFeedback(`Updated ${form.full_name} in MySQL.`);
      } else {
        await clientService.createClient(form);
        setFeedback(`Created client ${form.full_name} in MySQL.`);
      }
      setFormModalOpen(false);
      await loadClients();
    } catch (err) {
      setError(extractApiError(err, "Unable to save client."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (client) => {
    setError("");
    try {
      await clientService.approveClient(client.client_id);
      setFeedback(`Approved ${client.full_name} (${client.company_name}).`);
      await loadClients();
    } catch (err) {
      setError(extractApiError(err, "Unable to approve client."));
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectModalClient || submitting) return;
    setError("");
    setSubmitting(true);
    try {
      await clientService.rejectClient(rejectModalClient.client_id, rejectReason);
      setFeedback(`Rejected ${rejectModalClient.full_name}.`);
      setRejectModalClient(null);
      setRejectReason("");
      await loadClients();
    } catch (err) {
      setError(extractApiError(err, "Unable to reject client."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleDeactivate = async (client) => {
    setError("");
    try {
      const updated = await clientService.deactivateClient(client.client_id);
      setFeedback(`${client.full_name} status changed to ${updated?.account_status || "updated"}.`);
      await loadClients();
    } catch (err) {
      setError(extractApiError(err, "Unable to update client status."));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || submitting) return;
    setError("");
    setSubmitting(true);
    try {
      await clientService.deleteClient(deleteTarget.client_id);
      setFeedback(`Deleted client ${deleteTarget.full_name} (${deleteTarget.company_name}).`);
      setDeleteTarget(null);
      await loadClients();
    } catch (err) {
      setError(extractApiError(err, "Unable to delete client."));
    } finally {
      setSubmitting(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setSortBy("newest");
    setPage(1);
  };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div className="page-header-row" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">{pageTitle}</h1>
          <p>{pageSubtitle}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <Plus size={17} />
          Add Client
        </button>
      </div>

      {feedback && <div className="alert alert-success">{feedback}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="glass-card" style={{ padding: 22 }}>
        <div className="filter-toolbar">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search by client name, company, or email..."
            ariaLabel="Search clients"
          />

          <div className="filter-group">
            {!initialStatus && (
              <select
                className="form-control"
                style={{ width: "auto" }}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by status"
              >
                <option value="">All Statuses</option>
                <option value="PENDING">Pending Approval</option>
                <option value="APPROVED">Approved</option>
                <option value="ACTIVE">Active</option>
                <option value="REJECTED">Rejected</option>
                <option value="SUSPENDED">Inactive / Suspended</option>
              </select>
            )}

            <select
              className="form-control"
              style={{ width: "auto" }}
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              aria-label="Sort clients"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name">Name (A-Z)</option>
              <option value="company">Company (A-Z)</option>
            </select>

            {(search || statusFilter || sortBy !== "newest") && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
                <RotateCcw size={14} />
                Clear
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <Loader message="Loading clients..." />
        ) : clients.length === 0 ? (
          <div style={{ textAlign: "center", padding: "36px 16px" }}>
            <p style={{ marginBottom: 12 }}>No clients match the current search or filter criteria.</p>
            <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Client ID</th>
                  <th>Full Name</th>
                  <th>Company</th>
                  <th>Contact</th>
                  <th>Registered</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => (
                  <tr key={client.client_id}>
                    <td style={{ fontFamily: "var(--font-mono)", color: "var(--cyan)" }}>
                      #CL-{client.client_id}
                    </td>
                    <td style={{ color: "var(--text-primary)", fontWeight: 600 }}>{client.full_name}</td>
                    <td>{client.company_name}</td>
                    <td>
                      <div>{client.email}</div>
                      <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{client.phone || "—"}</div>
                    </td>
                    <td>{String(client.registration_date).slice(0, 10)}</td>
                    <td><StatusBadge status={client.account_status} /></td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <Link to={`/admin/clients/${client.client_id}`} className="icon-btn" title="View profile" style={{ width: 32, height: 32 }}>
                          <Eye size={15} />
                        </Link>
                        <button type="button" className="icon-btn" title="Edit client" style={{ width: 32, height: 32 }} onClick={() => openEditModal(client)}>
                          <Edit3 size={15} />
                        </button>
                        {client.account_status === "PENDING" && (
                          <>
                            <button
                              type="button"
                              className="icon-btn"
                              title="Approve client"
                              style={{ width: 32, height: 32, color: "var(--success)", borderColor: "rgba(34,197,94,0.35)" }}
                              onClick={() => handleApprove(client)}
                            >
                              <Check size={15} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn"
                              title="Reject client"
                              style={{ width: 32, height: 32, color: "var(--danger)", borderColor: "rgba(239,68,68,0.35)" }}
                              onClick={() => setRejectModalClient(client)}
                            >
                              <X size={15} />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          className="icon-btn"
                          title={client.account_status === "SUSPENDED" ? "Reactivate" : "Suspend / Deactivate"}
                          style={{ width: 32, height: 32 }}
                          onClick={() => handleToggleDeactivate(client)}
                        >
                          <ShieldOff size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Delete client permanently"
                          style={{ width: 32, height: 32, color: "var(--danger)" }}
                          onClick={() => setDeleteTarget(client)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onPageChange={(next) => setPage(next)}
        />
      </div>

      {/* Add / Edit Client Modal */}
      <Modal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingClient ? "Edit Client Profile" : "Add New Client"}
      >
        <form onSubmit={handleSaveClient} style={{ display: "grid", gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input
              className="form-control"
              value={form.full_name}
              onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
              required
            />
          </div>
          {!editingClient && (
            <div className="cards-grid-2" style={{ gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Initial Password (Optional)</label>
                <input
                  type="password"
                  className="form-control"
                  minLength={8}
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  placeholder="Min. 8 chars"
                />
              </div>
            </div>
          )}
          <div className="cards-grid-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input
                className="form-control"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Company Name *</label>
              <input
                className="form-control"
                value={form.company_name}
                onChange={(e) => setForm((p) => ({ ...p, company_name: e.target.value }))}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Account Status</label>
            <select
              className="form-control"
              value={form.account_status}
              onChange={(e) => setForm((p) => ({ ...p, account_status: e.target.value }))}
            >
              <option value="APPROVED">APPROVED</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="PENDING">PENDING</option>
              <option value="SUSPENDED">SUSPENDED</option>
              <option value="REJECTED">REJECTED</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Requirements</label>
            <textarea
              className="form-control"
              style={{ minHeight: 80 }}
              value={form.requirements}
              onChange={(e) => setForm((p) => ({ ...p, requirements: e.target.value }))}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setFormModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Saving..." : editingClient ? "Save Changes" : "Create Client"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Reject Reason Modal */}
      <Modal
        isOpen={Boolean(rejectModalClient)}
        onClose={() => setRejectModalClient(null)}
        title="Reject Client Registration"
      >
        <form onSubmit={handleRejectSubmit} style={{ display: "grid", gap: 14 }}>
          <p style={{ fontSize: "0.9rem" }}>
            Rejecting <strong>{rejectModalClient?.full_name}</strong> ({rejectModalClient?.company_name}). Provide an
            optional reason for the notification log:
          </p>
          <textarea
            className="form-control"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Reason for rejection..."
          />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setRejectModalClient(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-danger" disabled={submitting}>
              {submitting ? "Rejecting..." : "Confirm Rejection"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Client Account"
      >
        <div style={{ display: "grid", gap: 16 }}>
          <p style={{ fontSize: "0.92rem" }}>
            Permanently delete <strong>{deleteTarget?.full_name}</strong> ({deleteTarget?.company_name}) and all
            associated projects and appointments?
          </p>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </button>
            <button type="button" className="btn btn-danger" onClick={handleConfirmDelete} disabled={submitting}>
              {submitting ? "Deleting..." : "Delete Client"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

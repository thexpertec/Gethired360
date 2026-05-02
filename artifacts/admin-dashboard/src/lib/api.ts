const API_BASE = "/api/admin";

function getToken(): string | null {
  const stored = localStorage.getItem("adminUser");
  if (!stored) return null;
  try { return JSON.parse(stored).token; } catch { return null; }
}

async function request(path: string, options: RequestInit = {}) {
  const token = getToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...headers, ...options.headers },
  });
  if (res.status === 401) {
    localStorage.removeItem("adminUser");
    window.location.href = import.meta.env.BASE_URL.replace(/\/$/, "") + "/login";
    throw new Error("Session expired");
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "Request failed");
  }
  return res.json();
}

export const api = {
  login: async (email: string, password: string) => {
    const res = await fetch(`${API_BASE}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(err.error || "Login failed");
    }
    return res.json();
  },
  forgotPassword: async (email: string) => {
    const res = await fetch(`${API_BASE}/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(err.error || "Request failed");
    }
    return res.json();
  },
  validateResetToken: async (token: string) => {
    const res = await fetch(`${API_BASE}/reset-password/validate?token=${encodeURIComponent(token)}`);
    if (!res.ok) return { valid: false, error: "Validation failed" };
    return res.json();
  },
  resetPassword: async (token: string, password: string) => {
    const res = await fetch(`${API_BASE}/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(err.error || "Reset failed");
    }
    return res.json();
  },
  getRecruiters: () => request("/recruiters"),
  getDashboardSummary: () => request("/dashboard/summary"),
  getJobs: (params: Record<string, string>) => request(`/jobs?${new URLSearchParams(params)}`),
  getJob: (id: number) => request(`/jobs/${id}`),
  createJob: (data: any) => request("/jobs", { method: "POST", body: JSON.stringify(data) }),
  updateJob: (id: number, data: any) => request(`/jobs/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  patchJobSection: (id: number, section: string, data: any) => request(`/jobs/${id}/section`, { method: "PATCH", body: JSON.stringify({ section, data }) }),
  deleteJob: (id: number) => request(`/jobs/${id}`, { method: "DELETE" }),
  duplicateJob: (id: number) => request(`/jobs/${id}/duplicate`, { method: "POST" }),
  updateJobStatus: (id: number, status: string) => request(`/jobs/${id}/status`, { method: "PUT", body: JSON.stringify({ status }) }),
  assignJob: (id: number, recruiterId: number) => request(`/jobs/${id}/assign`, { method: "PUT", body: JSON.stringify({ recruiterId }) }),
  getJobApplicants: (id: number) => request(`/jobs/${id}/applicants`),
  getJobInterviewSchedules: (jobId: number) => request(`/jobs/${jobId}/interview-schedules`),
  saveInterviewSchedule: (data: any) => request("/interview-schedules", { method: "POST", body: JSON.stringify(data) }),
  deleteInterviewSchedule: (id: number) => request(`/interview-schedules/${id}`, { method: "DELETE" }),
  getJobActivity: (id: number) => request(`/jobs/${id}/activity`),
  updateApplicationStatus: (id: number, status: string) => request(`/applications/${id}/status`, { method: "PUT", body: JSON.stringify({ status }) }),
  bulkAction: (jobIds: number[], action: string, recruiterId?: number) => request("/jobs/bulk-action", { method: "POST", body: JSON.stringify({ jobIds, action, recruiterId }) }),
  getJobsList: () => request("/jobs/list"),
  getCandidateFilterOptions: () => request("/candidates/filter-options"),
  getCandidates: (params: Record<string, string>) => request(`/candidates?${new URLSearchParams(params)}`),
  getCandidate: (id: number) => request(`/candidates/${id}`),
  getCandidateCv: (id: number) => request(`/candidates/${id}/cv`),
  deleteCandidate: (id: number) => request(`/candidates/${id}`, { method: "DELETE" }),
  updateCandidateStage: (id: number, stage: string, applicationId?: number) => request(`/candidates/${id}/stage`, { method: "PUT", body: JSON.stringify({ stage, applicationId }) }),
  updateCandidateProfileStatus: (id: number, profileStatus: string, blacklistReason?: string) => request(`/candidates/${id}/profile-status`, { method: "PUT", body: JSON.stringify({ profileStatus, blacklistReason }) }),
  updateCandidateBlacklistReason: (id: number, blacklistReason: string) => request(`/candidates/${id}/blacklist-reason`, { method: "PUT", body: JSON.stringify({ blacklistReason }) }),
  updateCandidateSkillBased: (id: number, skillBased: string | null) => request(`/candidates/${id}/skill-based`, { method: "PUT", body: JSON.stringify({ skillBased }) }),
  updateCandidateAdminNotes: (id: number, data: { adminNotes?: string; adminAreasOfStrength?: string; adminAreasOfImprovement?: string }) => request(`/candidates/${id}/admin-notes`, { method: "PUT", body: JSON.stringify(data) }),
  bulkCandidateAction: (candidateIds: number[], action: string, stage?: string) => request("/candidates/bulk-action", { method: "POST", body: JSON.stringify({ candidateIds, action, stage }) }),
  getCandidateEvalPrefill: (id: number) => request(`/candidates/${id}/eval-prefill`),
  getJobEvaluations: (jobId: number) => request(`/jobs/${jobId}/evaluations`),
  getInterviewsReport: (params: Record<string, string>) => request(`/reports/interviews?${new URLSearchParams(params)}`),
  getHiringReport: (params: Record<string, string>) => request(`/hiring-report?${new URLSearchParams(params)}`),
  getEvaluation: (id: number) => request(`/evaluations/${id}`),
  getCandidateJobEvaluations: (candidateId: number, jobId: number) => request(`/evaluations/candidate/${candidateId}/job/${jobId}`),
  createEvaluation: (data: any) => request("/evaluations", { method: "POST", body: JSON.stringify(data) }),
  updateEvaluation: (id: number, data: any) => request(`/evaluations/${id}`, { method: "PUT", body: JSON.stringify(data) }),

  getRequirements: (params: Record<string, string>) => request(`/requirements?${new URLSearchParams(params)}`),
  getRequirement: (id: number) => request(`/requirements/${id}`),
  createRequirement: (data: any) => request("/requirements", { method: "POST", body: JSON.stringify(data) }),
  updateRequirement: (id: number, data: any) => request(`/requirements/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteRequirement: (id: number) => request(`/requirements/${id}`, { method: "DELETE" }),
  convertRequirement: (id: number) => request(`/requirements/${id}/convert`, { method: "POST" }),

  getEmployers: (params: Record<string, string>) => request(`/employers?${new URLSearchParams(params)}`),
  getEmployersList: () => request("/employers/list"),
  getEmployer: (id: number) => request(`/employers/${id}`),
  createEmployer: (data: any) => request("/employers", { method: "POST", body: JSON.stringify(data) }),
  updateEmployer: (id: number, data: any) => request(`/employers/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteEmployer: (id: number) => request(`/employers/${id}`, { method: "DELETE" }),

  getSkillsAll: (params?: Record<string, string>) => request(`/skills/all${params ? "?" + new URLSearchParams(params) : ""}`),
  getSkillCategories: () => request("/skills/categories"),
  getSkillSubcategories: (categoryId?: number) => request(`/skills/subcategories${categoryId ? "?categoryId=" + categoryId : ""}`),
  getSkillsStats: () => request("/skills/stats"),
  createSkillCategory: (data: { name: string }) => request("/skills/categories", { method: "POST", body: JSON.stringify(data) }),
  updateSkillCategory: (id: number, data: { name: string }) => request(`/skills/categories/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteSkillCategory: (id: number) => request(`/skills/categories/${id}`, { method: "DELETE" }),
  createSkillSubcategory: (data: { name: string; categoryId: number }) => request("/skills/subcategories", { method: "POST", body: JSON.stringify(data) }),
  updateSkillSubcategory: (id: number, data: { name: string; categoryId?: number }) => request(`/skills/subcategories/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteSkillSubcategory: (id: number) => request(`/skills/subcategories/${id}`, { method: "DELETE" }),
  createSkill: (data: { name: string; categoryId: number; subcategoryId: number }) => request("/skills", { method: "POST", body: JSON.stringify(data) }),
  updateSkill: (id: number, data: { name: string; categoryId?: number; subcategoryId?: number }) => request(`/skills/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteSkill: (id: number) => request(`/skills/${id}`, { method: "DELETE" }),
  bulkImportSkills: (records: { category: string; subcategory: string; skill: string }[]) => request("/skills/bulk-import", { method: "POST", body: JSON.stringify({ records }) }),

  getRequirementComments: (requirementId: number) => request(`/requirements/${requirementId}/comments`),
  updateCommentStatus: (id: number, status: string) => request(`/comments/${id}`, { method: "PUT", body: JSON.stringify({ status }) }),
  deleteComment: (id: number) => request(`/comments/${id}`, { method: "DELETE" }),

  changeEmployerPassword: (id: number, password: string) => request(`/employers/${id}/password`, { method: "PUT", body: JSON.stringify({ password }) }),
  changeCandidatePassword: (id: number, password: string) => request(`/candidates/${id}/password`, { method: "PUT", body: JSON.stringify({ password }) }),

  getEmailConfig: () => request("/email/config"),
  saveEmailConfig: (data: Record<string, string>) => request("/email/config", { method: "PUT", body: JSON.stringify(data) }),
  getEmailTemplates: () => request("/email/templates"),
  getEmailTriggers: () => request("/email/triggers"),
  toggleEmailTrigger: (key: string, enabled: boolean) => request(`/email/triggers/${key}`, { method: "PUT", body: JSON.stringify({ enabled }) }),
  sendTestEmail: (to: string, templateId?: string) => request("/email/test", { method: "POST", body: JSON.stringify({ to, templateId }) }),
  previewEmailTemplate: (templateId: string) => request(`/email/preview/${templateId}`),

  getLeads: (params: Record<string, string>) => request(`/leads?${new URLSearchParams(params)}`),
  getLead: (id: number) => request(`/leads/${id}`),
  createLead: (data: any) => request("/leads", { method: "POST", body: JSON.stringify(data) }),
  updateLead: (id: number, data: any) => request(`/leads/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteLead: (id: number) => request(`/leads/${id}`, { method: "DELETE" }),
  getResponsiblePersons: () => request("/leads/responsible-persons"),
  createResponsiblePerson: (name: string) => request("/leads/responsible-persons", { method: "POST", body: JSON.stringify({ name }) }),
  deleteResponsiblePerson: (id: number) => request(`/leads/responsible-persons/${id}`, { method: "DELETE" }),
  getLeadCallLogs: (leadId: number) => request(`/leads/${leadId}/call-logs`),
  createLeadCallLog: (leadId: number, data: any) => request(`/leads/${leadId}/call-logs`, { method: "POST", body: JSON.stringify(data) }),
  updateLeadCallLog: (leadId: number, logId: number, data: any) => request(`/leads/${leadId}/call-logs/${logId}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteLeadCallLog: (leadId: number, logId: number) => request(`/leads/${leadId}/call-logs/${logId}`, { method: "DELETE" }),
  getLeadRequirements: (leadId: number) => request(`/leads/${leadId}/requirements`),
  createLeadRequirement: (leadId: number, data: any) => request(`/leads/${leadId}/requirements`, { method: "POST", body: JSON.stringify(data) }),
  updateLeadRequirement: (leadId: number, reqId: number, data: any) => request(`/leads/${leadId}/requirements/${reqId}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteLeadRequirement: (leadId: number, reqId: number) => request(`/leads/${leadId}/requirements/${reqId}`, { method: "DELETE" }),
  importLeads: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const token = getToken();
    const res = await fetch(`${API_BASE}/leads/import`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error(err.error || "Import failed"); }
    return res.json();
  },

  getUsers: () => request("/users"),
  createUser: (data: any) => request("/users", { method: "POST", body: JSON.stringify(data) }),
  updateUser: (id: number, data: any) => request(`/users/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteUser: (id: number) => request(`/users/${id}`, { method: "DELETE" }),
  resetUserPassword: (id: number, newPassword: string) => request(`/users/${id}/reset-password`, { method: "POST", body: JSON.stringify({ newPassword }) }),

  getRoles: () => request("/roles"),
  getRole: (id: number) => request(`/roles/${id}`),
  createRole: (data: any) => request("/roles", { method: "POST", body: JSON.stringify(data) }),
  updateRole: (id: number, data: any) => request(`/roles/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteRole: (id: number) => request(`/roles/${id}`, { method: "DELETE" }),

  getDocuments: () => request("/documents"),
  createDocument: (data: any) => request("/documents", { method: "POST", body: JSON.stringify(data) }),
  updateDocument: (id: number, data: any) => request(`/documents/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteDocument: (id: number) => request(`/documents/${id}`, { method: "DELETE" }),

  getTermsConditions: () => request("/terms-conditions"),
  createTermsCondition: (data: any) => request("/terms-conditions", { method: "POST", body: JSON.stringify(data) }),
  updateTermsCondition: (id: number, data: any) => request(`/terms-conditions/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteTermsCondition: (id: number) => request(`/terms-conditions/${id}`, { method: "DELETE" }),

  getCandidateCallLogs: (candidateId: number) => request(`/candidates/${candidateId}/call-logs`),
  createCandidateCallLog: (candidateId: number, data: any) => request(`/candidates/${candidateId}/call-logs`, { method: "POST", body: JSON.stringify(data) }),
  updateCandidateCallLog: (logId: number, data: any) => request(`/call-logs/${logId}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteCandidateCallLog: (logId: number) => request(`/call-logs/${logId}`, { method: "DELETE" }),

  getCmsSettings: () => request("/cms"),
  bulkUpdateCms: (settings: Record<string, any>) => request("/cms/bulk", { method: "POST", body: JSON.stringify({ settings }) }),
  getActivityLogs: (params: Record<string, string>) => request(`/activity-logs?${new URLSearchParams(params)}`),

  // ─── Inbox / Channels ────────────────────────────────────────────────────
  getInboxConversations: (params: { channel?: string; status?: string; search?: string } = {}) => {
    const q = new URLSearchParams();
    if (params.channel) q.set("channel", params.channel);
    if (params.status) q.set("status", params.status);
    if (params.search) q.set("search", params.search);
    return inboxRequest(`/conversations${q.toString() ? `?${q}` : ""}`);
  },
  getInboxConversation: (id: number) => inboxRequest(`/conversations/${id}`),
  sendInboxMessage: (id: number, text: string) =>
    inboxRequest(`/conversations/${id}/messages`, { method: "POST", body: JSON.stringify({ text }) }),
  setConversationStatus: (id: number, status: string) =>
    inboxRequest(`/conversations/${id}/status`, { method: "POST", body: JSON.stringify({ status }) }),
  assignConversation: (id: number, assignedTo: number | null) =>
    inboxRequest(`/conversations/${id}/assign`, { method: "POST", body: JSON.stringify({ assignedTo }) }),
  linkConversationLead: (id: number, leadId: number | null) =>
    inboxRequest(`/conversations/${id}/link-lead`, { method: "POST", body: JSON.stringify({ leadId }) }),
  deleteConversation: (id: number) => inboxRequest(`/conversations/${id}`, { method: "DELETE" }),

  getChannels: () => inboxRequest("/channels"),
  updateChannel: (channel: string, data: any) =>
    inboxRequest(`/channels/${channel}`, { method: "PUT", body: JSON.stringify(data) }),
};

// Same auth/error handling as `request` but hits /api/inbox instead of /api/admin.
async function inboxRequest(path: string, options: RequestInit = {}) {
  const token = getToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`/api/inbox${path}`, {
    ...options,
    headers: { ...headers, ...options.headers },
  });
  if (res.status === 401) {
    localStorage.removeItem("adminUser");
    window.location.href = import.meta.env.BASE_URL.replace(/\/$/, "") + "/login";
    throw new Error("Session expired");
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "Request failed");
  }
  return res.json();
}

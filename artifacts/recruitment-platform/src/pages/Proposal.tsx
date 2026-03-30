import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import {
  Building2, MapPin, Phone, Mail, Globe, Briefcase, FileText,
  CheckCircle, Clock, Shield, Users, Star, Send, MessageSquare,
  Package, CreditCard, AlertCircle, Loader2
} from "lucide-react";

const API = `${import.meta.env.BASE_URL}api/employers`;

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  submitted: { label: "Submitted", color: "bg-blue-100 text-blue-700" },
  in_review: { label: "In Review", color: "bg-amber-100 text-amber-700" },
  approved: { label: "Approved", color: "bg-green-100 text-green-700" },
  converted: { label: "Converted", color: "bg-emerald-100 text-emerald-800" },
  rejected: { label: "Rejected", color: "bg-red-100 text-red-700" },
  on_hold: { label: "On Hold", color: "bg-slate-100 text-slate-700" },
};

const PACKAGES = [
  {
    id: "starter",
    name: "Starter Hiring Plan",
    price: "PKR 10,000",
    tagline: "Quick access to qualified candidates",
    features: [
      "Job posting on our hiring platform",
      "Targeted ad campaigns to attract candidates",
      "Smart candidate sourcing based on your requirements",
      "Top 5 pre-screened CVs delivered to you",
    ],
  },
  {
    id: "professional",
    name: "Professional Hiring Plan",
    price: "Half Salary Commission",
    tagline: "Expert shortlisting & interviewing support",
    popular: true,
    features: [
      "Job posting on our platform",
      "Targeted ad campaigns to reach the right audience",
      "Advanced candidate sourcing & screening",
      "HR-led interviews by our expert recruitment team",
      "Final selection of the most suitable candidate",
    ],
  },
  {
    id: "premium",
    name: "Premium Hiring Plan",
    price: "Full Salary Commission",
    tagline: "Zero hassle, guaranteed results",
    features: [
      "Job posting + targeted ad campaigns",
      "Deep candidate sourcing, screening & shortlisting",
      "End-to-end HR-managed interviews & hiring",
      "Full documentation & verification handling",
      "2 FREE replacements within 30 days",
    ],
  },
];

const PAYMENT_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  unpaid: { label: "Unpaid", color: "bg-red-100 text-red-700" },
  partial: { label: "Partially Paid", color: "bg-amber-100 text-amber-700" },
  paid: { label: "Paid", color: "bg-green-100 text-green-700" },
};

interface Comment {
  id: number;
  name: string;
  comment: string;
  createdAt: string;
}

export default function Proposal() {
  const { id } = useParams<{ id: string }>();
  const [proposal, setProposal] = useState<any>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [commentName, setCommentName] = useState("");
  const [commentText, setCommentText] = useState("");
  const [posting, setPosting] = useState(false);
  const [commentSuccess, setCommentSuccess] = useState(false);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      fetch(`${API}/proposal/${id}`).then(r => r.json()),
      fetch(`${API}/proposal/${id}/comments`).then(r => r.json()),
    ]).then(([p, c]) => {
      if (p.error) { setError(p.error); setLoading(false); return; }
      setProposal(p);
      setComments(Array.isArray(c) ? c : []);
      setLoading(false);
    }).catch(() => { setError("Failed to load proposal"); setLoading(false); });
  }, [id]);

  const handlePostComment = async () => {
    if (!commentName.trim() || !commentText.trim()) return;
    setPosting(true);
    try {
      const res = await fetch(`${API}/proposal/${id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: commentName.trim(), comment: commentText.trim() }),
      });
      const data = await res.json();
      if (data.id) {
        setComments(prev => [data, ...prev]);
        setCommentName("");
        setCommentText("");
        setCommentSuccess(true);
        setTimeout(() => setCommentSuccess(false), 3000);
      }
    } catch {} finally { setPosting(false); }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !proposal) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-3">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto" />
          <h2 className="text-xl font-bold text-slate-800">Proposal Not Found</h2>
          <p className="text-slate-500">{error || "This proposal does not exist or has been removed."}</p>
        </div>
      </div>
    );
  }

  const status = STATUS_LABELS[proposal.status] || STATUS_LABELS.submitted;
  const paymentStatus = PAYMENT_STATUS_LABELS[proposal.paymentStatus] || PAYMENT_STATUS_LABELS.unpaid;
  const payments = (proposal.payments as any[]) || [];
  const skills = (proposal.requiredSkills as string[]) || [];
  const selectedPkg = PACKAGES.find(p => p.id === proposal.selectedPackage);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-200 print:border-none">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="GetHired360" className="h-10 sm:h-12" />
            </div>
            <div className="flex-1 text-sm text-slate-500 sm:text-right space-y-0.5">
              <p className="font-medium text-slate-700">GetHired360</p>
              <p>Islamabad, Pakistan | Hull, UK</p>
              <p>0325 5088848 | 0326 5088848</p>
              <p>info@gethired360.com</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap mb-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{proposal.jobTitle}</h1>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${status.color}`}>{status.label}</span>
              </div>
              <div className="flex items-center gap-4 text-sm text-slate-500 flex-wrap">
                <span className="flex items-center gap-1.5"><Building2 className="w-4 h-4" /> {proposal.companyName}</span>
                {proposal.location && <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {proposal.location}</span>}
                {proposal.jobType && <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4" /> {proposal.jobType}</span>}
              </div>
            </div>
            <div className="text-xs text-slate-400">
              Ref: GH360-REQ-{String(proposal.id).padStart(4, "0")}
            </div>
          </div>
        </div>

        {(proposal.contactPerson || proposal.contactEmail || proposal.employer) && (
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" /> Employer Information
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-slate-400 text-xs uppercase tracking-wide block mb-1">Company</span>
                <span className="font-medium text-slate-700">{proposal.companyName}</span>
              </div>
              {proposal.contactPerson && (
                <div>
                  <span className="text-slate-400 text-xs uppercase tracking-wide block mb-1">Contact Person</span>
                  <span className="font-medium text-slate-700">{proposal.contactPerson}</span>
                </div>
              )}
              {proposal.location && (
                <div>
                  <span className="text-slate-400 text-xs uppercase tracking-wide block mb-1">Location</span>
                  <span className="font-medium text-slate-700 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {proposal.location}</span>
                </div>
              )}
              {proposal.contactEmail && (
                <div>
                  <span className="text-slate-400 text-xs uppercase tracking-wide block mb-1">Email</span>
                  <span className="font-medium text-slate-700 flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {proposal.contactEmail}</span>
                </div>
              )}
              {proposal.contactPhone && (
                <div>
                  <span className="text-slate-400 text-xs uppercase tracking-wide block mb-1">Phone</span>
                  <span className="font-medium text-slate-700 flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {proposal.contactPhone}</span>
                </div>
              )}
              {proposal.employer?.website && (
                <div>
                  <span className="text-slate-400 text-xs uppercase tracking-wide block mb-1">Website</span>
                  <a href={proposal.employer.website} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5" /> {proposal.employer.website}
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" /> Job Details
          </h2>
          <div className="space-y-5">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
              <div className="bg-slate-50 rounded-lg p-3">
                <span className="text-slate-400 text-xs uppercase tracking-wide block mb-1">Positions</span>
                <span className="font-semibold text-slate-700">{proposal.numberOfPositions || 1}</span>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <span className="text-slate-400 text-xs uppercase tracking-wide block mb-1">Job Type</span>
                <span className="font-semibold text-slate-700">{proposal.jobType}</span>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <span className="text-slate-400 text-xs uppercase tracking-wide block mb-1">Work Mode</span>
                <span className="font-semibold text-slate-700">{proposal.workMode}</span>
              </div>
              {(proposal.experienceMin || proposal.experienceMax) && (
                <div className="bg-slate-50 rounded-lg p-3">
                  <span className="text-slate-400 text-xs uppercase tracking-wide block mb-1">Experience</span>
                  <span className="font-semibold text-slate-700">
                    {proposal.experienceMin || 0} - {proposal.experienceMax || "5+"} years
                  </span>
                </div>
              )}
            </div>

            {proposal.jobDescription && (
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-2">Job Description</h3>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{proposal.jobDescription}</p>
              </div>
            )}

            {proposal.responsibilities && (
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-2">Key Responsibilities</h3>
                <div className="space-y-1.5">
                  {proposal.responsibilities.split("\n").filter((l: string) => l.trim()).map((line: string, i: number) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-slate-600">
                      <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>{line.replace(/^[-•*]\s*/, "")}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {skills.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-2">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {skills.map((s, i) => (
                    <span key={i} className="px-3 py-1.5 bg-primary/10 text-primary text-xs font-medium rounded-full">{s}</span>
                  ))}
                </div>
              </div>
            )}

            {proposal.requiredEducation && (
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-2">Education Requirement</h3>
                <p className="text-sm text-slate-600">{proposal.requiredEducation}{proposal.requiredDegree ? ` — ${proposal.requiredDegree}` : ""}</p>
              </div>
            )}

            {proposal.additionalRequirements && (
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-2">Additional Requirements</h3>
                <p className="text-sm text-slate-600 whitespace-pre-line">{proposal.additionalRequirements}</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary" /> Compensation & Benefits
          </h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-3">Compensation</h3>
              <div className="bg-slate-50 rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Salary Range</span>
                  <span className="font-semibold text-slate-700">
                    {proposal.salaryNegotiable
                      ? "Negotiable"
                      : proposal.salaryMin || proposal.salaryMax
                        ? `PKR ${(proposal.salaryMin || 0).toLocaleString()} — ${(proposal.salaryMax || 0).toLocaleString()}`
                        : "Not specified"}
                  </span>
                </div>
                {proposal.joiningDate && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Expected Joining</span>
                    <span className="font-medium text-slate-700">{proposal.joiningDate}</span>
                  </div>
                )}
              </div>
            </div>
            {proposal.benefits && (
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-3">Benefits</h3>
                <div className="space-y-1.5">
                  {proposal.benefits.split("\n").filter((l: string) => l.trim()).map((line: string, i: number) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-slate-600">
                      <Star className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                      <span>{line.replace(/^[-•*]\s*/, "")}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" /> Selection of Package
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {PACKAGES.map(pkg => {
              const isSelected = proposal.selectedPackage === pkg.id;
              return (
                <div
                  key={pkg.id}
                  className={`relative rounded-xl border-2 p-5 transition-all ${
                    isSelected
                      ? "border-primary bg-primary/5 shadow-md"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  {pkg.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="px-3 py-1 bg-primary text-white text-[10px] font-bold uppercase tracking-wider rounded-full">Most Popular</span>
                    </div>
                  )}
                  {isSelected && (
                    <div className="absolute top-3 right-3">
                      <CheckCircle className="w-5 h-5 text-primary" />
                    </div>
                  )}
                  <h3 className="font-bold text-slate-800 text-sm mb-1">{pkg.name}</h3>
                  <p className="text-lg font-bold text-primary mb-1">{pkg.price}</p>
                  <p className="text-xs text-slate-500 mb-3">{pkg.tagline}</p>
                  <ul className="space-y-1.5">
                    {pkg.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                        <CheckCircle className="w-3 h-3 text-primary mt-0.5 flex-shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          {!proposal.selectedPackage && (
            <p className="text-xs text-slate-400 mt-3 text-center">No package has been selected yet.</p>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary" /> Payment Information
          </h2>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm text-slate-500">Payment Status:</span>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${paymentStatus.color}`}>{paymentStatus.label}</span>
          </div>
          {proposal.proposedCharges && (
            <div className="bg-slate-50 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Proposed Charges</span>
                <span className="font-bold text-slate-800">PKR {Number(proposal.proposedCharges).toLocaleString()}</span>
              </div>
              {proposal.chargesType && (
                <div className="flex items-center justify-between text-sm mt-1">
                  <span className="text-slate-500">Charges Type</span>
                  <span className="font-medium text-slate-700 capitalize">{proposal.chargesType.replace(/_/g, " ")}</span>
                </div>
              )}
              {proposal.chargesNotes && (
                <p className="text-xs text-slate-500 mt-2 border-t border-slate-200 pt-2">{proposal.chargesNotes}</p>
              )}
            </div>
          )}
          {payments.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Date</th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Amount</th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Method</th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {payments.map((p: any, i: number) => (
                    <tr key={i} className="hover:bg-slate-50/50">
                      <td className="px-4 py-2.5 text-slate-700">{p.date || "—"}</td>
                      <td className="px-4 py-2.5 font-medium text-slate-800">PKR {Number(p.amount || 0).toLocaleString()}</td>
                      <td className="px-4 py-2.5 text-slate-600 capitalize">{p.method || "—"}</td>
                      <td className="px-4 py-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          p.status === "completed" ? "bg-green-100 text-green-700"
                            : p.status === "pending" ? "bg-amber-100 text-amber-700"
                            : "bg-slate-100 text-slate-600"
                        }`}>{p.status || "pending"}</span>
                      </td>
                      <td className="px-4 py-2.5 text-slate-500 text-xs">{p.notes || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-400 text-center py-4">No payment records available.</p>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary" /> Comments
          </h2>

          <div className="bg-slate-50 rounded-lg p-4 mb-6">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Leave a Comment</h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Your name"
                value={commentName}
                onChange={e => setCommentName(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white"
              />
              <textarea
                placeholder="Write your comment..."
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                rows={3}
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white resize-none"
              />
              <div className="flex items-center gap-3">
                <button
                  onClick={handlePostComment}
                  disabled={posting || !commentName.trim() || !commentText.trim()}
                  className="px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <Send className="w-4 h-4" /> {posting ? "Posting..." : "Post Comment"}
                </button>
                {commentSuccess && (
                  <span className="text-sm text-green-600 flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" /> Comment posted!
                  </span>
                )}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Recent Comments {comments.length > 0 && `(${comments.length})`}</h3>
            {comments.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-6">No comments yet. Be the first to comment!</p>
            ) : (
              <div className="space-y-3">
                {comments.map(c => (
                  <div key={c.id} className="border border-slate-100 rounded-lg p-4 hover:bg-slate-50/50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-sm text-slate-800">{c.name}</span>
                      <span className="text-xs text-slate-400">
                        {new Date(c.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{c.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <footer className="bg-slate-900 text-white py-10 mt-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="GetHired360" className="h-8 brightness-0 invert" />
              <span className="text-sm text-slate-400">Pakistan's intelligent recruitment platform</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link>
              <Link href="/contact" className="hover:text-primary transition-colors">Contact Us</Link>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-6 pt-6 text-center text-xs text-slate-500">
            &copy; {new Date().getFullYear()} GetHired360. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

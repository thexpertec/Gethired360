import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { SEO } from "@/components/SEO";

const SECTIONS = [
  {
    title: "1. Acceptance of Terms",
    content: `By accessing or using GetHired360 ("the Platform"), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the Platform.

These terms apply to all users, including candidates, employers, recruiters, and visitors.`,
  },
  {
    title: "2. Description of Service",
    content: `GetHired360 is an intelligent recruitment platform that provides:

• Candidate profile creation and management
• Job listing and search functionality
• AI-powered job matching and candidate screening
• Professional CV generation
• Application tracking and pipeline management
• Communication tools between candidates and employers

The Platform connects job seekers with employers across Pakistan and internationally.`,
  },
  {
    title: "3. User Accounts",
    content: `**Registration:** You must provide accurate, complete information when creating an account. You are responsible for maintaining the confidentiality of your login credentials.

**Account Security:** You are responsible for all activities that occur under your account. Notify us immediately if you suspect unauthorized access.

**One Account Per Person:** Each individual may maintain only one candidate account. Duplicate accounts may be removed.

**Age Requirement:** You must be at least 16 years old to create an account on GetHired360.`,
  },
  {
    title: "4. Candidate Responsibilities",
    content: `As a candidate, you agree to:

• Provide truthful and accurate information in your profile
• Keep your profile information up to date
• Not misrepresent your qualifications, skills, or experience
• Not submit fraudulent applications
• Respect the confidentiality of any proprietary information shared during the recruitment process
• Not use the Platform for any unlawful purpose`,
  },
  {
    title: "5. Employer Responsibilities",
    content: `As an employer or recruiter, you agree to:

• Post only genuine, legitimate job opportunities
• Provide accurate job descriptions and requirements
• Not discriminate against candidates based on protected characteristics
• Handle candidate data responsibly and in compliance with applicable laws
• Not use candidate information for purposes other than recruitment
• Respond to applications in a timely and professional manner`,
  },
  {
    title: "6. Intellectual Property",
    content: `All content on GetHired360, including but not limited to the design, text, graphics, logos, icons, software, and AI algorithms, is the property of GetHired360 and is protected by intellectual property laws.

You may not copy, modify, distribute, or create derivative works from any Platform content without our express written permission.

**User Content:** You retain ownership of the content you submit (profile information, documents, etc.) but grant GetHired360 a license to use, display, and process this content for the purpose of providing our services.`,
  },
  {
    title: "7. AI-Powered Features",
    content: `GetHired360 uses artificial intelligence for:

• Job matching and recommendations
• Candidate screening and scoring
• CV analysis and insights
• Chat assistance

AI-generated results are provided as recommendations and should not be considered as the sole basis for hiring decisions. Employers are responsible for their own hiring decisions.

AI screening scores are based on objective criteria matching and may not capture all aspects of a candidate's suitability.`,
  },
  {
    title: "8. Prohibited Conduct",
    content: `You may not:

• Use automated tools (bots, scrapers) to access the Platform without permission
• Attempt to gain unauthorized access to any part of the Platform
• Harass, abuse, or harm other users
• Post misleading, false, or deceptive content
• Use the Platform to distribute spam or unsolicited communications
• Interfere with or disrupt the Platform's functionality
• Violate any applicable laws or regulations`,
  },
  {
    title: "9. Limitation of Liability",
    content: `GetHired360 is provided "as is" without warranties of any kind. We do not guarantee:

• That you will find employment or suitable candidates
• The accuracy of AI-powered matching or screening results
• Uninterrupted or error-free service
• The conduct or reliability of other users

To the maximum extent permitted by law, GetHired360 shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the Platform.`,
  },
  {
    title: "10. Termination",
    content: `**By You:** You may deactivate or delete your account at any time by contacting our support team.

**By Us:** We reserve the right to suspend or terminate accounts that violate these Terms, engage in fraudulent activity, or for any reason at our discretion with reasonable notice.

Upon termination, your right to use the Platform ceases immediately. Data deletion will follow our Privacy Policy guidelines.`,
  },
  {
    title: "11. Modifications to Terms",
    content: `We may update these Terms of Service from time to time. Material changes will be communicated via email or platform notification at least 14 days before they take effect.

Continued use of the Platform after changes take effect constitutes acceptance of the modified terms.`,
  },
  {
    title: "12. Governing Law",
    content: `These Terms are governed by the laws of Pakistan. Any disputes arising from these Terms shall be resolved through the courts of Islamabad, Pakistan.`,
  },
  {
    title: "13. Contact Information",
    content: `For questions about these Terms of Service:

**Email:** info@gethired360.com
**Phone:** 0325 5088848 / 0326 5088848
**Address:** Islamabad, Pakistan | Hull, UK`,
  },
];

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <SEO
        title="Terms of Service"
        path="/terms"
        description="The terms governing use of GetHired360, including user obligations, content rules and platform responsibilities."
      />
      <div className="bg-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-4 py-12 sm:py-16">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">Terms of Service</h1>
          <p className="text-slate-400">Last updated: March 2026</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10">
          <p className="text-slate-600 leading-relaxed mb-8">
            Welcome to GetHired360. Please read these Terms of Service carefully before using our platform. By using GetHired360, you agree to comply with and be bound by the following terms and conditions.
          </p>

          <div className="space-y-8">
            {SECTIONS.map((section) => (
              <div key={section.title}>
                <h2 className="text-lg font-bold text-slate-900 mb-3">{section.title}</h2>
                <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {section.content.split(/\*\*(.*?)\*\*/g).map((part, i) =>
                    i % 2 === 1 ? <strong key={i} className="text-slate-800">{part}</strong> : part
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

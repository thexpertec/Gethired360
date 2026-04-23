import { Link } from "wouter";
import { ArrowLeft, Search, MessageCircle, Mail, Phone, FileText, Briefcase, UserCircle, Shield, CreditCard, HelpCircle, ExternalLink } from "lucide-react";
import { SEO } from "@/components/SEO";

const CATEGORIES = [
  {
    icon: UserCircle,
    title: "Getting Started",
    items: [
      { q: "How do I create a candidate profile?", a: "Click 'Create Profile' on the homepage or navigate to the registration page. Fill in your details including education, skills, and experience to build a complete profile." },
      { q: "How do I log into my account?", a: "Click 'Sign In' at the top of the page and enter your registered email and password." },
      { q: "How do I complete my profile?", a: "After logging in, go to your Dashboard. You'll see a progress bar showing your profile completion. Click on each section to fill in your details." },
    ],
  },
  {
    icon: Briefcase,
    title: "Jobs & Applications",
    items: [
      { q: "How do I search for jobs?", a: "Browse available positions on the homepage under 'Featured Jobs' or use the search and filter options to find roles matching your skills and preferences." },
      { q: "How do I apply for a job?", a: "Click on any job listing to view details, then click 'Apply Now'. Your profile information will be used for the application." },
      { q: "Can I track my applications?", a: "Yes! Go to your Dashboard and click 'My Applications' in the sidebar to see all your submitted applications and their current status." },
      { q: "How does AI job matching work?", a: "Our AI analyzes your skills, experience, and preferences to match you with the most suitable job openings and provides a compatibility score." },
    ],
  },
  {
    icon: FileText,
    title: "Profile & CV",
    items: [
      { q: "How do I build my CV?", a: "Your profile automatically generates a professional CV. Go to your Dashboard and click 'Download CV' or 'View CV' to access it." },
      { q: "Can I edit my profile sections?", a: "Yes, each section on your Dashboard (Education, Experience, Skills, etc.) has an edit button. Click it to update your information." },
      { q: "How do I add skills to my profile?", a: "Go to the Skills section on your Dashboard. Search for skills by category, select them, and set your proficiency level." },
    ],
  },
  {
    icon: Shield,
    title: "Privacy & Security",
    items: [
      { q: "Who can see my profile?", a: "You control your profile visibility in the Privacy section of your Dashboard. Options include Public, Limited, and Private." },
      { q: "How is my data protected?", a: "We use industry-standard encryption and security measures to protect your personal information. Read our Privacy Policy for full details." },
      { q: "Can I delete my account?", a: "Please contact our support team at info@gethired360.com to request account deletion." },
    ],
  },
  {
    icon: CreditCard,
    title: "For Employers",
    items: [
      { q: "How do I post a job?", a: "Register as an employer and use the job posting form to create and publish job listings. Our team will guide you through the process." },
      { q: "How does candidate screening work?", a: "Our AI-powered screening system evaluates candidates based on your job requirements, providing match scores and ranked recommendations." },
      { q: "How do I contact candidates?", a: "Once candidates apply, you can view their profiles and contact them through the platform's built-in communication tools." },
    ],
  },
];

export default function HelpCenter() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <SEO
        title="Help Center"
        path="/help"
        description="Answers to common questions about job applications, employer accounts, candidate profiles, billing and more on GetHired360."
      />
      <div className="bg-slate-900 text-white">
        <div className="max-w-5xl mx-auto px-4 py-12 sm:py-16">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">Help Center</h1>
          <p className="text-slate-400 text-lg max-w-2xl">Find answers to common questions about using GetHired360. Can't find what you need? Contact our support team.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="grid gap-10">
          {CATEGORIES.map((cat) => (
            <div key={cat.title}>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <cat.icon className="w-5 h-5 text-primary" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">{cat.title}</h2>
              </div>
              <div className="space-y-3">
                {cat.items.map((item) => (
                  <details key={item.q} className="group bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <summary className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 transition-colors">
                      <span className="font-medium text-slate-800 pr-4">{item.q}</span>
                      <HelpCircle className="w-4 h-4 text-slate-400 shrink-0 group-open:text-primary transition-colors" />
                    </summary>
                    <div className="px-4 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">{item.a}</div>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 bg-primary/5 border border-primary/20 rounded-2xl p-8 text-center">
          <h3 className="text-xl font-bold text-slate-900 mb-2">Still Need Help?</h3>
          <p className="text-slate-600 mb-6">Our support team is here to assist you.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="mailto:info@gethired360.com" className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-colors">
              <Mail className="w-4 h-4" /> Email Support
            </a>
            <a href="tel:03255088848" className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors">
              <Phone className="w-4 h-4" /> 0325 5088848
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

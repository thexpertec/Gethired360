import { useState } from "react";
import { Link } from "wouter";
import { useCMS } from "@/hooks/useCMS";
import { useSEO } from "@/hooks/useSEO";
import { SEO } from "@/components/SEO";
import { ArrowLeft, Mail, Phone, MapPin, Clock, Send, CheckCircle2 } from "lucide-react";

export default function ContactUs() {
  const seo = useSEO("contact");
  const { cms } = useCMS();
  const g = cms.general || {};
  const phone1 = g.phone1 || "0325 5088848";
  const phone2 = g.phone2 || "0326 5088848";
  const email = g.email || "info@gethired360.com";
  const address1 = g.address1 || "Islamabad, Pakistan";
  const address2 = g.address2 || "Hull, UK";
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const s = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <SEO
        title={seo.title}
        path="/contact"
        description={seo.description}
        keywords={seo.keywords}
        image={seo.ogImage}
        googleVerification={seo.googleVerification}
        bingVerification={seo.bingVerification}
        twitterHandle={seo.twitterHandle}
      />
      <div className="bg-slate-900 text-white">
        <div className="max-w-5xl mx-auto px-4 py-12 sm:py-16">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">Contact Us</h1>
          <p className="text-slate-400 text-lg max-w-2xl">Have a question or need assistance? We'd love to hear from you. Reach out through any of the channels below.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-5 gap-10">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <h3 className="font-bold text-slate-900 text-lg">Get In Touch</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">Phone</p>
                    <p className="text-sm text-slate-500">{phone1}</p>
                    <p className="text-sm text-slate-500">{phone2}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">Email</p>
                    <a href={`mailto:${email}`} className="text-sm text-primary hover:underline">{email}</a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">Offices</p>
                    <p className="text-sm text-slate-500">{address1}</p>
                    <p className="text-sm text-slate-500">{address2}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">Business Hours</p>
                    <p className="text-sm text-slate-500">Mon – Fri: 9:00 AM – 6:00 PM (PKT)</p>
                    <p className="text-sm text-slate-500">Sat: 10:00 AM – 2:00 PM</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-3">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
              {submitted ? (
                <div className="text-center py-12">
                  <CheckCircle2 className="w-16 h-16 text-primary mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Message Sent!</h3>
                  <p className="text-slate-600 mb-6">Thank you for reaching out. We'll get back to you within 24 hours.</p>
                  <button onClick={() => { setSubmitted(false); setForm({ name: "", email: "", subject: "", message: "" }); }} className="px-6 py-2.5 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-colors">
                    Send Another Message
                  </button>
                </div>
              ) : (
                <>
                  <h3 className="font-bold text-slate-900 text-lg mb-6">Send a Message</h3>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name <span className="text-red-500">*</span></label>
                        <input type="text" required value={form.name} onChange={e => s("name", e.target.value)} placeholder="Your full name" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Email <span className="text-red-500">*</span></label>
                        <input type="email" required value={form.email} onChange={e => s("email", e.target.value)} placeholder="you@example.com" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">Subject <span className="text-red-500">*</span></label>
                      <input type="text" required value={form.subject} onChange={e => s("subject", e.target.value)} placeholder="How can we help?" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">Message <span className="text-red-500">*</span></label>
                      <textarea required rows={5} value={form.message} onChange={e => s("message", e.target.value)} placeholder="Tell us more about your inquiry..." className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none resize-none" />
                    </div>
                    <button type="submit" className="w-full sm:w-auto px-8 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2">
                      <Send className="w-4 h-4" /> Send Message
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

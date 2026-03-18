import { Link } from 'react-router-dom';
import { CheckCircle, Zap, Shield, BarChart3, ArrowRight, Wrench, Building2, Users } from 'lucide-react';

const FEATURES = [
  { icon: Zap, title: 'Instant Reporting', desc: 'Tenants submit tickets in seconds with photo uploads and category tags.' },
  { icon: Users, title: 'Role-Based Access', desc: 'Tenants, managers, and contractors each get a tailored dashboard.' },
  { icon: BarChart3, title: 'Live Analytics', desc: 'Track resolution rates, pending issues, and property performance.' },
  { icon: Shield, title: 'Secure by Default', desc: 'JWT auth, bcrypt hashing, and role-based route protection built in.' },
];

const ROLES = [
  { role: 'Tenant', color: 'bg-blue-50 border-blue-100', dot: 'bg-blue-500', items: ['Submit maintenance requests', 'Upload issue photos', 'Track ticket progress', 'Comment on tickets'] },
  { role: 'Manager', color: 'bg-primary-50 border-primary-100', dot: 'bg-primary-500', items: ['View all properties & tickets', 'Assign contractors', 'Set priority levels', 'Full analytics dashboard'] },
  { role: 'Contractor', color: 'bg-emerald-50 border-emerald-100', dot: 'bg-emerald-500', items: ['See assigned work orders', 'Update ticket status', 'Upload completion photos', 'Add resolution notes'] },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-slate-100 px-6 py-4 flex items-center justify-between max-w-6xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M3 9.5L12 3L21 9.5V20C21 20.5523 20.5523 21 20 21H15V15H9V21H4C3.44772 21 3 20.5523 3 20V9.5Z" fill="white"/>
            </svg>
          </div>
          <span className="text-lg font-bold text-slate-900">PropFix</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
            Sign in
          </Link>
          <Link to="/signup" className="btn-primary text-sm py-2">
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary-50 rounded-full border border-primary-100 text-primary-700 text-xs font-semibold mb-6">
          <span className="w-1.5 h-1.5 bg-primary-500 rounded-full" />
          Property Maintenance · Made Modern
        </div>
        <h1 className="text-5xl sm:text-6xl font-bold text-slate-900 leading-tight mb-5 tracking-tight">
          Maintenance tickets,<br />
          <span className="text-primary-600">resolved faster.</span>
        </h1>
        <p className="text-lg text-slate-500 max-w-xl mx-auto mb-10 leading-relaxed">
          PropFix connects tenants, property managers, and contractors on one streamlined platform. From report to resolution — all in one place.
        </p>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link to="/signup" className="btn-primary px-6 py-3 text-base">
            Start for free
            <ArrowRight size={16} />
          </Link>
          <Link to="/login" className="btn-secondary px-6 py-3 text-base">
            Sign in
          </Link>
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-3 gap-6 max-w-lg mx-auto">
          {[['3 Roles', 'Tenant · Manager · Contractor'], ['Full API', 'RESTful + JWT secured'], ['Real-time', 'React Query sync']].map(([val, label]) => (
            <div key={val} className="text-center">
              <p className="text-xl font-bold text-slate-900">{val}</p>
              <p className="text-xs text-slate-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-slate-50 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-3">Everything you need</h2>
            <p className="text-slate-500">A complete solution for modern property management teams.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card p-5">
                <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center mb-4">
                  <Icon size={20} className="text-primary-600" />
                </div>
                <h3 className="font-semibold text-slate-800 mb-2">{title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles */}
      <section className="py-20 max-w-6xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-900 mb-3">Built for every role</h2>
          <p className="text-slate-500">Each user type gets a purpose-built experience.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {ROLES.map(({ role, color, dot, items }) => (
            <div key={role} className={`rounded-2xl border p-6 ${color}`}>
              <div className="flex items-center gap-2 mb-4">
                <span className={`w-2.5 h-2.5 rounded-full ${dot}`} />
                <h3 className="font-bold text-slate-800">{role}</h3>
              </div>
              <ul className="space-y-2.5">
                {items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-slate-600">
                    <CheckCircle size={14} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary-950 py-20 text-center px-6">
        <Wrench size={28} className="text-primary-400 mx-auto mb-4" />
        <h2 className="text-3xl font-bold text-white mb-3">Ready to fix things faster?</h2>
        <p className="text-primary-300 mb-8 max-w-md mx-auto">Get your property management team up and running in minutes.</p>
        <Link to="/signup" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary-700 font-semibold rounded-xl hover:bg-primary-50 transition-colors">
          Create your account <ArrowRight size={16} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 py-6 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} PropFix. Built with React, Node.js & MongoDB.
      </footer>
    </div>
  );
}

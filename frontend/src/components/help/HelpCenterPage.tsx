import { useState } from 'react';
import {
  Search,
  Book,
  MessageSquare,
  Mail,
  Phone,
  FileText,
  Video,
  ChevronRight,
  ExternalLink,
  HelpCircle,
  Zap,
  Shield,
  CreditCard,
  Users,
  Settings,
  Bell,
  Workflow,
  BarChart3,
  FolderKanban,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { cn } from '@/utils/cn';

const categories = [
  { id: 'getting-started', name: 'Getting Started', icon: Zap, color: 'from-violet-500 to-purple-400' },
  { id: 'projects', name: 'Projects', icon: FolderKanban, color: 'from-blue-500 to-cyan-400' },
  { id: 'billing', name: 'Billing', icon: CreditCard, color: 'from-emerald-500 to-green-400' },
  { id: 'team', name: 'Team Management', icon: Users, color: 'from-amber-500 to-orange-400' },
  { id: 'security', name: 'Security', icon: Shield, color: 'from-red-500 to-pink-400' },
  { id: 'integrations', name: 'Integrations', icon: Settings, color: 'from-indigo-500 to-blue-400' },
  { id: 'workflows', name: 'Workflows', icon: Workflow, color: 'from-cyan-500 to-teal-400' },
  { id: 'analytics', name: 'Analytics', icon: BarChart3, color: 'from-purple-500 to-pink-400' },
];

const popularArticles = [
  { title: 'Quick Start Guide', category: 'Getting Started', views: 12500, readTime: '5 min' },
  { title: 'How to Create Your First Project', category: 'Projects', views: 8900, readTime: '3 min' },
  { title: 'Understanding Your Billing Dashboard', category: 'Billing', views: 6700, readTime: '4 min' },
  { title: 'Setting Up Team Permissions', category: 'Team Management', views: 5400, readTime: '6 min' },
  { title: 'Configuring Two-Factor Authentication', category: 'Security', views: 4800, readTime: '3 min' },
  { title: 'Connecting GitHub to Your Account', category: 'Integrations', views: 4200, readTime: '4 min' },
];

const faqs = [
  { question: 'How do I reset my password?', answer: 'Go to Settings > Security > Change Password. You can also use the "Forgot Password" link on the login page.' },
  { question: 'Can I change my subscription plan?', answer: 'Yes! Go to Billing > Plans to upgrade or downgrade your plan. Changes take effect immediately.' },
  { question: 'How do I invite team members?', answer: 'Go to Team > Invite Member and enter their email address. They\'ll receive an invitation to join your workspace.' },
  { question: 'What payment methods do you accept?', answer: 'We accept all major credit cards (Visa, Mastercard, American Express) and PayPal for annual plans.' },
  { question: 'How do I cancel my subscription?', answer: 'Go to Billing > Subscription > Manage > Cancel. Your access continues until the end of your billing period.' },
  { question: 'Is there a free trial available?', answer: 'Yes! All paid plans come with a 14-day free trial. No credit card required to start.' },
];

export default function HelpCenterPage() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const filteredFaqs = faqs.filter(
    (faq) =>
      faq.question.toLowerCase().includes(search.toLowerCase()) ||
      faq.answer.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <div className="w-16 h-16 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-violet-500/25">
          <HelpCircle className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Help Center</h1>
        <p className="text-gray-500">Find answers, learn best practices, and get support</p>
      </div>

      {/* Search */}
      <div className="max-w-2xl mx-auto">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search for help articles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl text-lg focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent shadow-sm"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setActiveCategory(activeCategory === category.id ? null : category.id)}
            className={cn(
              "p-4 rounded-2xl border-2 text-left transition-all hover:shadow-lg",
              activeCategory === category.id
                ? "border-violet-500 bg-violet-50"
                : "border-gray-100 hover:border-violet-200"
            )}
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${category.color} flex items-center justify-center mb-3`}>
              <category.icon className="h-5 w-5 text-white" />
            </div>
            <p className="font-medium text-gray-900">{category.name}</p>
          </button>
        ))}
      </div>

      {/* Popular Articles */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-violet-600" />
            Popular Articles
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {popularArticles.map((article, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-violet-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 group-hover:text-violet-600 transition-colors">
                      {article.title}
                    </p>
                    <p className="text-sm text-gray-500">
                      {article.category} • {article.readTime} read
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-400">{article.views.toLocaleString()} views</span>
                  <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-violet-600 transition-colors" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* FAQs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-violet-600" />
            Frequently Asked Questions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredFaqs.map((faq, i) => (
              <div key={i} className="border border-gray-100 rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
                >
                  <span className="font-medium text-gray-900">{faq.question}</span>
                  <ChevronRight
                    className={cn(
                      "h-5 w-5 text-gray-400 transition-transform",
                      expandedFaq === i && "rotate-90"
                    )}
                  />
                </button>
                {expandedFaq === i && (
                  <div className="px-4 pb-4 text-gray-600">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Contact Support */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="hover:shadow-lg transition-all cursor-pointer group">
          <CardContent className="p-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-400 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <MessageSquare className="h-7 w-7 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Live Chat</h3>
            <p className="text-sm text-gray-500 mb-4">Chat with our support team in real-time</p>
            <Button variant="outline" className="rounded-xl">Start Chat</Button>
          </CardContent>
        </Card>
        <Card className="hover:shadow-lg transition-all cursor-pointer group">
          <CardContent className="p-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Mail className="h-7 w-7 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Email Support</h3>
            <p className="text-sm text-gray-500 mb-4">Send us a detailed message</p>
            <Button variant="outline" className="rounded-xl">Send Email</Button>
          </CardContent>
        </Card>
        <Card className="hover:shadow-lg transition-all cursor-pointer group">
          <CardContent className="p-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-400 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Video className="h-7 w-7 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Video Tutorials</h3>
            <p className="text-sm text-gray-500 mb-4">Watch step-by-step guides</p>
            <Button variant="outline" className="rounded-xl">Watch Now</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

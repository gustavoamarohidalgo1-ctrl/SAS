import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CreditCard, Check, Zap, Star, ArrowRight, Download, Receipt, Crown } from 'lucide-react';
import { api } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { formatDate, formatCurrency } from '@/utils/cn';
import type { Plan, Subscription, Invoice } from '@/types';

export default function BillingPage() {
  const queryClient = useQueryClient();
  const [billingInterval, setBillingInterval] = useState<'monthly' | 'yearly'>('monthly');

  const { data: plansData } = useQuery({
    queryKey: ['plans'],
    queryFn: () => api.get('/billing/plans/').then((res) => res.data),
  });

  const { data: subscription } = useQuery({
    queryKey: ['subscription'],
    queryFn: () => api.get('/billing/subscriptions/current/').then((res) => res.data),
    retry: false,
  });

  const { data: invoicesData } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => api.get('/billing/invoices/').then((res) => res.data),
    retry: false,
  });

  const plans: Plan[] = plansData?.results || [];
  const invoices: Invoice[] = invoicesData?.results || [];

  const subscribeMutation = useMutation({
    mutationFn: (planId: string) => api.post('/billing/subscriptions/', { plan: planId, billing_interval: billingInterval }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscription'] });
    },
  });

  const getPlanFeatures = (plan: Plan) => {
    return [
      { label: `${plan.max_projects} Projects`, included: plan.max_projects > 0 },
      { label: `${plan.max_users} Users`, included: plan.max_users > 0 },
      { label: `${plan.max_storage_gb}GB Storage`, included: true },
      { label: `${plan.max_api_calls.toLocaleString()} API calls/mo`, included: true },
      { label: plan.support_level === 'enterprise' ? '24/7 Priority Support' : plan.support_level === 'pro' ? 'Email Support' : 'Community Support', included: true },
      { label: 'Advanced Analytics', included: plan.price_monthly > 0 },
      { label: 'Custom Integrations', included: plan.price_monthly > 100 },
      { label: 'White Label', included: plan.price_monthly > 200 },
    ];
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Billing & Plans</h1>
        <p className="text-gray-500">Manage your subscription and billing</p>
      </div>

      {/* Current Subscription */}
      {subscription && (
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-violet-600 to-indigo-600 p-6">
            <div className="flex items-center justify-between text-white">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Crown className="h-5 w-5" />
                  <span className="text-white/80 text-sm font-medium">Current Plan</span>
                </div>
                <h2 className="text-2xl font-bold">{subscription.plan?.name}</h2>
                <p className="text-white/80 mt-1">
                  Renews {formatDate(subscription.current_period_end)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold">
                  {subscription.plan?.price_monthly > 0
                    ? formatCurrency(subscription.billing_interval === 'yearly' ? subscription.plan.price_yearly : subscription.plan.price_monthly)
                    : 'Free'}
                </p>
                <p className="text-white/80 text-sm">/{subscription.billing_interval === 'yearly' ? 'year' : 'month'}</p>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <Button className="bg-white text-violet-600 hover:bg-white/90 rounded-xl">
                Upgrade Plan
              </Button>
              <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 rounded-xl">
                Manage Billing
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Billing Toggle */}
      <div className="flex items-center justify-center gap-4">
        <span className={`text-sm font-medium ${billingInterval === 'monthly' ? 'text-gray-900' : 'text-gray-500'}`}>
          Monthly
        </span>
        <button
          onClick={() => setBillingInterval(billingInterval === 'monthly' ? 'yearly' : 'monthly')}
          className="relative w-14 h-7 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full transition-colors"
        >
          <div
            className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-md transition-all ${
              billingInterval === 'yearly' ? 'left-8' : 'left-1'
            }`}
          />
        </button>
        <span className={`text-sm font-medium ${billingInterval === 'yearly' ? 'text-gray-900' : 'text-gray-500'}`}>
          Yearly
          <span className="ml-2 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-full">
            Save 20%
          </span>
        </span>
      </div>

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const isPopular = plan.name.toLowerCase().includes('pro');
          const price = billingInterval === 'yearly' ? plan.price_yearly : plan.price_monthly;
          const features = getPlanFeatures(plan);
          
          return (
            <Card key={plan.id} className={`relative overflow-hidden ${isPopular ? 'ring-2 ring-violet-600 shadow-xl shadow-violet-500/10' : ''}`}>
              {isPopular && (
                <div className="absolute top-0 right-0 bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-4 py-1 text-xs font-medium rounded-bl-xl">
                  <Star className="h-3 w-3 inline mr-1" />
                  Most Popular
                </div>
              )}
              <CardContent className="p-8">
                <div className="text-center mb-6">
                  <div className={`w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center ${
                    isPopular
                      ? 'bg-gradient-to-br from-violet-600 to-indigo-600'
                      : 'bg-gray-100'
                  }`}>
                    <Zap className={`h-7 w-7 ${isPopular ? 'text-white' : 'text-gray-600'}`} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
                  <div className="mt-4">
                    <span className="text-4xl font-bold text-gray-900">
                      {price > 0 ? formatCurrency(price) : 'Free'}
                    </span>
                    {price > 0 && (
                      <span className="text-gray-500">/{billingInterval === 'yearly' ? 'year' : 'month'}</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-2">{plan.description}</p>
                </div>

                <ul className="space-y-3 mb-8">
                  {features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <Check className={`h-5 w-5 flex-shrink-0 ${feature.included ? 'text-emerald-500' : 'text-gray-300'}`} />
                      <span className={`text-sm ${feature.included ? 'text-gray-700' : 'text-gray-400'}`}>
                        {feature.label}
                      </span>
                    </li>
                  ))}
                </ul>

                <Button
                  className={`w-full rounded-xl ${
                    isPopular
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-500/25'
                      : 'bg-gray-900 hover:bg-gray-800'
                  }`}
                  onClick={() => subscribeMutation.mutate(String(plan.id))}
                  disabled={subscribeMutation.isPending}
                >
                  {subscription?.plan?.id === plan.id ? 'Current Plan' : 'Get Started'}
                  {subscription?.plan?.id !== plan.id && <ArrowRight className="h-4 w-4 ml-2" />}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Invoices */}
      <Card className="overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Invoice History</h2>
            <Button variant="outline" className="rounded-xl">
              <Download className="h-4 w-4 mr-2" />
              Export All
            </Button>
          </div>
        </div>
        <CardContent className="p-0">
          {invoices.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Receipt className="h-8 w-8 text-gray-400" />
              </div>
              <p className="text-gray-500">No invoices yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {invoices.map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
                      <Receipt className="h-5 w-5 text-violet-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{invoice.invoice_number}</p>
                      <p className="text-sm text-gray-500">{formatDate(invoice.created_at)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{formatCurrency(invoice.total || invoice.amount)}</p>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      invoice.status === 'PAID' ? 'bg-emerald-50 text-emerald-700' :
                      invoice.status === 'OPEN' ? 'bg-amber-50 text-amber-700' :
                      'bg-red-50 text-red-700'
                    }`}>
                      {invoice.status.toLowerCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

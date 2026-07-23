from django.contrib import admin
from .models import Plan, Subscription, Invoice, PaymentMethod


@admin.register(Plan)
class PlanAdmin(admin.ModelAdmin):
    list_display = ['name', 'plan_type', 'price_monthly', 'price_yearly', 'is_active']
    list_filter = ['plan_type', 'is_active']
    search_fields = ['name', 'description']
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ['tenant', 'plan', 'status', 'billing_interval', 'current_period_end']
    list_filter = ['status', 'billing_interval']
    search_fields = ['tenant__name']
    raw_id_fields = ['tenant', 'plan']


@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = ['invoice_number', 'amount', 'currency', 'status', 'due_date', 'paid_at']
    list_filter = ['status', 'currency']
    search_fields = ['invoice_number']
    raw_id_fields = ['subscription']


@admin.register(PaymentMethod)
class PaymentMethodAdmin(admin.ModelAdmin):
    list_display = ['tenant', 'payment_type', 'last_four', 'brand', 'is_default']
    list_filter = ['payment_type', 'is_default']
    raw_id_fields = ['tenant']

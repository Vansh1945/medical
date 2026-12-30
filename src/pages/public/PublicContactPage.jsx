import React, { useState } from 'react';
import { Phone, Mail, Clock, MapPin, Send, CheckCircle2 } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/Input';
import { DemoBadge } from '../../components/ui/Badge';
import { DemoDisclaimerBanner } from '../../components/ui/DemoDisclaimerBanner';

export function PublicContactPage() {
  const { activeTenant } = usePharmacy();
  const { addToast } = useToast();
  const pub = activeTenant.publicSnapshot || activeTenant;
  const { profile } = pub;

  const [form, setForm] = useState({ name: '', phone: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Your name is required';
    if (!form.phone.trim()) next.phone = 'Phone number is required';
    if (!form.message.trim()) next.message = 'Please enter your general inquiry';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitted(true);
    addToast({
      title: 'Demo Inquiry Recorded',
      description: 'Thank you! In a live deployment, this would notify the store desk.',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-navy">Contact Us</h1>
          <DemoBadge />
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Reach {profile.name} for general store timings or stock availability questions
        </p>
      </div>

      <DemoDisclaimerBanner compact />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <Card className="space-y-4">
            <h2 className="text-base font-bold text-navy">Store Contact Desk</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-primary shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-navy">{profile.phone}</p>
                  <p className="text-xs text-slate-500">Emergency: {profile.emergencyPhone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 text-primary shrink-0 mt-1" />
                <p className="text-slate-600">{profile.email}</p>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="h-4 w-4 text-primary shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-navy">{profile.timings}</p>
                  <p className="text-xs text-slate-500">{profile.nightService}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-primary shrink-0 mt-1" />
                <p className="text-slate-600 text-xs sm:text-sm">{profile.address}</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card>
            {submitted ? (
              <div className="py-10 text-center space-y-3">
                <CheckCircle2 className="h-10 w-10 text-primary mx-auto" />
                <h3 className="text-lg font-bold text-navy">Demo Inquiry Submitted</h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                  This is a frontend demonstration form. No personal or medical data was transmitted
                  to any server.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ name: '', phone: '', subject: '', message: '' });
                  }}
                >
                  Send Another Inquiry
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <h2 className="text-base font-bold text-navy">General Store Inquiry (Demo)</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Do not submit personal medical records or prescriptions here.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Your Name"
                    required
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    error={errors.name}
                  />
                  <Input
                    label="Phone Number"
                    required
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    error={errors.phone}
                  />
                </div>
                <Input
                  label="Subject"
                  value={form.subject}
                  onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                  placeholder="e.g. Store timing or counter stock inquiry"
                />
                <Textarea
                  label="Message"
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  error={errors.message}
                  placeholder="Ask about store hours or walk-in availability..."
                />
                <div className="flex justify-end">
                  <Button type="submit" icon={Send}>
                    Submit Demo Inquiry
                  </Button>
                </div>
              </form>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

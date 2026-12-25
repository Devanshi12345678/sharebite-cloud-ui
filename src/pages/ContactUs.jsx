import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useFood } from '../context/FoodContext';
import { Send, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ContactUs() {
  const { user } = useAuth();
  const { submitMessage } = useFood();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  useEffect(() => {
    if (user?.email) {
      setForm((prev) => ({
        ...prev,
        name: user.name || prev.name,
        email: user.email,
      }));
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error('Please complete all contact fields.');
      return;
    }
    setSubmitting(true);
    const toastId = toast.loading('Sending message...');
    try {
      await submitMessage(form);
      toast.success('Thank you! Your message has been sent to our team.', { id: toastId });
      setForm({
        name: user?.name || '',
        email: user?.email || '',
        message: '',
      });
    } catch (err) {
      toast.error('Failed to send message.', { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-8 px-4 pb-20">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-extrabold text-green-700 mb-2">Contact Us</h1>
        <p className="text-gray-600 text-sm">Have a question or looking to collaborate? Send our team a note.</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-gray-100 flex flex-col gap-5"
      >
        <div>
          <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Your Name</label>
          <input
            required
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border p-3 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
            placeholder="John Doe"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Your Email</label>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full border p-3 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
            placeholder="john@example.com"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-700 mb-1">Message</label>
          <textarea
            required
            rows="4"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full border p-3 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
            placeholder="How can we help your organization?"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 px-6 rounded-xl transition shadow flex items-center justify-center gap-2 text-sm mt-2"
        >
          <Send className="w-4 h-4" />
          <span>{submitting ? 'Sending...' : 'Send Message'}</span>
        </button>
      </form>
    </div>
  );
}

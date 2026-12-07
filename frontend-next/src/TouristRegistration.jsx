"use client";

import { useState } from 'react';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

const initialForm = {
  full_name: '',
  address: '',
  gender: '',
  contact_number: '',
  email: '',
  purpose: 'Tour',
};

export default function TouristRegistration() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submitRegistration(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/visits`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        const validationErrors = result.errors
          ? Object.values(result.errors).flat().join(' ')
          : '';

        throw new Error(
          validationErrors || result.message || 'Registration failed.'
        );
      }

      setMessage(result.message || 'Your visit has been registered.');
      setForm(initialForm);
    } catch (err) {
      setError(
        err.message || 'Could not connect to the backend. Check that Laravel is running.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="registration-page">
      <header className="registration-heading">
        <p>BULAN · SORSOGON</p>
        <h1>Tourist Registration</h1>
        <span>Tell us about your visit to Bulan. Required fields are marked *.</span>
      </header>

      <form className="registration-form" onSubmit={submitRegistration}>
        <h2>Visitor information</h2>

        <div className="registration-fields">
          <label>
            Full name *
            <input
              name="full_name"
              value={form.full_name}
              onChange={updateForm}
              placeholder="Enter your full name"
              required
              maxLength="255"
            />
          </label>

          <label>
            Email address
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={updateForm}
              placeholder="name@example.com"
              maxLength="255"
            />
          </label>

          <label>
            Address *
            <input
              name="address"
              value={form.address}
              onChange={updateForm}
              placeholder="City, province"
              required
              maxLength="2000"
            />
          </label>

          <label>
            Contact number
            <input
              name="contact_number"
              value={form.contact_number}
              onChange={updateForm}
              placeholder="Your contact number"
              maxLength="30"
            />
          </label>

          <label>
            Gender *
            <select
              name="gender"
              value={form.gender}
              onChange={updateForm}
              required
            >
              <option value="">Select gender</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
          </label>

          <label>
            Visit purpose *
            <select
              name="purpose"
              value={form.purpose}
              onChange={updateForm}
              required
            >
              <option value="Tour">Tourism and leisure</option>
              <option value="Visit/Appointment">Visit or appointment</option>
            </select>
          </label>
        </div>

        {error && <p className="registration-error">{error}</p>}
        {message && <p className="registration-success">{message}</p>}

        <div className="registration-actions">
          <button
            className="registration-clear"
            type="button"
            onClick={() => {
              setForm(initialForm);
              setError('');
              setMessage('');
            }}
          >
            Clear form
          </button>

          <button
            className="registration-submit"
            type="submit"
            disabled={submitting}
          >
            {submitting ? 'Submitting…' : 'Submit registration'}
          </button>
        </div>
      </form>
    </section>
  );
}

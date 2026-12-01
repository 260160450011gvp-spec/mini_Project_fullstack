import { useState } from "react";
import { sendContact } from "../services/contactService";
import { getErrorMessage } from "../services/api";
import { useToast } from "../context/ToastContext";
import { validators } from "../utils/helpers";

export default function Contact() {
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (form.name.trim().length < 2) e.name = "Enter your name (at least 2 letters).";
    if (!validators.email(form.email.trim())) e.email = "Enter a valid email address.";
    if (form.message.trim().length < 10) e.message = "Write at least 10 characters so we can help.";
    setErrors(e);
    if (Object.keys(e).length) return;

    setSending(true);
    try {
      const res = await sendContact({ name: form.name.trim(), email: form.email.trim(), message: form.message.trim() });
      toast.success(res.message);
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="container page narrow">
      <h1>Contact us</h1>
      <p className="muted">Questions about a booking or a bug in the project? Send a message and it is saved to the database.</p>
      <form className="card form-card" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" value={form.name} onChange={set} />
          {errors.name && <span className="form-error">{errors.name}</span>}
        </div>
        <div className="field">
          <label htmlFor="cemail">Email</label>
          <input id="cemail" name="email" type="email" value={form.email} onChange={set} />
          {errors.email && <span className="form-error">{errors.email}</span>}
        </div>
        <div className="field">
          <label htmlFor="message">Message</label>
          <textarea id="message" name="message" rows="5" value={form.message} onChange={set} />
          {errors.message && <span className="form-error">{errors.message}</span>}
        </div>
        <button className="btn btn-primary" disabled={sending}>{sending ? "Sending..." : "Send message"}</button>
      </form>
    </div>
  );
}

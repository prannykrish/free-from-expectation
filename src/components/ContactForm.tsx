import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const ContactForm = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    setSending(true);
    try {
      // Persist the message — this is the source of truth. Even if the
      // mailer fails, the admin can still read contact_messages.
      const { error: dbError } = await supabase
        .from("contact_messages")
        .insert({ name, email, message });
      if (dbError) throw dbError;

      // Fire-and-forget the edge function so the user isn't blocked on it.
      // Errors are swallowed — we have the message in the DB either way.
      supabase.functions
        .invoke("send-contact-email", {
          body: { name, email, message },
        })
        .catch(() => {
          /* intentional noop */
        });

      setSent(true);
      setName("");
      setEmail("");
      setMessage("");
      toast({
        title: "Sent",
        description: "Thank you. I'll be in touch.",
      });
    } catch {
      toast({
        title: "Couldn't send",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="border-y border-border/50 py-16">
        <p className="font-serif text-2xl italic leading-relaxed text-foreground md:text-3xl">
          Thank you — your note is on its way.
        </p>
        <button
          onClick={() => setSent(false)}
          className="mt-8 text-[0.66rem] font-light uppercase tracking-[0.28em] text-muted-foreground transition-colors duration-500 hover:text-primary"
        >
          Send another →
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      <div>
        <label htmlFor="contact-name" className="admin-label">
          Name
        </label>
        <input
          id="contact-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="admin-field mt-2 block w-full"
          required
          autoComplete="name"
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="admin-label">
          Email
        </label>
        <input
          id="contact-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="admin-field mt-2 block w-full"
          required
          autoComplete="email"
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="admin-label">
          Message
        </label>
        <textarea
          id="contact-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="admin-textarea mt-2 block min-h-[140px] w-full"
          required
          rows={5}
          placeholder="A line, or a page — whatever you've got."
        />
      </div>

      <div className="pt-4">
        <button
          type="submit"
          disabled={sending}
          className="admin-button-primary"
        >
          {sending ? "Sending…" : "Send →"}
        </button>
      </div>
    </form>
  );
};

export default ContactForm;

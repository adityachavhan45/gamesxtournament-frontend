"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2 } from "lucide-react";
import { supportApi } from "@/lib/api";
import { emailSchema, nameSchema } from "@/lib/validation";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

const TOPICS = [
  { value: "payment", label: "Payment / refund" },
  { value: "dispute", label: "Match dispute" },
  { value: "account", label: "Account" },
  { value: "partnership", label: "Partnership" },
  { value: "other", label: "Other" },
];

const schema = z.object({
  name: nameSchema,
  email: emailSchema,
  topic: z.string().min(1, "Please choose a topic"),
  message: z.string().trim().min(20, "Please write at least 20 characters").max(2000, "Message is too long"),
});
type Values = z.infer<typeof schema>;

export function ContactForm() {
  const toast = useToast();
  const [ticket, setTicket] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", topic: "", message: "" } });

  async function onSubmit(v: Values) {
    try {
      const res = await supportApi.submitContact(v);
      setTicket(res.ticketId);
      reset();
      toast.success("Message sent", `Ticket ${res.ticketId}`);
    } catch {
      toast.error("Couldn't send message. Please try again.");
    }
  }

  if (ticket) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-success/40 bg-success/10 p-6 text-center" role="status">
        <CheckCircle2 className="size-10 text-success" aria-hidden />
        <p className="font-display text-xl font-semibold tracking-tight">Thanks! We&apos;ve got your message.</p>
        <p className="text-sm text-muted">
          Your ticket ID is <strong className="text-fg">{ticket}</strong>. We usually reply within 24 hours.
        </p>
        <Button variant="outline" onClick={() => setTicket(null)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Name" autoComplete="name" required error={errors.name?.message} {...register("name")} />
        <Input label="Email" type="email" autoComplete="email" required error={errors.email?.message} {...register("email")} />
      </div>
      <Select label="Topic" required placeholder="Select a topic" options={TOPICS} error={errors.topic?.message} {...register("topic")} />
      <Textarea label="Message" required rows={6} hint="For disputes, include the tournament name and your team name." error={errors.message?.message} {...register("message")} />
      <Button type="submit" loading={isSubmitting}>
        Send message
      </Button>
    </form>
  );
}

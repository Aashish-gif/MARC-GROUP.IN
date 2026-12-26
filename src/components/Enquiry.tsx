"use client";

import { useState } from "react";
import { whatsapp } from "@/lib/site";

type Field = "name" | "shop" | "city" | "mobile";
type State = { is: "idle" | "sending" | "sent" | "handoff" | "failed"; link?: string };

const needs = ["Men", "Women", "Kids", "School shoes", "Slippers and sandals"];
const ask: Record<Field, string> = {
  name: "Enter your name.",
  shop: "Enter your shop's name.",
  city: "Enter your town or city.",
  mobile: "Enter a 10-digit mobile number.",
};

export function Enquiry() {
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [state, setState] = useState<State>({ is: "idle" });

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const text = (k: string) => String(data.get(k) ?? "").trim();
    const lead = {
      name: text("name"),
      shop: text("shop"),
      city: text("city"),
      mobile: text("mobile")
        .replace(/\D/g, "")
        .replace(/^(91|0)(?=\d{10}$)/, ""),
      needs: data.getAll("needs").map(String),
      message: text("message"),
      website: text("website"),
    };
    const bad: typeof errors = {};
    for (const k of ["name", "shop", "city"] as const) if (!lead[k]) bad[k] = ask[k];
    if (!/^[6-9]\d{9}$/.test(lead.mobile)) bad.mobile = ask.mobile;
    setErrors(bad);
    const first = Object.keys(bad)[0];
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    const link = whatsapp(
      [
        `Hello Marc Group, I would like to order.`,
        `Name: ${lead.name}`,
        `Shop: ${lead.shop}, ${lead.city}`,
        `Mobile: ${lead.mobile}`,
        lead.needs.length ? `Looking for: ${lead.needs.join(", ")}` : "",
        lead.message,
      ]
        .filter(Boolean)
        .join("\n"),
    );
    setState({ is: "sending" });
    try {
      const res = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead) });
      const out = (await res.json()) as { saved?: boolean };
      if (!res.ok) throw new Error("not accepted");
      setState(out.saved ? { is: "sent" } : { is: "handoff", link });
      if (out.saved) form.reset();
    } catch {
      setState({ is: "failed", link });
    }
  }

  const input = (name: Field, label: string, extra: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label htmlFor={`f-${name}`}>{label}</label>
      <input id={`f-${name}`} name={name} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `e-${name}` : undefined} {...extra} />
      {errors[name] && (
        <p id={`e-${name}`} className="field-error">
          {errors[name]}
        </p>
      )}
    </div>
  );

  return (
    <form className="enquiry" onSubmit={send} noValidate>
      <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:gap-x-6">
        {input("name", "Your name", { autoComplete: "name" })}
        {input("mobile", "Mobile number", { autoComplete: "tel-national", inputMode: "tel" })}
        {input("shop", "Shop name", { autoComplete: "organization" })}
        {input("city", "Town or city", { autoComplete: "address-level2" })}
      </div>
      <fieldset>
        <legend>What do you want to stock?</legend>
        <div className="flex flex-wrap gap-2">
          {needs.map((n) => (
            <label key={n} className="chip">
              <input type="checkbox" name="needs" value={n} />
              <span>{n}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="f-message">Anything else (optional)</label>
        <textarea id="f-message" name="message" rows={3} />
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <button type="submit" className="btn btn-lit w-full sm:w-auto sm:justify-self-start sm:px-10" disabled={state.is === "sending"}>
        {state.is === "sending" ? "Sending" : "Send enquiry"}
      </button>
      <div role="status" className="min-h-6">
        {state.is === "sent" && <p>Enquiry sent. We will call you on the number you gave.</p>}
        {(state.is === "handoff" || state.is === "failed") && (
          <p>
            {state.is === "handoff" ? "One more step: " : "The form could not reach us. "}
            <a href={state.link} target="_blank" rel="noreferrer" className="link-lit">
              send these details on WhatsApp
            </a>
            . They are already filled in for you.
          </p>
        )}
      </div>
    </form>
  );
}
